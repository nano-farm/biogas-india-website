import {
  Box3,
  CanvasTexture,
  Color,
  DirectionalLight,
  GLTFLoader,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  OrbitControls,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RoomEnvironment,
  Scene,
  Spherical,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "./vendor/three/three-viewer.min.js";

const HOME_AZIMUTH = 0.45;
const HOME_POLAR = 1.25;
const MIN_POLAR = 0.15;
const MAX_POLAR = Math.PI / 2 - 0.02;
const FACING_LIMIT = 0.9;
const TAP_DISTANCE = 6;
const HIGHLIGHT = new Color("#ff8a1f");

function groundShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64);
  gradient.addColorStop(0, "rgba(16, 40, 32, 0.42)");
  gradient.addColorStop(0.55, "rgba(16, 40, 32, 0.2)");
  gradient.addColorStop(1, "rgba(16, 40, 32, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const shadow = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

function disposeObject(root) {
  root.traverse(function (child) {
    if (!child.isMesh) return;
    child.geometry.dispose();
    Object.values(child.material).forEach(function (value) {
      if (value && value.isTexture) value.dispose();
    });
    child.material.dispose();
  });
}

export function createPlantViewer({ canvas, partNames, inline, onPick, onContextLost }) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  const sun = new DirectionalLight("#ffffff", 1.5);
  sun.position.set(-2.5, 3, 4);

  // The light travels with the camera so the back of the plant is never in shade.
  const camera = new PerspectiveCamera(32, 1, 0.01, 50);
  camera.add(sun, sun.target);
  scene.add(camera);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reducedMotion;
  controls.minPolarAngle = MIN_POLAR;
  controls.maxPolarAngle = MAX_POLAR;
  // Lets a vertical swipe over the in-page viewer keep scrolling the page.
  if (inline) canvas.style.touchAction = "pan-y";

  const parts = new Map();
  const box = new Box3();
  const center = new Vector3();
  let model = null;
  let selected = null;
  let homeDistance = 1;
  let atHome = true;
  let motion = null;
  let frame = 0;
  let disposed = false;

  function requestRender() {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    if (motion) {
      if (motion.start === null) motion.start = now;
      const t = Math.min(1, (now - motion.start) / motion.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const view = new Spherical(
        motion.from.radius + (motion.to.radius - motion.from.radius) * eased,
        motion.from.phi + (motion.to.phi - motion.from.phi) * eased,
        motion.from.theta + (motion.to.theta - motion.from.theta) * eased
      );
      controls.target.lerpVectors(motion.fromTarget, motion.toTarget, eased);
      camera.position.setFromSpherical(view).add(controls.target);
      if (t === 1) motion = null;
    }
    const moving = controls.update();
    renderer.render(scene, camera);
    if (motion || moving) requestRender();
  }

  function currentView() {
    return new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  }

  function moveTo(view, target) {
    view.phi = Math.min(MAX_POLAR, Math.max(MIN_POLAR, view.phi));
    view.radius = Math.min(controls.maxDistance, Math.max(controls.minDistance, view.radius));
    motion = {
      from: currentView(),
      to: view,
      fromTarget: controls.target.clone(),
      toTarget: (target || controls.target).clone(),
      duration: reducedMotion ? 1 : 420,
      start: null,
    };
    requestRender();
  }

  // Steps build on the pending destination so quick repeated presses add up.
  function destination() {
    return motion ? motion.to.clone() : currentView();
  }

  function fitDistance() {
    const backward = new Vector3().setFromSphericalCoords(1, HOME_POLAR, HOME_AZIMUTH);
    const right = new Vector3(0, 1, 0).cross(backward).normalize();
    const up = backward.clone().cross(right);
    const tanY = Math.tan((camera.fov * Math.PI) / 360) * 0.95;
    const tanX = tanY * camera.aspect;
    let distance = 0;
    for (let i = 0; i < 8; i += 1) {
      const corner = new Vector3(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z
      ).sub(center);
      distance = Math.max(
        distance,
        corner.dot(backward) + Math.abs(corner.dot(right)) / tanX,
        corner.dot(backward) + Math.abs(corner.dot(up)) / tanY
      );
    }
    return distance;
  }

  function updateLimits() {
    homeDistance = fitDistance();
    controls.minDistance = homeDistance * 0.3;
    controls.maxDistance = homeDistance * 1.8;
  }

  function goHome() {
    motion = null;
    controls.target.copy(center);
    camera.position.setFromSphericalCoords(homeDistance, HOME_POLAR, HOME_AZIMUTH).add(center);
    atHome = true;
    requestRender();
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (model) {
      updateLimits();
      if (atHome) goHome();
    }
    requestRender();
  }

  function paint(name, on) {
    const part = parts.get(name);
    if (!part) return;
    part.materials.forEach(function (entry) {
      entry.material.color.copy(entry.color);
      entry.material.emissive.setScalar(0);
      if (on) {
        entry.material.color.lerp(HIGHLIGHT, 0.75);
        entry.material.emissive.copy(HIGHLIGHT).multiplyScalar(0.18);
      }
    });
  }

  function select(name, turnToPart) {
    if (selected) paint(selected, false);
    selected = parts.has(name) ? name : null;
    if (selected) {
      paint(selected, true);
      const offset = parts.get(selected).center.clone().sub(center);
      if (turnToPart && Math.hypot(offset.x, offset.z) > homeDistance * 0.03) {
        const view = destination();
        const facing = Math.atan2(offset.x, offset.z);
        const delta = Math.atan2(Math.sin(facing - view.theta), Math.cos(facing - view.theta));
        if (Math.abs(delta) > FACING_LIMIT) {
          view.theta += delta - Math.sign(delta) * FACING_LIMIT;
          atHome = false;
          moveTo(view);
        }
      }
    }
    requestRender();
  }

  function partAt(event) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2
    );
    const raycaster = new Raycaster();
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(model, true)[0];
    let object = hit ? hit.object : null;
    while (object && !parts.has(object.name)) object = object.parent;
    return object ? object.name : null;
  }

  const events = new AbortController();
  const signal = events.signal;
  const pointers = new Set();
  let tap = null;

  canvas.addEventListener("pointerdown", function (event) {
    canvas.focus({ preventScroll: true });
    pointers.add(event.pointerId);
    tap = pointers.size === 1 && event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
  }, { signal });
  canvas.addEventListener("pointerup", function (event) {
    pointers.delete(event.pointerId);
    if (tap && model && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < TAP_DISTANCE) {
      onPick(partAt(event));
    }
    tap = null;
  }, { signal });
  canvas.addEventListener("pointercancel", function (event) {
    pointers.delete(event.pointerId);
    tap = null;
  }, { signal });

  // In the page, the wheel scrolls past the viewer until the visitor clicks into it.
  canvas.parentElement.addEventListener("wheel", function (event) {
    if (inline && event.target === canvas && document.activeElement !== canvas) event.stopPropagation();
  }, { capture: true, passive: true, signal });

  canvas.addEventListener("keydown", function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const actions = {
      ArrowLeft: function () { rotate(-1, 0); },
      ArrowRight: function () { rotate(1, 0); },
      ArrowUp: function () { rotate(0, -1); },
      ArrowDown: function () { rotate(0, 1); },
      "+": function () { zoom(0.8); },
      "=": function () { zoom(0.8); },
      "-": function () { zoom(1.25); },
      0: goHome,
    };
    if (!actions[event.key]) return;
    event.preventDefault();
    actions[event.key]();
  }, { signal });

  canvas.addEventListener("webglcontextlost", function (event) {
    event.preventDefault();
    onContextLost();
  }, { signal });

  controls.addEventListener("change", requestRender);
  controls.addEventListener("start", function () {
    motion = null;
    atHome = false;
  });

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function rotate(horizontal, vertical) {
    const view = destination();
    view.theta += (horizontal * Math.PI) / 6;
    view.phi += (vertical * Math.PI) / 12;
    atHome = false;
    moveTo(view);
  }

  function zoom(factor) {
    const view = destination();
    view.radius *= factor;
    atHome = false;
    moveTo(view);
  }

  async function load(url, onProgress) {
    const gltf = await new GLTFLoader().loadAsync(url, onProgress);
    if (disposed) {
      disposeObject(gltf.scene);
      return;
    }
    model = gltf.scene;
    model.updateMatrixWorld(true);
    box.setFromObject(model);
    box.getCenter(center);
    const size = box.getSize(new Vector3());

    partNames.forEach(function (name) {
      const node = model.getObjectByName(name);
      if (!node) throw new Error("Model part missing: " + name);
      const materials = [];
      node.traverse(function (child) {
        if (!child.isMesh) return;
        // Parts share materials in the file, so each mesh needs its own copy to highlight alone.
        child.material = child.material.clone();
        materials.push({ material: child.material, color: child.material.color.clone() });
      });
      parts.set(name, { materials, center: new Box3().setFromObject(node).getCenter(new Vector3()) });
    });

    const shadow = groundShadow();
    shadow.scale.set(size.x * 1.35, size.z * 1.5, 1);
    shadow.position.set(center.x, box.min.y - 0.002, center.z);
    scene.add(model, shadow);

    controls.cursor.copy(center);
    controls.maxTargetRadius = size.length() * 0.35;
    resize();
    goHome();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    events.abort();
    observer.disconnect();
    controls.dispose();
    disposeObject(scene);
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return {
    load,
    select,
    rotate,
    zoom,
    reset: goHome,
    dispose,
    view: function () {
      const view = currentView();
      return { azimuth: view.theta, polar: view.phi, distance: view.radius };
    },
  };
}
