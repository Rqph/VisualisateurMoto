// Visionneuse d'un assemblage. Chargée seulement à la première ouverture d'une vue 3D.
import {
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** `part` : repère du catalogue, connu des seuls modèles construits pièce par pièce. */
type Piece = { node: Object3D; home: Vector3; path: Vector3[]; part?: string };
type Fragment = { node: Object3D; box: Box3; center: Vector3; size: number };

export type Viewer = {
  /** Affiche un modèle et dit s'il a plusieurs corps à écarter ; `null` si un autre a été demandé entre-temps. */
  show(url: string): Promise<boolean | null>;
  /** Met en évidence les pièces portant ces repères ; aucune si la liste est vide. `cool` : en bleu, lisible sur les carénages rouges. */
  highlight(parts: readonly string[], cool?: boolean): void;
  setSpread(amount: number): void;
  resetCamera(): void;
  setActive(active: boolean): void;
};

/** Fin de course du curseur d'écartement ; un trajet en plusieurs étapes s'y achève. */
const maxSpread = 1.5;
const warmAccent = new Color('#e5313f');
const coolAccent = new Color('#35b8f0');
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

/** Rayon, en pixels, au-delà duquel un appui devient une rotation de la vue et non un choix de pièce. */
const clickSlop = 6;

export function createViewer(container: HTMLElement, onPick: (part: string | null) => void): Viewer {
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
  controls.maxDistance = 16;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const fallbackMaterial = () => new MeshStandardMaterial({ color: '#aeb6b5', roughness: 0.45, metalness: 0.5 });

  let model: Group | null = null;
  let pieces: Piece[] = [];
  let named = false;
  let highlighted: readonly string[] = [];
  let accent = warmAccent;
  let overlays: { mesh: Mesh; original: Material; lit: Material; ghost: Mesh }[] = [];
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
    keepFraming(() => {
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    });
    invalidate();
  }
  new ResizeObserver(resize).observe(container);

  /** Point visé et distance où l'assemblage, dans son écartement actuel, tient tout juste dans la vue prise selon `direction`. */
  function framing(direction: Vector3) {
    const right = new Vector3(0, 1, 0).cross(direction).normalize();
    const up = direction.clone().cross(right);
    const vertical = Math.tan((camera.fov * Math.PI) / 360);
    // Pièce par pièce : la boîte d'un assemblage écarté en biais est bien plus grande que lui.
    const corners = pieces.flatMap(({ node }) => {
      const { min, max } = new Box3().setFromObject(node);
      return Array.from(
        { length: 8 },
        (_, corner) => new Vector3(corner & 1 ? max.x : min.x, corner & 2 ? max.y : min.y, corner & 4 ? max.z : min.z)
      );
    });
    const middle = (axis: Vector3) => {
      const reaches = corners.map((point) => point.dot(axis));
      return (Math.min(...reaches) + Math.max(...reaches)) / 2;
    };
    const center = right.clone().multiplyScalar(middle(right)).addScaledVector(up, middle(up));
    let distance = 0;
    for (const point of corners) {
      point.sub(center);
      const reach = Math.max(Math.abs(point.dot(right)) / (vertical * camera.aspect), Math.abs(point.dot(up)) / vertical);
      distance = Math.max(distance, reach + point.dot(direction));
    }
    return { center, distance: distance * 1.08 };
  }

  /** Applique un changement de taille en gardant l'angle, le zoom et le décalage choisis. */
  function keepFraming(change: () => void) {
    if (!model || !named) return change();
    const direction = camera.position.clone().sub(controls.target).normalize();
    const zoom = camera.position.distanceTo(controls.target);
    const before = framing(direction);
    change();
    const after = framing(direction);
    controls.target.add(after.center).sub(before.center);
    camera.position.copy(controls.target).addScaledVector(direction, (zoom * after.distance) / before.distance);
    controls.update();
    invalidate();
  }

  function resetCamera() {
    // Le modèle tient dans une sphère de diamètre 1, agrandie par l'écartement.
    const radius = 0.5 * (1 + 1.2 * spread);
    const verticalFit = radius / Math.sin((camera.fov * Math.PI) / 360);
    const { center, distance } = named
      ? framing(viewDirection)
      : { center: new Vector3(), distance: verticalFit / Math.min(1, camera.aspect) };
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(viewDirection, distance);
    // Sans amorti le temps d'un calcul : l'élan d'une rotation en cours décalerait la vue recentrée.
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = true;
    invalidate();
  }

  function applySpread() {
    for (const { node, home, path } of pieces) {
      const progress = (spread / maxSpread) * path.length;
      const stage = Math.min(Math.floor(progress), path.length - 1);
      const from = stage ? path[stage - 1] : new Vector3();
      node.position.copy(home).add(from).addScaledVector(path[stage].clone().sub(from), progress - stage);
    }
    invalidate();
  }

  function clearHighlight() {
    for (const { mesh, original, lit, ghost } of overlays) {
      mesh.material = original;
      lit.dispose();
      (ghost.material as Material).dispose();
      mesh.remove(ghost);
    }
    overlays = [];
  }

  function applyHighlight() {
    clearHighlight();
    for (const { node, part } of pieces) {
      if (!part || !highlighted.includes(part)) continue;
      const meshes: Mesh[] = [];
      node.traverse((object) => {
        if (object instanceof Mesh) meshes.push(object);
      });
      for (const mesh of meshes) {
        const original = mesh.material as MeshStandardMaterial;
        const lit = original.clone();
        lit.color.lerp(accent, 0.55);
        lit.emissive.copy(accent).multiplyScalar(0.35);
        mesh.material = lit;
        // Un voile visible à travers les autres pièces : une rondelle cachée se repère aussi assemblée.
        const ghost = new Mesh(mesh.geometry, new MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.16, depthTest: false, depthWrite: false }));
        ghost.raycast = () => {};
        mesh.add(ghost);
        overlays.push({ mesh, original, lit, ghost });
      }
    }
    invalidate();
  }

  const raycaster = new Raycaster();
  function pieceAt(event: PointerEvent) {
    if (!model || !named) return null;
    const bounds = renderer.domElement.getBoundingClientRect();
    const pointer = new Vector2(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((event.clientY - bounds.top) / bounds.height) * 2
    );
    raycaster.setFromCamera(pointer, camera);
    let object: Object3D | null = raycaster.intersectObject(model, true)[0]?.object ?? null;
    while (object && !object.userData.part) object = object.parent;
    return object ? (object.userData.part as string) : null;
  }

  let pressed: { x: number; y: number; id: number } | null = null;
  renderer.domElement.addEventListener('pointerdown', (event) => {
    // Un second doigt posé annonce un zoom, pas un choix.
    pressed = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
  });
  renderer.domElement.addEventListener('pointerup', (event) => {
    const start = pressed;
    pressed = null;
    if (!named || !start || start.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= clickSlop) onPick(pieceAt(event));
  });
  renderer.domElement.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    renderer.domElement.style.cursor = pieceAt(event) ? 'pointer' : '';
  });

  return {
    async show(url) {
      const current = ++request;
      if (model) {
        clearHighlight();
        scene.remove(model);
        disposeModel(model);
        model = null;
        pieces = [];
        named = false;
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
      const parts: Object3D[] = [];
      loaded.traverse((object) => {
        if (object.userData.part) parts.push(object);
        if (!(object instanceof Mesh) || !object.parent) return;
        if (!object.geometry.attributes.normal) object.geometry.computeVertexNormals();
        if (!(object.material instanceof MeshStandardMaterial)) object.material = fallbackMaterial();
        // Un même corps à plusieurs matières est chargé comme un groupe de maillages.
        nodes.add(parser.associations.get(object.parent)?.meshes === undefined ? object : object.parent);
      });
      named = parts.length > 0;
      if (named) {
        // Modèle construit pièce par pièce : le déplacement suit l'ordre de montage inscrit dans le fichier.
        pieces = parts.map((node) => ({
          node,
          part: node.userData.part as string,
          home: node.position.clone(),
          // `path` : étapes de démontage successives. `spread` : déplacement unique, donné pour un écartement de 1.
          path: node.userData.path
            ? (node.userData.path as number[][]).map((point) => new Vector3().fromArray(point))
            : [new Vector3().fromArray(node.userData.spread as number[]).multiplyScalar(maxSpread)]
        }));
      } else {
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
          pieces.push({ node: fragment.node, home: fragment.node.position.clone(), path: [offset.multiplyScalar(maxSpread)] });
        }
      }

      model = wrapper;
      scene.add(wrapper);
      applySpread();
      applyHighlight();
      resetCamera();
      return pieces.length > 1;
    },
    highlight(parts, cool = false) {
      highlighted = parts;
      accent = cool ? coolAccent : warmAccent;
      applyHighlight();
    },
    setSpread(amount) {
      keepFraming(() => {
        spread = amount;
        applySpread();
      });
    },
    resetCamera,
    setActive(value) {
      active = value;
      if (value) resize();
    }
  };
}
