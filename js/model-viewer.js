(function () {
  const MODEL_PATHS = {
    "1m3": "assets/models/plant-1m3.glb",
    "2m3": "assets/models/plant-2m3.glb",
    "3m3": "assets/models/plant-3m3.glb",
  };

  const MANIFEST_KEYS = {
    "1m3": "plant-1m3",
    "2m3": "plant-2m3",
    "3m3": "plant-3m3",
  };

  const CAPACITY_LABELS = {
    "1m3": "1 m³",
    "2m3": "2 m³",
    "3m3": "3 m³",
  };

  let manifestPromise = null;

  function assetUrl(path) {
    return new URL(path, window.location.href).href;
  }

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch(assetUrl("assets/models/manifest.json"), { cache: "no-store" })
        .then(function (response) {
          if (!response.ok) return {};
          return response.json();
        })
        .catch(function () {
          return {};
        });
    }
    return manifestPromise;
  }

  async function modelAvailable(capacityKey) {
    const manifest = await loadManifest();
    const key = MANIFEST_KEYS[capacityKey];
    if (!key || manifest[key] !== true) return false;

    const path = MODEL_PATHS[capacityKey];
    try {
      const response = await fetch(assetUrl(path), { method: "HEAD", cache: "no-store" });
      if (response.ok) return true;
      if (response.status === 405 || response.status === 501) {
        const getResponse = await fetch(assetUrl(path), { method: "GET", cache: "no-store" });
        return getResponse.ok;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  function placeholderMarkup(capacityKey) {
    const label = CAPACITY_LABELS[capacityKey] || "";
    return (
      '<div class="placeholder-banner">Interactive 3D model' +
      (label ? " for the " + label + " plant" : "") +
      " is being prepared.</div>"
    );
  }

  function renderMissingModel(container, capacityKey) {
    container.dataset.modelState = "missing";
    if (!container.querySelector(".placeholder-banner")) {
      container.insertAdjacentHTML("beforeend", placeholderMarkup(capacityKey));
    }
  }

  function mountFutureViewer(container, capacityKey, path) {
    // Integration point for a later Three.js or model-viewer implementation.
    container.dataset.modelState = "ready";
    container.dataset.modelSrc = path;
    container.innerHTML =
      '<p class="placeholder-banner">Model file found at ' +
      path +
      ". Connect the interactive viewer here.</p>";
    container.setAttribute(
      "aria-label",
      "3D model file for the " + (CAPACITY_LABELS[capacityKey] || "") + " plant is available"
    );
  }

  async function prepareSlot(container) {
    const capacityKey = container.getAttribute("data-capacity");
    const path = container.getAttribute("data-model") || MODEL_PATHS[capacityKey];
    if (!path || !capacityKey) return;
    container.setAttribute("data-model", path);
    const exists = await modelAvailable(capacityKey);
    if (exists) mountFutureViewer(container, capacityKey, path);
    else renderMissingModel(container, capacityKey);
  }

  const dialog = document.querySelector("[data-model-dialog]");
  const dialogTitle = document.querySelector("[data-dialog-title]");
  const dialogCopy = document.querySelector("[data-dialog-copy]");
  const dialogStage = document.querySelector("[data-dialog-stage]");

  document.querySelectorAll("[data-explore-model]").forEach(function (button) {
    button.addEventListener("click", async function () {
      const capacityKey = button.getAttribute("data-explore-model");
      const path = MODEL_PATHS[capacityKey];
      const label = CAPACITY_LABELS[capacityKey];
      if (!dialog || !path) return;
      dialogTitle.textContent = "Portable Biogas Plant – " + label;
      const exists = await modelAvailable(capacityKey);
      if (dialogStage) {
        dialogStage.dataset.capacity = capacityKey;
        dialogStage.dataset.model = path;
        dialogStage.innerHTML =
          '<img src="assets/images/plant.svg" alt="Illustration of a portable biogas plant with a white ribbed tank and green conical top" width="280" height="315">';
        if (exists) mountFutureViewer(dialogStage, capacityKey, path);
        else renderMissingModel(dialogStage, capacityKey);
      }
      dialogCopy.textContent = exists
        ? "The model file is in place. The interactive viewer can be connected to this slot without changing the card layout."
        : "The interactive 3D model for this capacity is being prepared. The reserved file is " +
          path +
          ". Rotation, zoom, component selection, and exploded view will be added when the model and viewer are integrated.";
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
  });

  const closeButton = document.querySelector("[data-dialog-close]");
  if (closeButton && dialog) {
    closeButton.addEventListener("click", function () {
      dialog.close();
    });
  }

  document.querySelectorAll("[data-model-slot]").forEach(function (slot) {
    prepareSlot(slot);
  });

  window.BiogasModels = {
    paths: MODEL_PATHS,
    labels: CAPACITY_LABELS,
    isAvailable: modelAvailable,
  };
})();
