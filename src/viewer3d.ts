// Visionneuse d'un assemblage. Chargée seulement à la première ouverture d'une vue 3D.
import {
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

type Piece = { node: Object3D; home: Vector3; offset: Vector3 };
type Fragment = { node: Object3D; box: Box3; center: Vector3; size: number };

export type Viewer = {
  /** Affiche un modèle et dit s'il a plusieurs corps à écarter ; `null` si un autre a été demandé entre-temps. */
  show(url: string): Promise<boolean | null>;
  setSpread(amount: number): void;
  resetCamera(): void;
  setActive(active: boolean): void;
};

const viewDirection = new Vector3(0.85, 0.55, 1).normalize();

function disposeModel(model: Object3D) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) material.dispose();
  });
}

/** Direction principale de l'assemblage : celle où les plus gros corps s'échelonnent. */
function assemblyAxis(fragments: Fragment[]) {
  const mean = new Vector3();
  let total = 0;
  for (const { center, size } of fragments) {
    const weight = size ** 2;
    mean.addScaledVector(center, weight);
    total += weight;
  }
  mean.divideScalar(total || 1);

  let axis = new Vector3(1, 0.9, 0.8).normalize();
  for (let step = 0; step < 40; step += 1) {
    const next = new Vector3();
    for (const { center, size } of fragments) {
      const delta = center.clone().sub(mean);
      next.addScaledVector(delta, delta.dot(axis) * size ** 2);
    }
    if (next.lengthSq() < 1e-18) break;
    axis = next.normalize();
  }
  return axis;
}

/**
 * Les modèles ne nomment pas leurs pièces : une denture ou un filetage y sont des fragments à part.
 * Un petit fragment suit donc le plus petit corps nettement plus grand qui contient son centre.
 */
function hostOf(fragment: Fragment, bySize: Fragment[]): Fragment {
  const probe = new Box3();
  for (const candidate of bySize) {
    if (candidate.size < fragment.size * 1.6) continue;
    probe.copy(candidate.box).expandByScalar(candidate.size * 0.04);
    if (probe.containsPoint(fragment.center)) return hostOf(candidate, bySize);
  }
  return fragment;
}

export function createViewer(container: HTMLElement): Viewer {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color('#161c1a');
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const key = new DirectionalLight('#ffffff', 2.4);
  key.position.set(2, 3.5, 2.5);
  scene.add(key);

  const camera = new PerspectiveCamera(38, 1, 0.01, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 0.4;
  controls.maxDistance = 9;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const fallbackMaterial = () => new MeshStandardMaterial({ color: '#aeb6b5', roughness: 0.45, metalness: 0.5 });

  let model: Group | null = null;
  let pieces: Piece[] = [];
  let spread = 0;
  let active = false;
  let request = 0;
  let frame = 0;

  // Rendu à la demande : aucune image calculée quand rien ne bouge.
  function draw() {
    frame = 0;
    if (!active) return;
    controls.update();
    renderer.render(scene, camera);
  }
  function invalidate() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  controls.addEventListener('change', invalidate);

  function resize() {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    invalidate();
  }
  new ResizeObserver(resize).observe(container);

  function resetCamera() {
    // Le modèle tient dans une sphère de diamètre 1, agrandie par l'écartement.
    const radius = 0.5 * (1 + 1.2 * spread);
    const verticalFit = radius / Math.sin((camera.fov * Math.PI) / 360);
    const distance = verticalFit / Math.min(1, camera.aspect);
    controls.target.set(0, 0, 0);
    camera.position.copy(viewDirection).multiplyScalar(distance);
    controls.update();
    invalidate();
  }

  function applySpread() {
    for (const { node, home, offset } of pieces) node.position.copy(home).addScaledVector(offset, spread);
    invalidate();
  }

  return {
    async show(url) {
      const current = ++request;
      if (model) {
        scene.remove(model);
        disposeModel(model);
        model = null;
        pieces = [];
        invalidate();
      }

      const { scene: loaded, parser } = await loader.loadAsync(url);
      if (current !== request) {
        disposeModel(loaded);
        return null;
      }

      const wrapper = new Group();
      wrapper.add(loaded);
      const bounds = new Box3().setFromObject(loaded);
      const center = bounds.getCenter(new Vector3());
      const diagonal = bounds.getSize(new Vector3()).length() || 1;
      loaded.position.sub(center);
      wrapper.scale.setScalar(1 / diagonal);
      wrapper.updateMatrixWorld(true);

      const nodes = new Set<Object3D>();
      loaded.traverse((object) => {
        if (!(object instanceof Mesh) || !object.parent) return;
        if (!object.geometry.attributes.normal) object.geometry.computeVertexNormals();
        if (!(object.material instanceof MeshStandardMaterial)) object.material = fallbackMaterial();
        // Un même corps à plusieurs matières est chargé comme un groupe de maillages.
        nodes.add(parser.associations.get(object.parent)?.meshes === undefined ? object : object.parent);
      });
      const fragments: Fragment[] = [...nodes].map((node) => {
        const box = new Box3().setFromObject(node);
        return { node, box, center: box.getCenter(new Vector3()), size: box.getSize(new Vector3()).length() };
      });
      const bySize = [...fragments].sort((left, right) => left.size - right.size);
      const axis = assemblyAxis(fragments);
      for (const fragment of fragments) {
        const parent = fragment.node.parent!;
        const target = axis.clone().multiplyScalar(hostOf(fragment, bySize).center.dot(axis) * 1.4);
        const offset = parent.worldToLocal(target).sub(parent.worldToLocal(new Vector3()));
        pieces.push({ node: fragment.node, home: fragment.node.position.clone(), offset });
      }

      model = wrapper;
      scene.add(wrapper);
      applySpread();
      resetCamera();
      return pieces.length > 1;
    },
    setSpread(amount) {
      spread = amount;
      applySpread();
    },
    resetCamera,
    setActive(value) {
      active = value;
      if (value) resize();
    }
  };
}
