/**
 * Gera public/models/karateca.glb, o corpo do boneco das katas, a partir dos dados do MakeHuman.
 *
 *   node scripts/build-karateca.mjs <pasta com os dados do MakeHuman>
 *
 * A pasta precisa de base.obj, default.mhskel, default_weights.mhw e dos alvos <origem>-male-young.target, todos em
 * makehuman/data do repositório github.com/makehumancommunity/makehuman. Esses dados são CC0 (domínio público).
 * O kimono, a faixa, o cabelo, os olhos e as sobrancelhas são criados aqui, sobre a malha do corpo.
 */
import fs from "node:fs";
import path from "node:path";

const SOURCE = process.argv[2];
const OUT = process.argv[3] ?? "public/models/karateca.glb";
if (!SOURCE) throw new Error("Informe a pasta com os dados do MakeHuman.");
const read = (file) => fs.readFileSync(path.join(SOURCE, file), "utf8");

// ── Vetores ──────────────────────────────────────────────────────────────
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => add(a, b, -1);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
const unit = (a) => add([0, 0, 0], a, 1 / (len(a) || 1));
const mix = (a, b, t) => add(a, sub(b, a), t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x, a, b) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const table = (rows, at) => {
  let i = 0;
  while (i < rows.length - 2 && at > rows[i + 1][0]) i++;
  const k = smooth(at, rows[i][0], rows[i + 1][0]);
  return rows[i].slice(1).map((v, n) => lerp(v, rows[i + 1][n + 1], k));
};

// ── Leitura do MakeHuman (em decímetros; +Y para cima, +Z para a frente, +X é a esquerda do corpo) ──
const points = [];
const faces = {};
{
  let group = "";
  for (const line of read("base.obj").split("\n")) {
    const p = line.trim().split(/\s+/);
    if (p[0] === "v") points.push(p.slice(1).map(Number));
    else if (p[0] === "g") group = p[1];
    else if (p[0] === "f") (faces[group] ??= []).push(p.slice(1).map((x) => Number(x.split("/")[0]) - 1));
  }
}
for (const [origin, weight] of [["asian", 0.4], ["caucasian", 0.4], ["african", 0.2]]) {
  for (const line of read(`${origin}-male-young.target`).split("\n")) {
    if (!line.trim() || line[0] === "#") continue;
    const [i, ...d] = line.trim().split(/\s+/).map(Number);
    points[i] = add(points[i], d, weight);
  }
}

// ── Esqueleto: os 163 ossos viram 60 ─────────────────────────────────────
const rig = JSON.parse(read("default.mhskel"));
const jointAt = (name) => {
  const ring = rig.joints[name];
  return ring.reduce((sum, i) => add(sum, points[i], 1 / ring.length), [0, 0, 0]);
};
const headOf = (bone) => jointAt(rig.bones[bone].head);
const tailOf = (bone) => jointAt(rig.bones[bone].tail);

/** Osso do boneco → osso do MakeHuman que dá a posição dele. */
const bones = { pelvis: null, spine: "spine04", chest: "spine02", upper: "spine01", neck: "neck01", head: "head" };
for (const s of ["L", "R"]) {
  Object.assign(bones, {
    [`clavicle${s}`]: `clavicle.${s}`,
    [`armA${s}`]: `upperarm01.${s}`,
    [`armB${s}`]: `upperarm02.${s}`,
    [`foreA${s}`]: `lowerarm01.${s}`,
    [`foreB${s}`]: `lowerarm02.${s}`,
    [`hand${s}`]: `wrist.${s}`,
    [`thighA${s}`]: `upperleg01.${s}`,
    [`thighB${s}`]: `upperleg02.${s}`,
    [`shinA${s}`]: `lowerleg01.${s}`,
    [`shinB${s}`]: `lowerleg02.${s}`,
    [`foot${s}`]: `foot.${s}`,
    [`toes${s}`]: `toe2-1.${s}`,
  });
  for (let f = 1; f <= 5; f++) for (let p = 1; p <= 3; p++) bones[`finger${f}${p}${s}`] = `finger${f}-${p}.${s}`;
}
const names = Object.keys(bones);
const mapped = new Map(Object.entries(bones).filter(([, mh]) => mh).map(([own, mh]) => [mh, own]));
const mergeInto = (bone) => {
  if (bone === "root" || bone.startsWith("pelvis") || bone === "spine05") return "pelvis";
  const side = bone.slice(-1);
  if (bone.startsWith("toe")) return `toes${side}`;
  for (let b = bone; b; b = rig.bones[b].parent) if (mapped.has(b)) return mapped.get(b);
  return "pelvis";
};
const influence = points.map(() => new Map());
for (const [bone, list] of Object.entries(JSON.parse(read("default_weights.mhw")).weights)) {
  const own = names.indexOf(mergeInto(bone));
  for (const [i, w] of list) influence[i].set(own, (influence[i].get(own) ?? 0) + w);
}

const heads = Object.fromEntries(names.map((n) => [n, bones[n] ? headOf(bones[n]) : [0, 0, 0]]));
const ends = {};
for (const s of ["L", "R"]) {
  heads[`thighA${s}`] = headOf(`upperleg01.${s}`);
  for (let f = 1; f <= 5; f++) ends[`finger${f}3${s}`] = tailOf(`finger${f}-3.${s}`);
}
const hips = mix(heads.thighAL, heads.thighAR, 0.5);
heads.pelvis = hips;

// ── Ajuste às medidas do boneco (kata-motion.ts), em decímetros ──────────
const LENGTHS = { hip: 0.9, thigh: 4.5, shank: 4.4, shoulder: 1.9, upperArm: 2.8, forearm: 2.6 };
const fitted = { ...heads };
/** Quanto cada osso estica no próprio eixo. */
const stretch = {};
for (const [s, sign] of [["L", 1], ["R", -1]]) {
  const chain = (list, start, length) => {
    // `list` são os ossos do segmento, do primeiro ao começo do seguinte.
    const from = heads[list[0]];
    const to = heads[list.at(-1)];
    const axis = unit(sub(to, from));
    const k = length / len(sub(to, from));
    for (const b of list) fitted[b] = add(start, sub(heads[b], from), k);
    for (const b of list.slice(0, -1)) stretch[b] = [axis, k];
  };
  const hip = [sign * LENGTHS.hip, heads[`thighA${s}`][1], heads[`thighA${s}`][2]];
  chain([`thighA${s}`, `thighB${s}`, `shinA${s}`], hip, LENGTHS.thigh);
  chain([`shinA${s}`, `shinB${s}`, `foot${s}`], fitted[`shinA${s}`], LENGTHS.shank);
  const shoulder = [sign * LENGTHS.shoulder, heads[`armA${s}`][1], heads[`armA${s}`][2]];
  chain([`armA${s}`, `armB${s}`, `foreA${s}`], shoulder, LENGTHS.upperArm);
  chain([`foreA${s}`, `foreB${s}`, `hand${s}`], fitted[`foreA${s}`], LENGTHS.forearm);
  fitted[`toes${s}`] = add(heads[`toes${s}`], sub(fitted[`foot${s}`], heads[`foot${s}`]));
  for (let f = 1; f <= 5; f++) {
    for (let p = 1; p <= 3; p++) fitted[`finger${f}${p}${s}`] = add(heads[`finger${f}${p}${s}`], sub(fitted[`hand${s}`], heads[`hand${s}`]));
    ends[`finger${f}3${s}`] = add(ends[`finger${f}3${s}`], sub(fitted[`hand${s}`], heads[`hand${s}`]));
  }
}
const vertices = points.map((p, i) => {
  const total = [...influence[i].values()].reduce((a, b) => a + b, 0);
  if (!total) return p;
  let out = [0, 0, 0];
  for (const [b, w] of influence[i]) {
    const name = names[b];
    let d = sub(p, heads[name]);
    if (stretch[name]) d = add(d, stretch[name][0], dot(d, stretch[name][0]) * (stretch[name][1] - 1));
    out = add(out, add(fitted[name], d), w / total);
  }
  return out;
});

/** Os quatro ossos que mais puxam um ponto, com pesos que somam 1. */
const four = (map) => {
  const top = [...map].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = top.reduce((sum, [, w]) => sum + w, 0) || 1;
  while (top.length < 4) top.push([0, 0]);
  return { joints: top.map(([b]) => b), weights: top.map(([, w]) => w / total) };
};
const blend = (parts) => {
  const out = new Map();
  for (const [map, k] of parts) for (const [b, w] of map) out.set(b, (out.get(b) ?? 0) + w * k);
  return out;
};
const pull = (i, test) => {
  let sum = 0;
  let total = 0;
  for (const [b, w] of influence[i]) {
    total += w;
    if (test(names[b])) sum += w;
  }
  return total ? sum / total : 0;
};

// ── Malhas ───────────────────────────────────────────────────────────────
const normalsOf = (verts, quads) => {
  const out = verts.map(() => [0, 0, 0]);
  for (const f of quads) {
    const n = cross(sub(verts[f[2]], verts[f[0]]), sub(verts[f[3] ?? f[0]], verts[f[1]]));
    const face = f.length === 4 ? n : cross(sub(verts[f[1]], verts[f[0]]), sub(verts[f[2]], verts[f[0]]));
    for (const i of f) out[i] = add(out[i], face);
  }
  return out.map(unit);
};
const bodyNormals = normalsOf(vertices, faces.body);

/** Junta só os pontos usados pelas faces, na ordem em que aparecem. */
const compact = (quads, fields) => {
  const seen = new Map();
  const index = quads.map((f) => f.map((i) => seen.get(i) ?? (seen.set(i, seen.size), seen.size - 1)));
  const used = [...seen.keys()];
  return { quads: index, used, ...Object.fromEntries(Object.entries(fields).map(([k, at]) => [k, used.map(at)])) };
};
const meshes = [];
const HEX = (hex) => [16, 8, 0].map((s) => ((hex >> s) & 255) / 255);

/** Ponto mais próximo no eixo de um membro e a posição (0 a 1) ao longo dele. */
const alongAxis = (p, a, b) => {
  const axis = sub(b, a);
  const t = dot(sub(p, a), axis) / dot(axis, axis);
  return { t, foot: add(a, axis, t) };
};
const armPull = (i) => pull(i, (n) => /^(arm|fore|hand)/.test(n));
const legPull = (i) => pull(i, (n) => /^(thigh|shin|foot|toes)/.test(n));
const sideOf = (i) => (vertices[i][0] >= 0 ? "L" : "R");
const armT = (i) => {
  const s = sideOf(i);
  const up = alongAxis(vertices[i], fitted[`armA${s}`], fitted[`foreA${s}`]);
  const low = alongAxis(vertices[i], fitted[`foreA${s}`], fitted[`hand${s}`]);
  // 0 no ombro, 1 no cotovelo e 2 no punho.
  return low.t > 0 && up.t > 0.8 ? { t: 1 + low.t, foot: low.foot } : { t: up.t, foot: up.foot };
};
const legT = (i) => {
  const s = sideOf(i);
  const up = alongAxis(vertices[i], fitted[`thighA${s}`], fitted[`shinA${s}`]);
  const low = alongAxis(vertices[i], fitted[`shinA${s}`], fitted[`foot${s}`]);
  return low.t > 0 ? { t: 1 + low.t, foot: low.foot } : { t: up.t, foot: up.foot };
};
// Pele: só o que aparece fora do kimono.
const isHand = (n) => /^(fore|hand|finger)/.test(n);
const isFoot = (n) => /^(shin|foot|toes)/.test(n);
const isNeck = (n) => /^(head|neck|upper|clavicle|chest)/.test(n);
const SKIN = HEX(0xd2a083);
const LIPS = HEX(0xb5735f);
const centre = (f) => f.reduce((s, i) => add(s, vertices[i], 1 / f.length), [0, 0, 0]);
const skinColour = (i) => {
  const [x, y, z] = vertices[i];
  const mouth = smooth(z, 1.36, 1.44) * (1 - smooth(Math.abs(x), 0.2, 0.3)) * smooth(y, LIP.low - 0.03, LIP.low + 0.02) * (1 - smooth(y, LIP.high - 0.02, LIP.high + 0.03));
  const warm = 0.06 * smooth(z, 1.0, 1.3) * smooth(y, 7.3, 7.45) * (1 - smooth(y, 7.6, 7.75)) * smooth(Math.abs(x), 0.2, 0.45);
  return mix(add(SKIN, [0.02, -0.05, -0.05], warm * 10), LIPS, mouth * 0.75);
};
const LIP = { low: 7.13, high: 7.33 };
const skinPart = (name, keep) => {
  const quads = faces.body.filter(keep);
  meshes.push({ name, ...compact(quads, { position: (i) => vertices[i], normal: (i) => bodyNormals[i], colour: skinColour, glow: (i) => pull(i, (n) => /^(hand|finger|foot|toes)/.test(n)), skin: (i) => four(influence[i]) }) });
};
const most = (f, test) => f.reduce((s, i) => s + pull(i, test), 0) / f.length > 0.5;
skinPart("head", (f) => {
  const [x, y, z] = centre(f);
  return most(f, isNeck) && (y > 6.2 || (z > 0.2 && y > 3.1 && Math.abs(x) < 1));
});
for (const [s, side] of [["L", 1], ["R", -1]]) {
  skinPart(`hand${s}`, (f) => most(f, isHand) && f.some((i) => armT(i).t > 1.35 || pull(i, (n) => /^(hand|finger)/.test(n)) > 0.1) && Math.sign(centre(f)[0]) === side);
  skinPart(`foot${s}`, (f) => most(f, isFoot) && f.some((i) => legT(i).t > 1.55) && Math.sign(centre(f)[0]) === side);
}

// ── Kimono: a malha-guia que o site anima ────────────────────────────────
/** Divide cada face em quatro, para o tecido ter pontos bastantes para dobrar. */
const divide = (quads) => {
  const middle = new Map();
  const between = (...ids) => {
    const key = [...ids].sort((a, b) => a - b).join();
    if (!middle.has(key)) {
      middle.set(key, vertices.length);
      vertices.push(ids.reduce((s, i) => add(s, vertices[i], 1 / ids.length), [0, 0, 0]));
      influence.push(blend(ids.map((i) => [influence[i], 1 / ids.length])));
    }
    return middle.get(key);
  };
  return quads.flatMap((f) => {
    const face = between(...f);
    return f.map((a, k) => [a, between(a, f[(k + 1) % 4]), face, between(f[(k + 3) % 4], a)]);
  });
};
const tights = divide(faces["helper-tights"]);
const BELT = hips[1] + 0.78;
const WAIST = new Map([[names.indexOf("pelvis"), 0.8], [names.indexOf("spine"), 0.2]]);
/** Contorno do corpo na altura da faixa. */
const beltShape = (angle, wide = 0, deep = wide) => [Math.sin(angle) * (1.52 + wide), 0, hips[2] + 0.08 + Math.cos(angle) * (1.1 + deep)];
const SLEEVE_END = 1.72;
const HEM = hips[1] - 2.05;
const V_TOP = { x: 0.66, y: 6.42 };
/** Meia largura do decote a uma altura: a gola desce do lado do pescoço até cruzar no peito. */
const V_SLOPE = (V_TOP.x + 0.42) / (V_TOP.y - BELT);
const neckline = (y) => V_TOP.x - (V_TOP.y - y) * V_SLOPE;

/** Afasta o ponto do eixo até o tecido ficar com a folga pedida. */
const inflate = (p, foot, radius, minimum) => {
  const out = sub(p, foot);
  const r = len(out);
  return add(foot, out, Math.max(radius, r + minimum) / (r || 1));
};
const bodyPoint = (i) => vertices[i];
const jacketPoint = (i) => {
  const p = vertices[i];
  const { t, foot } = armT(i);
  const [sleeve] = table([[0, 0.72], [0.35, 0.74], [1, 0.72], [1.7, 0.86]], t);
  const arm = inflate(p, foot, sleeve, 0.12);
  // No tronco, o tecido cai do peito e das costas até a faixa, sem entrar na cintura.
  const [w, back, front] = table([[BELT, 1.5, -1.06, 1.1], [BELT + 0.3, 1.52, -1.08, 1.12], [BELT + 1.2, 1.74, -1.3, 1.28], [BELT + 2.2, 1.92, -1.42, 1.44], [BELT + 3.2, 1.98, -1.4, 1.42], [BELT + 4.2, 1.8, -1.15, 1.1], [BELT + 5, 1.1, -0.9, 0.9]], p[1]);
  const mid = [0, p[1], (back + front) / 2 - 0.02];
  const angle = Math.atan2(p[0] / w, (p[2] - mid[2]) / ((front - back) / 2));
  const soft = (n) => Math.sign(n) * Math.abs(n) ** 0.85;
  const shell = [soft(Math.sin(angle)) * w, p[1], mid[2] + (soft(Math.cos(angle)) * (front - back)) / 2];
  const own = add(p, unit(sub(p, mid)), 0.13);
  const outside = len(sub(shell, mid)) > len(sub(own, mid)) ? shell : own;
  const upperBody = smooth(p[1], 5.1, 5.7);
  const torso = mix(outside, add(p, tightNormals[i], 0.12), upperBody);
  return mix(torso, arm, smooth(armPull(i), 0.35, 0.95));
};
const trouserPoint = (i) => {
  const p = vertices[i];
  const { t, foot } = legT(i);
  const [radius] = table([[0, 1.0], [0.3, 1.02], [1, 0.86], [2, 0.98]], t);
  const leg = inflate(p, foot, radius, 0.12);
  const sign = Math.sign(p[0]) || 1;
  if (sign * leg[0] < 0.03 && Math.abs(p[0]) > 0.02) leg[0] = sign * 0.03;
  const hip = add(p, unit([p[0], 0, p[2] - hips[2]]), 0.12);
  const lower = mix(hip, leg, smooth(-p[1], -hips[1] + 0.2, -hips[1] + 1.6));
  // A cintura da calça fica por dentro da faixa e do casaco.
  const angle = Math.atan2(p[0] / 1.52, (p[2] - hips[2] - 0.08) / 1.1);
  return mix(lower, add(beltShape(angle, -0.2), [0, p[1], 0]), smooth(p[1], BELT - 0.75, BELT - 0.1));
};
const tightNormals = normalsOf(vertices, tights);

/** Onde uma reta encontra a malha; devolve a maior distância, que é a superfície de fora. */
const castRay = (m, from, dir) => {
  let best = null;
  for (const q of m.quads) {
    for (const [a, b, c] of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
      const [e1, e2] = [sub(m.position[b], m.position[a]), sub(m.position[c], m.position[a])];
      const h = cross(dir, e2);
      const det = dot(e1, h);
      if (Math.abs(det) < 1e-9) continue;
      const d = sub(from, m.position[a]);
      const u = dot(d, h) / det;
      const g = cross(d, e1);
      const v = dot(dir, g) / det;
      if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const t = dot(e2, g) / det;
      if (best === null || t > best) best = t;
    }
  }
  return best;
};
/** O casaco sem o decote: é sobre ele que a gola corre. */
const whole = { quads: tights.filter((f) => f.reduce((s, i) => s + armPull(i), 0) / f.length < 0.5 && centre(f)[1] > BELT), position: vertices.map((_, i) => i) };
for (const i of new Set(whole.quads.flat())) whole.position[i] = jacketPoint(i);
const front = (x, y) => {
  const hit = [0, 0.04, -0.04, 0.09, -0.09, 0.16, -0.16].map((d) => castRay(whole, [x + d, y, -5], [0, 0, 1])).filter((t) => t !== null);
  return hit.length ? Math.max(...hit) - 5 : null;
};
const collar = (lift) => {
  const path = [];
  const STEPS = 34;
  const surface = (side, y) => {
    const x = side * neckline(y);
    return { x, z: front(x, y) };
  };
  const half = (side, from, to) => {
    const rows = [];
    for (let i = 0; i <= STEPS; i++) {
      const y = lerp(from, to, i / STEPS);
      const { x, z } = surface(side, y);
      if (z !== null) rows.push([x, y, z]);
    }
    return rows;
  };
  const low = BELT + 0.02;
  const high = V_TOP.y - 0.3;
  const [left, right] = [half(1, low, high), half(-1, high, low)];
  const back = [];
  const start = left.at(-1);
  for (let i = 1; i < 24; i++) {
    const angle = lerp(0, Math.PI, i / 24);
    const s = Math.sin(angle);
    // Do lado do pescoço até a nuca.
    back.push([Math.cos(angle) * lerp(Math.abs(start[0]), 0.72, s ** 0.5), start[1] + 0.42 * s ** 0.8, lerp(start[2], -0.62, s ** 1.1)]);
  }
  for (const p of [...left, ...back, ...right]) path.push({ p });
  // Alisa o caminho, para a gola não copiar cada ondulação do tecido.
  for (let n = 0; n < 10; n++) for (let i = 1; i < path.length - 1; i++) path[i].p = mix(path[i].p, mix(path[i - 1].p, path[i + 1].p, 0.5), 0.5);
  return path.map(({ p }, i) => {
    const k = i / (path.length - 1);
    const neck = smooth(p[1], V_TOP.y - 0.5, V_TOP.y + 0.05);
    const out = unit([p[0] * 0.55, 0.25 * neck, lerp(1, p[2] + 0.1, neck)]);
    // O lado esquerdo passa por cima do direito.
    return { at: add(p, out, lift(k)), out };
  });
};
const seam = collar(() => 0);
/** Altura em que as duas abas se cruzam: dali para baixo não há decote. */
const CROSSING = V_TOP.y - V_TOP.x / V_SLOPE;
/** O ponto está do lado do pescoço, em relação à gola? */
const insideCollar = (p) => {
  const usable = seam.filter(({ at }) => at[1] > CROSSING - 0.05);
  let best = usable[0];
  for (const c of usable) if (len(sub(c.at, p)) < len(sub(best.at, p))) best = c;
  const n = seam.indexOf(best);
  const along = sub(seam[Math.min(seam.length - 1, n + 1)].at, seam[Math.max(0, n - 1)].at);
  const inside = dot(sub(p, best.at), cross(best.out, along)) > 0 && p[1] > CROSSING;
  return inside && (p[2] > -0.2 || p[1] > 6);
};
const jacketFaces = tights.filter((f) => {
  const [, y] = centre(f);
  const arm = f.reduce((s, i) => s + armPull(i), 0) / f.length;
  if (arm > 0.5) return f.every((i) => armT(i).t < SLEEVE_END);
  return y > BELT && !f.some((i) => insideCollar(jacketPoint(i)));
});
const jacket = compact(jacketFaces, {
  position: jacketPoint,
  body: bodyPoint,
  normal: (i) => tightNormals[i],
  influence: (i) => influence[i],
  free: () => 0,
  slack: (i) => {
    const a = smooth(armPull(i), 0.4, 0.9);
    const tied = smooth(jacketPoint(i)[1], BELT + 0.15, BELT + 1);
    const held = tied * smooth(Math.min(...seam.map(({ at }) => len(sub(at, jacketPoint(i))))), 0.2, 0.9);
    return lerp(lerp(0.25, 0.1, smooth(vertices[i][1], 5.2, 6)) * lerp(0.2, 1, held), table([[0, 0.12], [0.5, 0.22], [1, 0.3], [1.7, 0.5]], armT(i).t)[0], a);
  },
});

/** Endireita as bordas recortadas: a barra das mangas e da calça e o decote. */
const LEG_END = 1.88;
const straighten = (m, source, place) => {
  for (const i of loopsOf(m.quads).flat()) {
    const moved = place(source[i], m.position[i]);
    if (!moved) continue;
    m.body[i] = add(m.body[i], sub(moved, m.position[i]));
    m.position[i] = moved;
  }
};
const cuff = (p, from, to, t) => {
  const axis = sub(to, from);
  return add(p, axis, t - dot(sub(p, from), axis) / dot(axis, axis));
};

/** Espalha a influência dos ossos pelos pontos vizinhos: o tecido dobra no joelho e no cotovelo em curva, não em quina. */
const soften = (m, rounds) => {
  const near = m.position.map(() => new Set());
  for (const q of m.quads) q.forEach((a, k) => (near[a].add(q[(k + 1) % 4]), near[q[(k + 1) % 4]].add(a)));
  for (let n = 0; n < rounds; n++) m.influence = m.influence.map((own, i) => blend([[own, 0.4], ...[...near[i]].map((j) => [m.influence[j], 0.6 / near[i].size])]));
};

/** Contornos abertos de uma malha, cada um em ordem. */
const loopsOf = (quads) => {
  const next = new Map();
  const edges = new Set(quads.flatMap((f) => f.map((a, k) => `${a},${f[(k + 1) % f.length]}`)));
  for (const e of edges) {
    const [a, b] = e.split(",").map(Number);
    if (!edges.has(`${b},${a}`)) next.set(a, b);
  }
  const loops = [];
  while (next.size) {
    const loop = [];
    for (let i = next.keys().next().value; next.has(i); ) {
      loop.push(i);
      const j = next.get(i);
      next.delete(i);
      i = j;
    }
    loops.push(loop);
  }
  return loops;
};
const height = (loop, m) => loop.reduce((s, i) => s + m.position[i][1], 0) / loop.length;
soften(jacket, 5);
jacket.influence = jacket.influence.map((own, i) => {
  const free = smooth(jacket.position[i][1], BELT + 0.1, BELT + 1.2);
  return armPull(jacket.used[i]) > 0.3 ? own : blend([[own, free], [WAIST, 1 - free]]);
});
straighten(jacket, jacket.used, (i, p) => {
  const s = sideOf(i);
  if (armPull(i) > 0.5) return cuff(p, fitted[`foreA${s}`], fitted[`hand${s}`], SLEEVE_END - 1);
  if (p[1] < BELT + 0.6) return null;
  // O corte do decote fica como está: a gola o cobre.
  return null;
});
// O contorno de baixo do casaco fica na linha da faixa, e a saia sai dele.
const waist = loopsOf(jacket.quads).filter((l) => l.length > 20).sort((a, b) => height(a, jacket) - height(b, jacket))[0];
const push = (m, v) => {
  for (const k of ["position", "body", "normal", "influence", "slack", "free"]) m[k]?.push(v[k] ?? 0);
  return m.position.length - 1;
};
for (const i of waist) {
  const angle = Math.atan2(jacket.position[i][0] / 1.52, (jacket.position[i][2] - hips[2] - 0.08) / 1.1);
  jacket.position[i] = add(beltShape(angle), [0, BELT, 0]);
  jacket.body[i] = add(beltShape(angle, -0.06), [0, BELT, 0]);
  jacket.normal[i] = unit(beltShape(angle));
  jacket.slack[i] = 0;
  // A faixa prende o casaco na cintura: ali só a bacia e a coluna mandam.
  jacket.influence[i] = WAIST;
}
{
  const RINGS = 12;
  const pelvisOnly = new Map([[names.indexOf("pelvis"), 1]]);
  const angleOf = (i) => Math.atan2(jacket.position[i][0] / 1.52, (jacket.position[i][2] - hips[2] - 0.08) / 1.1);
  // As fendas ficam nos lados: ali a coluna de pontos é dupla.
  const slits = [1, -1].map((s) => waist.reduce((best, i) => (Math.abs(angleOf(i) - (s * Math.PI) / 2) < Math.abs(angleOf(best) - (s * Math.PI) / 2) ? i : best)));
  const column = (i) => {
    const angle = angleOf(i);
    const list = [i];
    for (let r = 1; r <= RINGS; r++) {
      const k = r / RINGS;
      const wave = 0.05 * k * Math.sin(angle * 6);
      const [wide, deep] = [0.66 * k ** 0.55 + wave, 0.42 * k ** 0.6 + wave];
      const position = add(beltShape(angle, wide, deep), [0, lerp(BELT, HEM, k), 0]);
      // A frente da saia acompanha a coxa que sobe; a de trás quase não.
      const leg = lerp(0.1, 0.6, smooth(Math.cos(angle), -0.3, 0.5)) * smooth(k, 0, 0.8) * smooth(Math.abs(position[0]), 0.05, 0.8);
      list.push(
        push(jacket, {
          position,
          body: add(beltShape(angle, wide - 0.12, deep - 0.12), [0, lerp(BELT, HEM, k), 0]),
          normal: unit(beltShape(angle)),
          influence: blend([[pelvisOnly, 1 - leg], [new Map([[names.indexOf(`thighA${position[0] > 0 ? "L" : "R"}`), 1]]), leg]]),
          slack: 0.3 + 2.2 * k,
          free: 1,
        }),
      );
    }
    return list;
  };
  const open = waist.map((i) => ({ in: column(i), out: null }));
  open.forEach((c, n) => (c.out = slits.includes(waist[n]) ? column(waist[n]) : c.in));
  for (let n = 0; n < waist.length; n++) {
    const [a, b] = [open[n].out, open[(n + 1) % waist.length].in];
    for (let r = 0; r < RINGS; r++) jacket.quads.push([b[r], a[r], a[r + 1], b[r + 1]]);
  }
}

const trousers = compact(
  tights.filter((f) => {
    const [, y] = centre(f);
    const arm = f.reduce((s, i) => s + armPull(i), 0) / f.length;
    return arm < 0.5 && y < BELT + 0.35 && f.every((i) => legPull(i) < 0.5 || legT(i).t < 1.88);
  }),
  {
    position: trouserPoint,
    body: bodyPoint,
    normal: (i) => tightNormals[i],
    influence: (i) => influence[i],
    free: () => 0,
    slack: (i) => (vertices[i][1] > hips[1] + 0.3 ? 0.03 : table([[0, 0.04], [0.35, 0.08], [0.6, 0.13], [1, 0.2], [1.4, 0.28], [1.9, 0.5]], legT(i).t)[0]),
  },
);
soften(trousers, 12);
straighten(trousers, trousers.used, (i, p) => (legPull(i) > 0.5 && legT(i).t > 1.6 ? cuff(p, fitted[`shinA${sideOf(i)}`], fitted[`foot${sideOf(i)}`], LEG_END - 1) : null));

/** As pontas da faixa: duas tiras soltas a partir do nó. */
const knot = add(beltShape(0, 0.32), [0, BELT, 0]);
const tails = { quads: [], position: [], body: [], normal: [], influence: [], slack: [], free: [] };
for (const side of [-1, 1]) {
  const PARTS = 14;
  for (let r = 0; r <= PARTS; r++) {
    const k = r / PARTS;
    for (const w of [-1, 0, 1]) {
      const at = add(knot, [side * (0.08 + 0.62 * k) + w * 0.19, -0.05 - 2.55 * k + side * w * 0.05, 0.02 + 0.32 * Math.sin(Math.min(1, k * 2.2) * 1.57) + (side > 0 ? 0.05 : 0)]);
      push(tails, { position: at, body: add(at, [0, 0, -0.05]), normal: [0, 0, 1], influence: new Map([[names.indexOf("pelvis"), 1]]), slack: r < 1 ? 0 : 0.3 + 2.6 * k, free: 1 });
    }
    if (r) for (const w of [0, 1]) {
      const a = tails.position.length - 6 + w;
      tails.quads.push([a, a + 3, a + 4, a + 1]);
    }
  }
}
meshes.push({ name: "jacket", cloth: true, ...jacket }, { name: "trousers", cloth: true, ...trousers }, { name: "tails", cloth: true, tint: 0x17151a, ...tails });

// ── Gola e faixa: presas à malha do casaco ───────────────────────────────
/** Prende um ponto ao casaco: herda os ossos dos pontos em volta e acompanha o balanço médio dos quatro mais próximos. */
const attach = (p, m) => {
  const near = m.position.map((q, i) => [len(sub(p, q)), i]).sort((a, b) => a[0] - b[0]).slice(0, 14);
  const weight = ([d]) => Math.exp(-((d / 0.3) ** 2)) + 1e-4;
  const total = near.reduce((sum, n) => sum + weight(n), 0);
  return { influence: blend(near.map((n) => [m.influence[n[1]], weight(n) / total])), follow: near.slice(0, 4).map(([, i]) => i) };
};
const trimMesh = (name, tint, position, quads, influence) => {
  const held = position.map((p) => ({ ...attach(p, jacket), ...(influence && { influence, follow: [0, 0, 0, 0].map(() => waist[0]) }) }));
  meshes.push({ name, tint, position, quads, normal: normalsOf(position, quads), influence: held.map((h) => h.influence), follow: held.map((h) => h.follow) });
};

/** Tira com espessura ao longo de um caminho; `out` é para onde ela se afasta do corpo. */
const band = (path, width, thick) => {
  const position = [];
  const quads = [];
  const profile = [[-0.5, 0], [-0.46, 1], [-0.2, 1.25], [0.2, 1.25], [0.46, 1], [0.5, 0]];
  path.forEach(({ at, out }, i) => {
    const along = unit(sub(path[Math.min(path.length - 1, i + 1)].at, path[Math.max(0, i - 1)].at));
    const across = unit(cross(along, out));
    for (const [w, h] of profile) position.push(add(add(at, across, w * width), out, h * thick));
    if (i) for (let k = 0; k < profile.length - 1; k++) {
      const a = position.length - 2 * profile.length + k;
      quads.push([a, a + 1, a + profile.length + 1, a + profile.length]);
    }
  });
  return { position, quads };
};
const lapel = band(collar((k) => lerp(0.12, 0.03, smooth(k, 0.78, 0.88))), 0.5, 0.05);
{
  // A gola assenta por cima do casaco: cada ponto que ficou enterrado sobe até a superfície, junto com os vizinhos.
  const ROW = 6;
  const cloth = [...new Set(whole.quads.flat())].map((i) => ({ at: whole.position[i], normal: tightNormals[i] }));
  let rise = lapel.position.map((p, i) => {
    const near = cloth.map((c) => ({ ...c, d: len(sub(p, c.at)) })).sort((a, b) => a.d - b.d).slice(0, 8);
    const weights = near.map(({ d }) => Math.exp(-((d / 0.25) ** 2)) + 1e-5);
    const total = weights.reduce((a, b) => a + b, 0);
    const up = unit(near.reduce((sum, { normal }, k) => add(sum, normal, weights[k] / total), [0, 0, 0]));
    const above = near.reduce((sum, { at }, k) => sum + (dot(sub(p, at), up) * weights[k]) / total, 0);
    const edge = i % ROW === 0 || i % ROW === ROW - 1;
    return { up, by: Math.max(0, (edge ? 0.02 : 0.09) - above) };
  });
  const by = (i) => rise[i]?.by ?? 0;
  for (let n = 0; n < 6; n++) rise = rise.map((r, i) => ({ up: r.up, by: Math.max(r.by, 0.9 * (by(i - ROW) + by(i + ROW)) / 2) }));
  lapel.position = lapel.position.map((p, i) => add(p, rise[i].up, rise[i].by));
}
trimMesh("collar", 0xe9e4d8, lapel.position, lapel.quads);
{
  const ring = (wide, y) => Array.from({ length: 73 }, (_, i) => {
    const angle = (i / 72) * 2 * Math.PI;
    return { at: add(beltShape(angle, wide), [0, BELT + y, 0]), out: unit(beltShape(angle)) };
  });
  const [under, over] = [band(ring(0.13, 0.03), 0.44, 0.06), band(ring(0.19, -0.03), 0.42, 0.06)];
  const n = under.position.length;
  trimMesh("belt", 0x17151a, [...under.position, ...over.position], [...under.quads, ...over.quads.map((q) => q.map((i) => i + n))], WAIST);
}

// ── Olhos, sobrancelhas, cílios e cabelo: presos à cabeça ────────────────
const HEAD = { joints: [names.indexOf("head"), 0, 0, 0], weights: [1, 0, 0, 0] };
const fixed = (name, tint, position, quads, colour, normal) =>
  meshes.push({ name, tint, position, quads, normal: normal ?? normalsOf(position, quads), ...(colour && { colour }), skin: position.map(() => HEAD) });
const face = { quads: faces.body.filter((f) => vertices[f[0]][1] > 7 && vertices[f[0]][2] > 0.5), position: vertices };
for (const [s, side] of [["l", 1], ["r", -1]]) {
  const ids = [...new Set(faces[`helper-${s}-eye`].flat())];
  const c = ids.reduce((sum, i) => add(sum, vertices[i], 1 / ids.length), [0, 0, 0]);
  const radius = Math.max(...ids.map((i) => len(sub(vertices[i], c)))) * 0.985;
  const RINGS = [0, 0.1, 0.17, 0.175, 0.3, 0.4, 0.43, 0.5, 0.75, 1, 1.3, 1.7];
  const [position, colour, quads, normal] = [[], [], [], []];
  RINGS.forEach((a, r) => {
    for (let k = 0; k < 24; k++) {
      const t = (k / 24) * 2 * Math.PI;
      const n = [Math.sin(a) * Math.cos(t), Math.sin(a) * Math.sin(t), Math.cos(a)];
      normal.push(n);
      position.push(add(c, n, radius));
      colour.push(a < 0.172 ? [0.015, 0.012, 0.01] : a < 0.41 ? mix([0.2, 0.1, 0.05], [0.09, 0.045, 0.025], a / 0.41) : a < 0.45 ? [0.12, 0.08, 0.07] : [0.82, 0.78, 0.74]);
      if (r) quads.push([(r - 1) * 24 + k, r * 24 + k, r * 24 + ((k + 1) % 24), (r - 1) * 24 + ((k + 1) % 24)]);
    }
  });
  fixed(`eye${s}`, null, position, quads, colour, normal);
  // Sobrancelha: uma tira fina que acompanha a testa.
  const brow = [];
  const strip = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const x = side * lerp(0.13, 0.56, k);
    const y = c[1] + 0.225 + 0.075 * Math.sin(k * 2.2) - 0.05 * k * k;
    const half = 0.042 * (k < 0.15 ? 0.6 + k * 2.7 : 1 - 0.75 * ((k - 0.15) / 0.85) ** 1.6);
    for (const w of [1, 0, -1]) {
      const z = castRay(face, [x, y + w * half, -5], [0, 0, 1]);
      brow.push([x, y + w * half, (z ?? 6.3) - 5 + (w ? 0.003 : 0.02)]);
    }
    if (i) for (const w of [0, 1]) strip.push([i * 3 - 3 + w, i * 3 - 3 + w + 1, i * 3 + w + 1, i * 3 + w].map((n, _, q) => (side > 0 ? n : q.at(-1 - q.indexOf(n)))));
  }
  fixed(`brow${s}`, 0x2a1d17, brow, strip);
  const lash = compact(faces[`helper-${s}-eyelashes-2`], { position: (i) => vertices[i] });
  fixed(`lash${s}`, 0x1b1311, lash.position, lash.quads);
}
{
  const middle = [0, 8.05, 0.4];
  const hairline = (p) => {
    const around = Math.abs(Math.atan2(p[0], p[2] - middle[2]));
    return table([[0, 8.5], [0.5, 8.46], [0.85, 8.3], [1.12, 7.98], [1.35, 8.02], [1.55, 8.18], [1.85, 8.1], [2.15, 7.65], [2.6, 7.3], [3.15, 7.22]], around)[0];
  };
  const lift = (i) => {
    const p = vertices[i];
    const over = p[1] - hairline(p);
    const top = smooth(p[1], 8.1, 8.7);
    return lerp(-0.05, 0.05 + 0.13 * top, smooth(over, -0.05, 0.16)) + 0.012 * Math.sin(p[0] * 31 + p[2] * 7) * top;
  };
  const scalp = faces.body.filter((f) => f.some((i) => vertices[i][1] > 7 && lift(i) > -0.03) && most(f, (n) => n === "head") && !f.some((i) => len(sub(vertices[i], middle)) < 0.55));
  const cap = compact(scalp, { position: (i) => add(vertices[i], bodyNormals[i], lift(i)) });
  fixed("hair", 0x1d1613, cap.position, cap.quads);
}

// ── Arquivo GLB ──────────────────────────────────────────────────────────
/** Em metros e com a origem no meio do quadril. */
const metres = (p) => sub(p, hips).map((v) => v / 10);
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gltf = {
  asset: { version: "2.0", generator: "karatepedia/scripts/build-karateca.mjs", copyright: "Corpo: MakeHuman, CC0. Kimono, cabelo e olhos: Karatepedia." },
  extensionsUsed: ["KHR_mesh_quantization"],
  extensionsRequired: ["KHR_mesh_quantization"],
  scene: 0,
  scenes: [{
    nodes: meshes.map((_, i) => i),
    // Onde começa cada osso e onde terminam os dedos, na posição de repouso.
    extras: {
      bones: names,
      heads: names.map((n) => metres(fitted[n]).map((v) => +v.toFixed(5))),
      tips: Object.fromEntries(Object.entries(ends).map(([n, p]) => [n, metres(p).map((v) => +v.toFixed(5))])),
      knot: metres(knot).map((v) => +v.toFixed(5)),
    },
  }],
  nodes: meshes.map((m, mesh) => ({ name: m.name, mesh })),
  meshes: [],
  materials: [],
  accessors: [],
  bufferViews: [],
  buffers: [],
};
const chunks = [];
let size = 0;
const TYPES = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5126: [Float32Array, 1] };
const accessor = (rows, type, componentType, normalized, target = 34962) => {
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type];
  const [Kind, full] = TYPES[componentType];
  // Cada ponto começa num múltiplo de 4 bytes, como o formato pede.
  const stride = target === 34963 ? width : Math.ceil((width * Kind.BYTES_PER_ELEMENT) / 4) * (4 / Kind.BYTES_PER_ELEMENT);
  const data = new Kind(rows.length * stride);
  rows.forEach((row, i) => [row].flat().forEach((v, k) => (data[i * stride + k] = normalized ? Math.round(v * full) : v)));
  const bytes = Buffer.from(data.buffer);
  const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)]);
  gltf.bufferViews.push({ buffer: 0, byteOffset: size, byteLength: bytes.length, target, ...(target === 34962 && { byteStride: stride * Kind.BYTES_PER_ELEMENT }) });
  chunks.push(padded);
  size += padded.length;
  const range = type === "VEC3" && componentType === 5122 && { min: [0, 1, 2].map((k) => Math.min(...rows.map((r) => Math.round(r[k] * full)))), max: [0, 1, 2].map((k) => Math.max(...rows.map((r) => Math.round(r[k] * full)))) };
  gltf.accessors.push({ bufferView: gltf.bufferViews.length - 1, componentType, count: rows.length, type, ...(normalized && { normalized }), ...range });
  return gltf.accessors.length - 1;
};
/** Pesos em bytes que ainda somam 255. */
const bytes = (weights) => {
  const out = weights.map((w) => Math.round(w * 255));
  out[0] += 255 - out.reduce((a, b) => a + b, 0);
  return out;
};
for (const m of meshes) {
  const skin = m.skin ?? m.influence?.map(four);
  const attributes = { POSITION: accessor(m.position.map(metres), "VEC3", 5122, true) };
  if (m.normal) attributes.NORMAL = accessor(m.normal.map(unit), "VEC3", 5120, true);
  if (m.colour) attributes.COLOR_0 = accessor(m.colour.map((c) => [...c.map((v) => clamp(linear(clamp(v)))), 1]), "VEC4", 5121, true);
  if (skin) {
    attributes.JOINTS_0 = accessor(skin.map((s) => s.joints), "VEC4", 5121, false);
    attributes.WEIGHTS_0 = accessor(skin.map((s) => bytes(s.weights).map((w) => w / 255)), "VEC4", 5121, true);
  }
  if (m.cloth) {
    attributes._BODY = accessor(m.body.map(metres), "VEC3", 5122, true);
    attributes._LOOSE = accessor(m.slack.map((v, i) => [v / 10, m.free[i]]), "VEC2", 5126, false);
  }
  if (m.glow) attributes._GLOW = accessor(m.glow, "SCALAR", 5121, true);
  if (m.follow) attributes._FOLLOW = accessor(m.follow, "VEC4", 5123, false);
  // Cada face de quatro lados vira dois triângulos seguidos: o tecido conta com essa ordem.
  const indices = accessor(m.quads.flatMap((q) => (q.length < 4 ? q : [q[0], q[1], q[2], q[0], q[2], q[3]])), "SCALAR", 5123, false, 34963);
  const tint = m.colour ? [1, 1, 1] : m.tint ? HEX(m.tint).map(linear) : HEX(0xf3efe6).map(linear);
  gltf.materials.push({ name: m.name, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [...tint, 1], metallicFactor: 0, roughnessFactor: 0.9 } });
  gltf.meshes.push({ name: m.name, primitives: [{ attributes, indices, material: gltf.materials.length - 1 }] });
}
gltf.buffers.push({ byteLength: size });
const json = Buffer.from(JSON.stringify(gltf));
const head = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const chunk = (type, data) => {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(data.length, 0);
  h.writeUInt32LE(type, 4);
  return Buffer.concat([h, data]);
};
const body = Buffer.concat([chunk(0x4e4f534a, head), chunk(0x004e4942, Buffer.concat(chunks))]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + body.length, 8);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, Buffer.concat([header, body]));
console.log(meshes.map((m) => `${m.name}: ${m.position.length} pontos, ${m.quads.length} faces`).join("\n"));
console.log(`${OUT}: ${Math.round((12 + body.length) / 1024)} KB`);
