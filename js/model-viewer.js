(function () {
  const MODELS = {
    "1m3": { label: "1 m³", path: "assets/models/plant-1m3.glb", manifestKey: "plant-1m3" },
    "2m3": { label: "2 m³", path: "assets/models/plant-2m3.glb", manifestKey: "plant-2m3" },
    "3m3": { label: "3 m³", path: "assets/models/plant-3m3.glb", manifestKey: "plant-3m3" },
  };

  // Keys are the parent node names inside the GLB files.
  const PARTS = {
    Digester: {
      title: "Digester",
      text: "The white ribbed tank with the raised nameplate. Organic material is held here, away from oxygen, while microorganisms break it down.",
    },
    GasHolder: {
      title: "Gas holder",
      text: "The green cone and its seating ring on top of the tank. Biogas rises from the digester and collects in this upper section.",
    },
    GasPipe: {
      title: "Gas pipe",
      text: "The centre post and cap at the top of the cone, where the gas section connects to the gas line.",
    },
    GasValve: {
      title: "Gas valve",
      text: "The hose, fittings, lever and brass connector. The lever opens or closes the path that gas takes towards the point of use.",
    },
    FeedInlet: {
      title: "Feed inlet",
      text: "The hopper, its cover and the channel on the left side. Prepared organic material enters the plant here.",
    },
    SlurryOutlet: {
      title: "Slurry outlet",
      text: "The channel, socket and discharge pipe on the right side. Digested slurry leaves the plant here.",
    },
  };

  const PART_PROMPT = "Choose a part, or tap it on the model, to highlight it and read what it does.";

  const CONTROLS = [
    { label: "Rotate left", icon: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>', run: function (viewer) { viewer.rotate(-1, 0); } },
    { label: "Rotate right", icon: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/>', run: function (viewer) { viewer.rotate(1, 0); } },
    { label: "Zoom in", icon: '<path d="M12 5v14M5 12h14"/>', run: function (viewer) { viewer.zoom(0.8); } },
    { label: "Zoom out", icon: '<path d="M5 12h14"/>', run: function (viewer) { viewer.zoom(1.25); } },
    { label: "Reset view", text: "Reset", run: function (viewer) { viewer.reset(); } },
  ];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, text, onClick) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  const manifestReady = fetch("assets/models/manifest.json", { cache: "no-cache" })
    .then(function (response) {
      return response.ok ? response.json() : null;
    })
    .catch(function () {
      return null;
    });

  // An unreadable manifest does not block a model; opening it reports any real load error.
  async function isPublished(capacity) {
    const manifest = await manifestReady;
    return !manifest || manifest[MODELS[capacity].manifestKey] === true;
  }

  function createExperience(root, inline) {
    const stage = root.querySelector("[data-viewer-stage]");
    const partsHost = root.querySelector("[data-viewer-parts]");
    const title = root.querySelector("[data-viewer-title]");
    let session = null;

    function clearStage() {
      stage.querySelectorAll("canvas, .viewer-status, .viewer-toolbar").forEach(function (node) {
        node.remove();
      });
      stage.classList.remove("is-live");
      stage.removeAttribute("aria-busy");
      partsHost.replaceChildren();
      partsHost.hidden = true;
      delete root.dataset.openModel;
      if (title) title.textContent = "Choose a plant to open";
      if (document.fullscreenElement === stage && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }

    function close() {
      if (session && session.viewer) session.viewer.dispose();
      session = null;
      clearStage();
    }

    function showStatus(text, retry) {
      const previous = stage.querySelector(".viewer-status");
      if (previous) previous.remove();
      if (!text) return null;
      const status = element("div", "viewer-status");
      status.setAttribute("role", "status");
      const message = element("p", "", text);
      status.append(message);
      if (retry) status.append(button("btn btn-secondary", "Try again", retry));
      stage.append(status);
      return message;
    }

    function fail(capacity, text) {
      close();
      showStatus(text, function () {
        open(capacity);
      });
    }

    function buildToolbar(viewer) {
      const toolbar = element("div", "viewer-toolbar");
      toolbar.setAttribute("role", "group");
      toolbar.setAttribute("aria-label", "3D view controls");
      CONTROLS.forEach(function (control) {
        const node = button("viewer-tool", control.text, function () {
          control.run(viewer);
        });
        if (control.icon) {
          node.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            control.icon +
            "</svg>";
        }
        node.setAttribute("aria-label", control.label);
        node.title = control.label;
        toolbar.append(node);
      });
      if (stage.requestFullscreen) {
        const full = button("viewer-tool", "", function () {
          if (document.fullscreenElement === stage) {
            document.exitFullscreen().catch(function () {});
          } else {
            stage.requestFullscreen().catch(function () {});
          }
        });
        full.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4"/></svg>';
        full.setAttribute("aria-label", "Full screen");
        full.title = "Full screen";
        toolbar.append(full);
      }
      stage.append(toolbar);
    }

    function buildParts(viewer) {
      const list = element("div", "part-list");
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", "Plant parts");
      const detail = element("div", "part-detail");
      detail.setAttribute("aria-live", "polite");
      const buttons = {};
      let current = null;

      function choose(name, turnToPart) {
        current = name;
        viewer.select(name, turnToPart);
        Object.keys(buttons).forEach(function (key) {
          buttons[key].setAttribute("aria-pressed", String(key === name));
        });
        detail.replaceChildren();
        if (name) detail.append(element("h4", "", PARTS[name].title));
        detail.append(element("p", "", name ? PARTS[name].text : PART_PROMPT));
      }

      Object.keys(PARTS).forEach(function (name) {
        buttons[name] = button("part-button", PARTS[name].title, function () {
          choose(current === name ? null : name, true);
        });
        buttons[name].dataset.part = name;
        list.append(buttons[name]);
      });

      partsHost.append(list, detail);
      partsHost.hidden = false;
      choose(null, false);
      return choose;
    }

    async function open(capacity) {
      close();
      const model = MODELS[capacity];
      const current = { viewer: null };
      session = current;
      if (title) title.textContent = "Portable Biogas Plant – " + model.label;
      stage.setAttribute("aria-busy", "true");
      const message = showStatus("Loading the " + model.label + " 3D model…");

      let viewerModule;
      try {
        viewerModule = await import("./plant-viewer.js");
      } catch (error) {
        console.error(error);
        if (session === current) fail(capacity, "The 3D viewer could not be downloaded. Check your connection and try again.");
        return;
      }
      if (session !== current) return;

      const canvas = element("canvas", "viewer-canvas");
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "application");
      canvas.setAttribute(
        "aria-label",
        "3D model of the " + model.label + " portable biogas plant. Use the arrow keys to rotate, plus and minus to zoom, and 0 to reset."
      );
      stage.prepend(canvas);

      let choose = null;
      try {
        current.viewer = viewerModule.createPlantViewer({
          canvas: canvas,
          partNames: Object.keys(PARTS),
          inline: inline,
          onPick: function (name) {
            if (choose) choose(name, false);
          },
          onContextLost: function () {
            if (session === current) fail(capacity, "The 3D view stopped because the browser ran out of graphics memory.");
          },
        });
      } catch (error) {
        console.error(error);
        fail(capacity, "This browser could not start WebGL, which the 3D model needs.");
        return;
      }

      try {
        await current.viewer.load(new URL(model.path, document.baseURI).href, function (progress) {
          if (session !== current || !progress.total) return;
          const percent = Math.min(100, Math.round((progress.loaded / progress.total) * 100));
          message.textContent = "Loading the " + model.label + " 3D model… " + percent + "%";
        });
      } catch (error) {
        console.error(error);
        if (session === current) fail(capacity, "The " + model.label + " model could not be loaded. Check your connection and try again.");
        return;
      }
      if (session !== current) return;

      showStatus(null);
      stage.removeAttribute("aria-busy");
      stage.classList.add("is-live");
      buildToolbar(current.viewer);
      choose = buildParts(current.viewer);
      root.dataset.openModel = capacity;
    }

    return {
      open: open,
      close: close,
      view: function () {
        return session && session.viewer ? session.viewer.view() : null;
      },
    };
  }

  const inlineRoot = document.querySelector("[data-model-experience]");
  const inlineExperience = createExperience(inlineRoot, true);
  const sizeButtons = Array.from(inlineRoot.querySelectorAll("[data-open-inline]"));

  sizeButtons.forEach(function (sizeButton) {
    sizeButton.addEventListener("click", function () {
      sizeButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === sizeButton));
      });
      inlineExperience.open(sizeButton.dataset.openInline);
    });
  });

  const dialog = document.querySelector("[data-model-dialog]");
  const dialogExperience = createExperience(dialog, false);
  const cardButtons = Array.from(document.querySelectorAll("[data-explore-model]"));

  cardButtons.forEach(function (cardButton) {
    cardButton.addEventListener("click", function () {
      const capacity = cardButton.dataset.exploreModel;
      dialog.querySelector("[data-dialog-title]").textContent = "Portable Biogas Plant – " + MODELS[capacity].label;
      dialog.showModal();
      dialog.scrollTop = 0;
      dialogExperience.open(capacity);
    });
  });

  dialog.querySelector("[data-dialog-close]").addEventListener("click", function () {
    dialog.close();
  });
  dialog.addEventListener("close", dialogExperience.close);

  sizeButtons.concat(cardButtons).forEach(async function (control) {
    const capacity = control.dataset.openInline || control.dataset.exploreModel;
    if (await isPublished(capacity)) return;
    control.disabled = true;
    const card = control.closest(".card");
    if (card) {
      card.querySelector(".card-media").append(
        element("p", "placeholder-banner", "The interactive 3D model for the " + MODELS[capacity].label + " plant is being prepared.")
      );
    }
  });

  window.BiogasModels = { inline: inlineExperience, dialog: dialogExperience };
})();
