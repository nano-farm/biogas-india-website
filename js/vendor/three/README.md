# Three.js bundle

`three-viewer.min.js` contains the parts of Three.js 0.188.0 that `js/plant-viewer.js` imports. It is distributed under the MIT license in `LICENSE.txt`.

To rebuild it, for example after importing another class, create `entry.js` in an empty directory:

```js
export {
  Box3, CanvasTexture, Color, Mesh, MeshBasicMaterial, NeutralToneMapping, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Raycaster, Scene, Spherical, Vector2, Vector3, WebGLRenderer, DirectionalLight
} from "three";
export { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export { OrbitControls } from "three/addons/controls/OrbitControls.js";
export { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
```

Then run:

```bash
npm init -y
npm install three@0.188.0 esbuild@0.28.2
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three-viewer.min.js
```
