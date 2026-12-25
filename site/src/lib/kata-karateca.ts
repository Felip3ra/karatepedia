import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cloth, shade, type Capsule, type ClothRest } from "./kata-cloth";
import type { Body } from "./kata-motion";
import { Rig, world, type RigData } from "./kata-rig";
import type { KataFigure3d } from "./kata-scene";

/** O modelo sai de scripts/build-karateca.mjs. */
const MODEL = "/models/karateca.glb";
/** Acima disto, o tecido passa à conta mais leve, para a animação não engasgar. */
const SLOW_MS = 9;
const ACCENT = new THREE.Color(0xd8402c);

type Attribute = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
/** Copia um atributo compactado para números comuns. */
const plain = (attribute: Attribute, width: number) => {
  const out = new Float32Array(attribute.count * width);
  for (let i = 0; i < attribute.count; i++) for (let k = 0; k < width; k++) out[i * width + k] = attribute.getComponent(i, k);
  return out;
};

/** Troca posição e normais compactadas por números comuns, que podem mudar a cada quadro. */
const thaw = (geometry: THREE.BufferGeometry) => {
  for (const key of ["position", "normal"]) geometry.setAttribute(key, new THREE.BufferAttribute(plain(geometry.getAttribute(key), 3), 3));
};

/** Gola e faixa: seguem os ossos e o balanço do casaco em volta delas. */
class Trim {
  private readonly rest: Float32Array;
  private readonly joints: Float32Array;
  private readonly weights: Float32Array;
  private readonly follow: Float32Array;

  constructor(
    private readonly geometry: THREE.BufferGeometry,
    private readonly jacket: Cloth,
  ) {
    this.rest = plain(geometry.getAttribute("position"), 3);
    this.joints = plain(geometry.getAttribute("skinIndex"), 4);
    this.weights = plain(geometry.getAttribute("skinWeight"), 4);
    this.follow = plain(geometry.getAttribute("_follow"), 4);
    thaw(geometry);
  }

  update(matrices: readonly THREE.Matrix4[]) {
    const at = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    const [rest, moved, sum] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < at.count; i++) {
      sum.set(0, 0, 0);
      rest.fromArray(this.rest, i * 3);
      for (let k = i * 4; k < i * 4 + 4; k++) {
        if (this.weights[k]) sum.addScaledVector(moved.copy(rest).applyMatrix4(matrices[this.joints[k]]), this.weights[k]);
        sum.addScaledVector(this.jacket.drift(this.follow[k], moved), 0.25);
      }
      at.setXYZ(i, sum.x, sum.y, sum.z);
    }
    at.needsUpdate = true;
    shade(this.geometry);
  }
}

/**
 * Quanto cada ponto recua da câmera só na hora de decidir o que fica na frente, em metros. As camadas de roupa estão a
 * poucos milímetros umas das outras; com isso, a de dentro nunca fura a de fora.
 */
const LAYERS: Readonly<Record<string, (height: number) => number>> = {
  trousers: (y) => 0.05 * THREE.MathUtils.smoothstep(y, -0.42, -0.2),
  jacket: () => 0.006,
  tails: () => -0.03,
  belt: () => -0.016,
  collar: () => -0.006,
  head: (y) => 0.012 * (1 - THREE.MathUtils.smoothstep(y, 0.5, 0.58)),
};
const recede = (geometry: THREE.BufferGeometry, material: THREE.Material, depth: (height: number) => number) => {
  const at = geometry.getAttribute("position");
  geometry.setAttribute("layer", new THREE.BufferAttribute(Float32Array.from({ length: at.count }, (_, i) => depth(at.getY(i))), 1));
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float layer;").replace(
      "#include <project_vertex>",
      `#include <project_vertex>
      vec4 farther = projectionMatrix * vec4(mvPosition.xyz * (1.0 + layer / length(mvPosition.xyz)), 1.0);
      gl_Position.z = farther.z / farther.w * gl_Position.w;`,
    );
  };
};

/** Mão ou pé: fica vermelho quando faz a técnica. */
class Part {
  private lit: boolean | null = null;
  private readonly base: Float32Array;
  private readonly glow: Float32Array;

  constructor(private readonly geometry: THREE.BufferGeometry) {
    this.base = plain(geometry.getAttribute("color"), 3);
    this.glow = plain(geometry.getAttribute("_glow"), 1);
    geometry.setAttribute("color", new THREE.BufferAttribute(this.base.slice(), 3));
  }

  light(on: boolean) {
    if (on === this.lit) return;
    this.lit = on;
    const colour = this.geometry.getAttribute("color") as THREE.BufferAttribute;
    const mix = new THREE.Color();
    for (let i = 0; i < colour.count; i++) {
      mix.fromArray(this.base, i * 3).lerp(ACCENT, on ? this.glow[i] * 0.8 : 0);
      colour.setXYZ(i, mix.r, mix.g, mix.b);
    }
    colour.needsUpdate = true;
  }
}

export const loadKarateca = async (): Promise<KataFigure3d> => karateca((await new GLTFLoader().loadAsync(MODEL)).scene);

/** Monta o karateca a partir das malhas do modelo. */
export function karateca(model: THREE.Object3D): KataFigure3d {
  const data = model.userData as RigData & { knot: [number, number, number] };
  const rig = new Rig(data);
  const group = new THREE.Group();
  const bones = data.bones.map(() => new THREE.Bone());
  const skeleton = new THREE.Skeleton(bones, data.bones.map(() => new THREE.Matrix4()));

  const source = new Map<string, THREE.Mesh>();
  model.traverse((o) => o instanceof THREE.Mesh && source.set(o.name, o));
  const show = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };

  const cloths = new Map<string, Cloth>();
  const trims: Trim[] = [];
  const parts = new Map<string, Part>();
  for (const [name, { geometry, material }] of source) {
    const surface = material as THREE.MeshStandardMaterial;
    if (LAYERS[name]) recede(geometry, surface, LAYERS[name]);
    if (geometry.hasAttribute("_loose")) {
      const from = (key: string, width: number) => plain(geometry.getAttribute(key), width);
      const rest: ClothRest = { position: from("position", 3), below: from("_body", 3), normal: from("normal", 3), joints: from("skinIndex", 4), weights: from("skinWeight", 4) };
      geometry.userData = rest;
      thaw(geometry);
      const cloth = new Cloth(geometry);
      geometry.setAttribute("position", new THREE.BufferAttribute(cloth.position, 3));
      cloths.set(name, cloth);
      show(new THREE.Mesh(geometry, surface));
    } else if (!geometry.hasAttribute("_follow")) {
      surface.roughness = /^eye/.test(name) ? 0.25 : name === "hair" ? 0.75 : 0.62;
      if (geometry.hasAttribute("_glow")) parts.set(name, new Part(geometry));
      const mesh = new THREE.SkinnedMesh(geometry, surface);
      mesh.bind(skeleton, new THREE.Matrix4());
      show(mesh);
    }
  }
  const jacket = cloths.get("jacket")!;
  for (const name of ["collar", "belt"]) {
    const { geometry, material } = source.get(name)!;
    trims.push(new Trim(geometry, jacket));
    show(new THREE.Mesh(geometry, material));
  }
  const belt = source.get("belt")!.material as THREE.MeshStandardMaterial;
  const knot = new THREE.Group();
  for (const [turn, z] of [[0.35, 0], [-0.35, 0.008]]) {
    const wrap = show(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.036, 0.026, 3, 0.011), belt));
    wrap.rotation.z = turn;
    wrap.position.z = z;
    knot.add(wrap);
  }
  group.add(knot);
  const pelvis = data.bones.indexOf("pelvis");
  /** Quanto o tecido tem demorado por quadro, em milissegundos. */
  let cost = 0;

  return {
    object: group,
    update(body: Body, seconds: number) {
      rig.pose(body);
      rig.matrices.forEach((m, i) => bones[i].matrixWorld.copy(m));
      const obstacles: Capsule[] = (["left", "right"] as const).map((side) => {
        const [hip, knee] = [world(body.legs[side].root), world(body.legs[side].joint)];
        return { from: hip.lerp(knee, 0.15), to: knee, radius: [0.15, 0.118] };
      });
      const began = performance.now();
      for (const cloth of cloths.values()) cloth.update(rig.matrices, obstacles, seconds, cost > SLOW_MS);
      cloths.get("tails")!.lie(jacket);
      // A conta mais leve custa cerca de metade; dobrada aqui, a comparação continua valendo e o modo não fica alternando.
      if (seconds > 0) cost += ((performance.now() - began) * (cost > SLOW_MS ? 2 : 1) - cost) * 0.05;
      for (const trim of trims) trim.update(rig.matrices);
      knot.matrixAutoUpdate = false;
      knot.matrix.copy(rig.matrices[pelvis]).multiply(new THREE.Matrix4().makeTranslation(...data.knot));
      for (const [side, s] of [["left", "L"], ["right", "R"]] as const) {
        parts.get(`hand${s}`)!.light(body.hand === side && body.kick === null);
        parts.get(`foot${s}`)!.light(body.kick === side);
      }
      return Math.max(...[...cloths.values()].map((c) => c.speed)) > 0.03;
    },
  };
}
