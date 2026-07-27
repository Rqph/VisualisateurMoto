import { createIcons, icons } from "lucide";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

createIcons({ icons });

const body = document.body;
const screens = [...document.querySelectorAll("[data-screen]")];
const navButtons = [...document.querySelectorAll("[data-target], [data-placeholder]")];
const assistantDrawer = document.querySelector(".assistant-drawer");
const sourceModal = document.querySelector(".source-modal");
const toast = document.querySelector(".toast");
const placeholderTitle = document.querySelector("#placeholderTitle");
const modelLoading = document.querySelector("#modelLoading");

let currentScreen = "briefing";
let modelStarted = false;
let renderer;
let camera;
let scene;
let controls;
let axesHelper;
let animationFrame;

function setActiveNavigation(name) {
  document.querySelectorAll(".nav-item, .mobile-nav button").forEach((button) => {
    button.classList.toggle("active", button.dataset.target === name);
  });
}

function showScreen(name) {
  currentScreen = name;
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.dataset.screen === name);
  });
  body.classList.toggle("workshop-active", name === "workshop");
  setActiveNavigation(name);
  window.scrollTo({ top: 0, behavior: "instant" });

  if (name !== "workshop" && animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = undefined;
  }
}

function openWorkshop() {
  closeAssistant();
  body.classList.add("opening-workshop");
  window.setTimeout(() => {
    showScreen("workshop");
  }, 330);
  window.setTimeout(() => {
    body.classList.remove("opening-workshop");
  }, 620);
}

function openAssistant() {
  assistantDrawer.classList.add("open");
  assistantDrawer.setAttribute("aria-hidden", "false");
  window.setTimeout(() => document.querySelector("#assistantInput")?.focus(), 280);
}

function closeAssistant() {
  assistantDrawer.classList.remove("open");
  assistantDrawer.setAttribute("aria-hidden", "true");
}

function openSources() {
  sourceModal.classList.add("open");
  sourceModal.setAttribute("aria-hidden", "false");
}

function closeSources() {
  sourceModal.classList.remove("open");
  sourceModal.setAttribute("aria-hidden", "true");
}

function showToast(message) {
  toast.querySelector("span").textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.placeholder) {
      placeholderTitle.textContent = button.dataset.placeholder;
      showScreen("placeholder");
      return;
    }

    if (button.dataset.target === "workshop") {
      openWorkshop();
      return;
    }

    showScreen(button.dataset.target);
  });
});

document.querySelectorAll('[data-action="open-workshop"]').forEach((button) => {
  button.addEventListener("click", openWorkshop);
});

document.querySelectorAll('[data-action="open-procedure"]').forEach((button) => {
  button.addEventListener("click", () => {
    closeAssistant();
    showScreen("procedure");
  });
});

document.querySelectorAll('[data-action="prepare"]').forEach((button) => {
  button.addEventListener("click", () => {
    showToast("Intervention chaîne préparée");
    window.setTimeout(() => showScreen("procedure"), 520);
  });
});

document.querySelectorAll('[data-action="explain"]').forEach((button) => {
  button.addEventListener("click", openSources);
});

document.querySelectorAll('[data-action="show-sources"]').forEach((button) => {
  button.addEventListener("click", openSources);
});

document.querySelectorAll(".assistant-trigger").forEach((button) => {
  button.addEventListener("click", openAssistant);
});

document.querySelectorAll(".drawer-close, .drawer-backdrop").forEach((button) => {
  button.addEventListener("click", closeAssistant);
});

document.querySelectorAll(".modal-close, .modal-backdrop").forEach((button) => {
  button.addEventListener("click", closeSources);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAssistant();
    closeSources();
  }
});

document.querySelector("#assistantForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#assistantInput");
  if (!input.value.trim()) return;

  const message = document.createElement("div");
  message.className = "assistant-message";
  message.innerHTML = `
    <span>ASSISTANT · RÉPONSE DE PROTOTYPE</span>
    <p>Le cycle de 500 km vient du manuel constructeur. Ton historique indique une dernière action à 8 500 km ; à 9 000 km, je recommande donc un contrôle, sans conclure que la tension est incorrecte.</p>
    <div class="message-source">Manuel 6-22 à 6-24 · Carnet utilisateur</div>
  `;
  document.querySelector(".conversation").append(message);
  input.value = "";
  message.scrollIntoView({ behavior: "smooth", block: "end" });
});

const stageButtons = [...document.querySelectorAll("[data-stage]")];
const stagePanels = [...document.querySelectorAll("[data-stage-panel]")];

stageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const stage = button.dataset.stage;
    stageButtons.forEach((item) => item.classList.toggle("active", item === button));
    stagePanels.forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.stagePanel === stage);
    });

    if (stage === "model") {
      initModel();
    }
  });
});

function initModel() {
  if (modelStarted) {
    resizeRenderer();
    renderModel();
    return;
  }

  modelStarted = true;
  const canvas = document.querySelector("#assemblyCanvas");
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
  camera.position.set(3.8, 2.4, 5.2);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = false;
  controls.minDistance = 1.4;
  controls.maxDistance = 8;

  scene.add(new THREE.HemisphereLight(0xe9f2ef, 0x1b211f, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 3.4);
  key.position.set(4, 5, 4);
  scene.add(key);
  const redLight = new THREE.PointLight(0xc51d2b, 8, 10);
  redLight.position.set(-3, 1, 1);
  scene.add(redLight);

  const grid = new THREE.GridHelper(8, 16, 0x5d6764, 0x28302e);
  grid.position.y = -1.1;
  scene.add(grid);

  axesHelper = new THREE.AxesHelper(1.2);
  axesHelper.visible = true;
  scene.add(axesHelper);

  const loader = new GLTFLoader();
  loader.load(
    "/models/chain-kit-248118.glb",
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxAxis = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2 / maxAxis;
      model.scale.setScalar(scale);
      model.position.sub(center.multiplyScalar(scale));

      let meshIndex = 0;
      model.traverse((object) => {
        if (!object.isMesh) return;
        const accent = meshIndex % 5 === 0;
        object.material = new THREE.MeshStandardMaterial({
          color: accent ? 0xc51d2b : 0xb8c0be,
          roughness: accent ? 0.48 : 0.62,
          metalness: accent ? 0.18 : 0.58,
        });
        meshIndex += 1;
      });

      scene.add(model);
      modelLoading.classList.add("hidden");
      resizeRenderer();
      renderModel();
    },
    undefined,
    () => {
      modelLoading.querySelector("strong").textContent = "Modèle indisponible";
      modelLoading.querySelector("small").textContent =
        "La vue éclatée reste consultable.";
      modelLoading.querySelector("span").style.animation = "none";
    },
  );

  resizeRenderer();
  renderModel();
}

function resizeRenderer() {
  if (!renderer) return;
  const canvas = renderer.domElement;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth;
  const height = canvas.clientHeight || canvas.parentElement.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(height, 1);
  camera.updateProjectionMatrix();
}

function renderModel() {
  if (!renderer || currentScreen !== "workshop") return;
  controls.update();
  renderer.render(scene, camera);
  animationFrame = requestAnimationFrame(renderModel);
}

window.addEventListener("resize", resizeRenderer);

document.querySelector('[data-action="toggle-axes"]').addEventListener("click", () => {
  if (!axesHelper) {
    document.querySelector('[data-stage="model"]').click();
    return;
  }
  axesHelper.visible = !axesHelper.visible;
});

const stepButtons = [...document.querySelectorAll(".step-check")];
const progressLabel = document.querySelector("#progressLabel");
const progressBar = document.querySelector("#progressBar");
const completeProcedure = document.querySelector("#completeProcedure");

function updateProgress() {
  const completed = document.querySelectorAll(".procedure-steps li.done").length;
  progressLabel.textContent = `${completed} / ${stepButtons.length} étapes`;
  progressBar.style.width = `${(completed / stepButtons.length) * 100}%`;
  completeProcedure.disabled = completed !== stepButtons.length;
}

stepButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.closest("li").classList.toggle("done");
    updateProgress();
  });
});

completeProcedure.addEventListener("click", () => {
  showToast("Intervention enregistrée à 9 000 km");
  window.setTimeout(() => showScreen("briefing"), 600);
});

updateProgress();
