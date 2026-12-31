/**
 * As poses do boneco: onde ficam os pés em cada base e as mãos em cada técnica.
 * Medidas em metros, no referencial do tronco: (à frente, para o lado da técnica, acima do quadril).
 */
export type Local = readonly [forward: number, lead: number, up: number];

const DEG = Math.PI / 180;

// ── Bases ────────────────────────────────────────────────────────────────

/** Um pé em relação ao quadril. `out` é a distância da linha central para o lado do próprio pé. */
export interface FootSpot {
  readonly forward: number;
  readonly out: number;
  /** Quanto a ponta abre para fora, em graus. */
  readonly toe: number;
  /** Altura do tornozelo; 0,07 é o pé inteiro no chão. */
  readonly height?: number;
  /** Inclinação da ponta do pé, em graus: positiva para cima. */
  readonly pitch?: number;
  /** Para onde o joelho aponta: graus para fora e quanto sobe. Sem isso, acompanha a ponta do pé. */
  readonly knee?: readonly [out: number, up: number];
}

export interface Stance {
  /** Altura do quadril. */
  readonly hip: number;
  /** O pé indicado na coreografia (da frente, que cruza ou que chuta) e o outro. */
  readonly lead: FootSpot;
  readonly rear: FootSpot;
  /** Numa perna só: por onde o pé passa ao subir, com o instante de cada ponto (0 a 1). */
  readonly path?: readonly (readonly [at: number, spot: FootSpot])[];
  /** O instante em que o pé chega ao fim; no chute, é o impacto. */
  readonly arrive?: number;
  /** Para onde o joelho recolhe antes de o pé descer. */
  readonly recoil?: FootSpot;
  /** Inclinação do tronco para a frente, em graus. */
  readonly lean?: number;
  /** Inclinação para o lado contrário ao da perna que chuta, em graus. */
  readonly tilt?: number;
  /** Quanto o quadril avança e gira junto com o chute, em metros e graus. */
  readonly push?: number;
  readonly pelvis?: number;
}

const support = (toe: number): FootSpot => ({ forward: -0.02, out: 0.04, toe });
const same = (hip: number, foot: FootSpot): Stance => ({ hip, lead: foot, rear: foot });
/** Joelho alto à frente, com o calcanhar junto da coxa. */
export const KNEE_UP: FootSpot = { forward: 0.17, out: 0.07, toe: 0, height: 0.6, pitch: -35, knee: [0, 1] };
/** Pé junto ao joelho de apoio, com o joelho apontado para o lado do chute. */
/** Joelho aberto para o lado, com o pé atrás: a preparação do mawashi-geri no chão, sem a coxa cruzar o tronco dobrado. */
const floorUp: FootSpot = { forward: -0.16, out: 0.42, toe: 20, height: 0.4, pitch: -20, knee: [80, 0.35] };
const sideUp: FootSpot = { forward: 0.13, out: 0.06, toe: 5, height: 0.6, pitch: 0, knee: [55, 1] };

export const STANCES = {
  /** Zenkutsu-dachi. */
  zen: { hip: 0.725, lead: { forward: 0.36, out: 0.14, toe: 0 }, rear: { forward: -0.56, out: 0.14, toe: 35 } },
  /** Kōkutsu-dachi. */
  kok: { hip: 0.705, lead: { forward: 0.56, out: 0, toe: 0 }, rear: { forward: -0.29, out: 0, toe: 90 } },
  kiba: same(0.675, { forward: 0, out: 0.47, toe: 0, knee: [38, 0] }),
  /** Shiko-dachi: como a kiba-dachi, com as pontas dos pés abertas. */
  shiko: same(0.665, { forward: 0, out: 0.44, toe: 45, knee: [45, 0] }),
  hachi: same(0.93, { forward: 0, out: 0.17, toe: 25 }),
  /** Hiza-kutsu a partir do hachiji-dachi: os pés não saem do lugar, e o peso vai para o joelho do outro lado. */
  kutsu: { hip: 0.85, lead: { forward: 0, out: 0.27, toe: -5 }, rear: { forward: 0, out: 0.07, toe: 25 } },
  /** Hiza-kutsu com os pés bem afastados, no sukui-uke da Bassai Dai. */
  kutsuW: { hip: 0.72, lead: { forward: -0.05, out: 0.68, toe: 5 }, rear: { forward: 0.05, out: 0.12, toe: 25 } },
  heis: same(0.93, { forward: 0, out: 0.05, toe: 0 }),
  /** Kōsa-dachi com o outro pé cruzado por trás, na ponta. */
  kosa: { hip: 0.75, lead: { forward: 0.06, out: 0.03, toe: 8 }, rear: { forward: -0.2, out: -0.08, toe: 0, height: 0.15, pitch: -28 } },
  /** Passo cruzado das Tekki: o pé indicado passa à frente do outro. */
  cross: { hip: 0.79, lead: { forward: 0.17, out: -0.15, toe: 0 }, rear: { forward: -0.08, out: 0.04, toe: 5 } },
  reno: { hip: 0.91, lead: { forward: 0.2, out: 0.02, toe: 0 }, rear: { forward: -0.14, out: 0.02, toe: 50 } },
  /** Pé recolhido junto ao joelho de apoio (kata-ashi-dachi). */
  crane: {
    hip: 0.86,
    lead: { forward: 0.13, out: 0, toe: 15, height: 0.55, pitch: -10, knee: [50, 0.9] },
    rear: support(10),
    path: [],
    arrive: 0.8,
  },
  mae: {
    hip: 0.87,
    lead: { forward: 0.93, out: 0.03, toe: 0, height: 1.02, pitch: 62, knee: [0, 4] },
    rear: support(18),
    path: [[0.42, KNEE_UP]],
    arrive: 0.62,
    recoil: KNEE_UP,
    lean: -13,
    push: 0.07,
    pelvis: 22,
  },
  maeJ: {
    hip: 0.88,
    lead: { forward: 0.76, out: 0.03, toe: 0, height: 1.38, pitch: 72, knee: [0, 4] },
    rear: support(22),
    path: [[0.42, { ...KNEE_UP, height: 0.68 }]],
    arrive: 0.62,
    recoil: KNEE_UP,
    lean: -17,
    push: 0.07,
    pelvis: 22,
  },
  keage: {
    hip: 0.87,
    lead: { forward: 0.08, out: 0.8, toe: 0, height: 1.22, pitch: 0, knee: [55, 1] },
    rear: support(5),
    path: [[0.42, sideUp]],
    arrive: 0.62,
    recoil: sideUp,
    tilt: 18,
  },
  kekomi: {
    hip: 0.84,
    lead: { forward: 0.06, out: 0.76, toe: 0, height: 0.42, pitch: 0, knee: [30, 1] },
    rear: support(5),
    path: [[0.44, { ...sideUp, height: 0.66 }]],
    arrive: 0.64,
    recoil: sideUp,
    tilt: 16,
  },
  /** O pé vem por fora, em arco, até a palma da mão. */
  mika: {
    hip: 0.87,
    lead: { forward: 0.73, out: -0.1, toe: -10, height: 1.2, pitch: 80, knee: [15, 4] },
    rear: support(25),
    path: [
      [0.3, { forward: 0, out: 0.36, toe: 25, height: 0.4, pitch: -10, knee: [50, 0.8] }],
      [0.48, { forward: 0.4, out: 0.52, toe: 10, height: 0.92, pitch: 50, knee: [30, 1] }],
    ],
    arrive: 0.66,
    recoil: { ...KNEE_UP, out: 0.03 },
    lean: -10,
    pelvis: 40,
  },
  hiza: {
    hip: 0.89,
    lead: { forward: 0.17, out: 0.06, toe: 0, height: 0.74, pitch: -50, knee: [0, 1] },
    rear: support(10),
    path: [[0.3, { forward: -0.12, out: 0.09, toe: 0, height: 0.36, pitch: -40, knee: [0, 0.6] }]],
    arrive: 0.62,
    recoil: KNEE_UP,
    lean: 6,
    push: 0.04,
    pelvis: 15,
  },
  /** Descida ao chão da Kankū Dai (ude-tate-fuse). */
  fuse: { hip: 0.4, lead: { forward: 0.3, out: 0.16, toe: 10 }, rear: { forward: -0.79, out: 0.1, toe: 0, height: 0.12, pitch: -25 }, lean: 74 },
  /** Hangetsu-dachi: curta, com as pontas dos pés para dentro. */
  han: { hip: 0.78, lead: { forward: 0.27, out: 0.17, toe: -15 }, rear: { forward: -0.3, out: 0.17, toe: 5 } },
  /** Neko-ashi-dachi: o pé indicado só apoia a ponta. */
  neko: { hip: 0.75, lead: { forward: 0.24, out: 0.02, toe: 0, height: 0.14, pitch: -30 }, rear: { forward: -0.12, out: 0.04, toe: 40 } },
  /** Com o joelho de trás no chão. */
  knee: { hip: 0.52, lead: { forward: 0.34, out: 0.12, toe: 0 }, rear: { forward: -0.4, out: 0.1, toe: 0, height: 0.2, pitch: -60, knee: [0, -1] } },
  /** O peso vai para a perna do outro lado, e a indicada fica esticada. */
  gyaku: { hip: 0.7, lead: { forward: -0.05, out: 0.7, toe: 10 }, rear: { forward: 0.05, out: 0.16, toe: 35 }, tilt: -14 },
  /** Pé preso atrás do joelho de apoio (tsuru-ashi-dachi). */
  craneB: {
    hip: 0.83,
    lead: { forward: -0.13, out: -0.03, toe: 10, height: 0.42, pitch: -35, knee: [40, 0.3] },
    rear: support(10),
    path: [],
    arrive: 0.8,
  },
  /** Fudō-dachi (sōchin-dachi): os dois joelhos dobrados e abertos. */
  fud: { hip: 0.72, lead: { forward: 0.36, out: 0.18, toe: 5, knee: [18, 0] }, rear: { forward: -0.38, out: 0.18, toe: 35, knee: [45, 0] } },
  /** Sanchin-dachi. */
  san: { hip: 0.82, lead: { forward: 0.15, out: 0.15, toe: -15 }, rear: { forward: -0.15, out: 0.15, toe: 0 } },
  /** Yoko-geri kekomi à altura do tronco. */
  kekomiC: {
    hip: 0.85,
    lead: { forward: 0.06, out: 0.84, toe: 0, height: 0.96, pitch: 0, knee: [30, 1] },
    rear: support(5),
    path: [[0.44, { ...sideUp, height: 0.66 }]],
    arrive: 0.64,
    recoil: sideUp,
    tilt: 20,
  },
  /** Zenkutsu-dachi curta, dos passos macios da Wankan. */
  half: { hip: 0.84, lead: { forward: 0.24, out: 0.12, toe: 0 }, rear: { forward: -0.28, out: 0.12, toe: 25 } },
  /** Musubi-dachi: os calcanhares juntos e as pontas abertas. */
  musu: same(0.93, { forward: 0, out: 0.06, toe: 35 }),
  /** Mawashi-geri: o joelho sobe pelo lado, o pé de apoio gira e a perna chega em arco. */
  mawa: {
    hip: 0.91,
    lead: { forward: 0.76, out: -0.02, toe: -45, height: 1.12, pitch: 8, knee: [60, 1] },
    rear: support(75),
    path: [
      [0.34, { forward: -0.22, out: 0.36, toe: 10, height: 0.72, pitch: -25, knee: [80, 0.9] }],
      [0.48, { forward: 0.22, out: 0.6, toe: -20, height: 0.96, pitch: -5, knee: [55, 1] }],
    ],
    arrive: 0.66,
    recoil: { forward: 0.12, out: 0.3, toe: 0, height: 0.7, pitch: -20, knee: [50, 1] },
    tilt: 20,
    push: 0.05,
    pelvis: 50,
  },
  /** Ushiro-geri: o calcanhar sai reto para trás, com o tronco à frente. */
  ushi: {
    hip: 0.86,
    lead: { forward: -0.87, out: 0.06, toe: 0, height: 0.94, pitch: -72, knee: [0, -1] },
    rear: support(10),
    path: [[0.42, { forward: 0.12, out: 0.07, toe: 0, height: 0.52, pitch: -5, knee: [0, 1] }]],
    arrive: 0.64,
    recoil: { forward: 0.08, out: 0.07, toe: 0, height: 0.5, pitch: -5, knee: [0, 1] },
    lean: 42,
  },
  /** Hachiji-dachi com o tronco inclinado à frente. */
  bow: { hip: 0.9, lead: { forward: 0, out: 0.17, toe: 25 }, rear: { forward: 0, out: 0.17, toe: 25 }, lean: 55 },
  /** Mawashi-geri do chão, na Unsu: o corpo cai para o lado do apoio. */
  yuka: {
    hip: 0.22,
    lead: { forward: 0.14, out: 0.46, toe: 0, height: 1.0, pitch: 40, knee: [0, 1] },
    rear: { forward: -0.06, out: -0.3, toe: -70, height: 0.09, pitch: 0, knee: [0, 0.05] },
    path: [[0.42, floorUp]],
    arrive: 0.66,
    recoil: floorUp,
    tilt: 64,
  },
  /** Agachado, com as mãos no chão: a descida e a passagem de um chute a outro na Unsu. */
  crouch: { hip: 0.42, lead: { forward: -0.1, out: 0.13, toe: 10, height: 0.2, pitch: -50, knee: [18, 0.2] }, rear: { forward: -0.1, out: 0.13, toe: 10, height: 0.2, pitch: -50, knee: [18, 0.2] }, lean: 66 },
  /** Neko-ashi-dachi depois do ashi-gake: os dedos varrem o chão à frente, em arco, e voltam. */
  /** Mahanmi-no-neko-ashi-dachi do Wadō: longa e de lado, com o pé da frente inteiro no chão. */
  mah: { hip: 0.75, lead: { forward: 0.46, out: 0.02, toe: 0 }, rear: { forward: -0.32, out: 0.04, toe: 80 } },
  nekoG: {
    hip: 0.75,
    lead: { forward: 0.24, out: 0.02, toe: 0, height: 0.14, pitch: -30 },
    rear: { forward: -0.12, out: 0.04, toe: 40 },
    path: [
      [0.3, { forward: 0.34, out: -0.12, toe: -10, height: 0.12, pitch: -16 }],
      [0.48, { forward: 0.56, out: 0.04, toe: 5, height: 0.12, pitch: -14 }],
      [0.66, { forward: 0.46, out: 0.24, toe: 20, height: 0.12, pitch: -14 }],
    ],
    arrive: 0.86,
  },
} as const satisfies Record<string, Stance>;

export type StanceName = keyof typeof STANCES;

// ── Braços ───────────────────────────────────────────────────────────────

export interface ArmSpot {
  readonly wrist: Local;
  /** Para que lado o cotovelo dobra. */
  readonly elbow: Local;
  /** Para onde a palma da mão aponta. */
  readonly palm: Local;
  readonly open?: boolean;
  /** Para onde os dedos apontam, quando o punho dobra. Sem isso, a mão segue o antebraço. */
  readonly fingers?: Local;
}

export interface Technique {
  /** Quanto o tronco abre (hanmi), em graus: o ombro do lado da técnica vai à frente. */
  readonly hanmi: number;
  /** Braço do lado da técnica e o outro, na posição final. */
  readonly end: { readonly lead: ArmSpot; readonly other: ArmSpot };
  /** A preparação, no meio do movimento; o braço sem preparação fica onde estava até a técnica sair. */
  readonly prepare: { readonly lead?: ArmSpot; readonly other?: ArmSpot; /** Por onde a mão da técnica passa antes de armar. */ readonly via?: ArmSpot };
  /** Verbetes de técnica que esta pose representa. */
  readonly shows: readonly string[];
}

const fist = (wrist: Local, elbow: Local, palm: Local): ArmSpot => ({ wrist, elbow, palm });
const hand = (wrist: Local, elbow: Local, palm: Local, fingers?: Local): ArmSpot => ({ wrist, elbow, palm, open: true, ...(fingers && { fingers }) });
const across = ({ wrist, elbow, palm, open, fingers }: ArmSpot): ArmSpot => ({
  wrist: [wrist[0], -wrist[1], wrist[2]],
  elbow: [elbow[0], -elbow[1], elbow[2]],
  palm: [palm[0], -palm[1], palm[2]],
  open,
  ...(fingers && { fingers: [fingers[0], -fingers[1], fingers[2]] as const }),
});
/** As duas mãos na mesma posição, espelhadas. */
const both = (lead: ArmSpot) => ({ lead, other: across(lead) });

/** A mesma posição, virada junto com o tronco. */
const turned = (hanmi: number, { wrist, elbow, palm, fingers, ...rest }: ArmSpot): ArmSpot => {
  const a = hanmi * DEG;
  const turn = ([f, s, up]: Local): Local => [f * Math.cos(a) + s * Math.sin(a), s * Math.cos(a) - f * Math.sin(a), up];
  return { ...rest, wrist: turn(wrist), elbow: turn(elbow), palm: turn(palm), ...(fingers && { fingers: turn(fingers) }) };
};
const facing = (hanmi: number, { end, prepare, shows }: Technique): Technique => ({
  hanmi,
  end: { lead: turned(hanmi, end.lead), other: turned(hanmi, end.other) },
  prepare: { ...(prepare.via && { via: turned(hanmi, prepare.via) }), ...(prepare.lead && { lead: turned(hanmi, prepare.lead) }), ...(prepare.other && { other: turned(hanmi, prepare.other) }) },
  shows,
});

/** Punho recolhido ao quadril do lado `side` (+1 é o lado da técnica), acompanhando a abertura do tronco. */
function hikite(side: 1 | -1, hanmi: number): ArmSpot {
  return turned(hanmi, { wrist: [0.05, side * 0.2, 0.17], elbow: [-1, side * 0.1, 0], palm: [0, 0, 1] });
}

/** Técnica com a outra mão recolhida ao quadril. */
const single = (shows: readonly string[], hanmi: number, lead: ArmSpot, prepare: Technique["prepare"] = {}): Technique => ({
  hanmi,
  end: { lead, other: hikite(-1, hanmi) },
  prepare,
  shows,
});

/** Mão em keitō à altura do ombro, com o punho dobrado e os dedos à frente. */
const KEITO = hand([0.33, 0.17, 0.5], [0, 0.3, -1], [-0.4, 0, -1], [1, 0, -0.5]);
const DOWN: Local = [0, 0, -1];
const SELF: Local = [-1, 0, 0];
const AWAY: Local = [1, 0, 0];
const reach = fist([0.4, 0, 0.32], [0, -1, -0.5], DOWN);
/** Antebraço na horizontal, à frente do peito. */
const shelf = fist([0.24, 0.12, 0.38], [0.3, -1, 0], DOWN);
/** Antebraço na horizontal, sob o cotovelo do outro braço. */
const prop = fist([0.26, 0.14, 0.24], [0.2, -1, -0.1], DOWN);

const uchi = fist([0.53, 0.2, 0.43], [0.1, 0.3, -1], SELF);
const uchiPrepare = { lead: fist([0.12, -0.22, 0.16], [0.4, 1, 0], DOWN), other: reach };
const palmTarget = (wrist: Local): ArmSpot => hand(wrist, [0, -1, -0.5], [-0.8, 0.6, 0]);

// Usadas de frente e, na Seiyunchin, com o tronco virado para o shōmen e o quadril na diagonal (sufixo N).
const YAMAF: Technique = { hanmi: 0, end: both(hand([0.27, 0.07, 0.42], [-0.1, 1, -0.5], SELF, [0.05, -0.35, 1])), prepare: both(hand([0.3, 0.2, 0.2], [-0.2, 1, 0], [0, 0, 1])), shows: ["yama-uke"] };
const BACKS: Technique = { hanmi: 0, end: both(hand([0.3, 0.035, 0.56], [0, 0.8, -1], [0, 1, 0], [0.1, 0, 1])), prepare: both(hand([0.3, 0.04, 0.2], [-0.2, 1, 0], [0, 1, 0], [0.2, 0, 1])), shows: ["nukite"] };
const SCOOP: Technique = {
  hanmi: 0,
  end: { lead: hand([0.44, 0.16, 0.44], [0, 0.6, -1], [0, 0, 1]), other: { ...hikite(-1, 0), open: true } },
  prepare: { lead: hand([0.32, -0.12, 0.16], [0.2, 1, 0], [0, 0, 1]) },
  shows: ["sukui-uke"],
};
const HOOK: Technique = { hanmi: 0, end: { lead: hand([0.42, 0.2, 0.44], [0, 0.6, -1], [1, 0.2, -0.3], [0.5, 0.3, 1]), other: { ...hikite(-1, 0), open: true } }, prepare: {}, shows: ["kake-uke"] };
const NUKU: Technique = {
  hanmi: 0,
  end: { lead: hand([0.42, 0, 0.28], [-0.1, 0.7, -0.8], [0, 0, 1]), other: hand([0.2, -0.17, 0.36], [-0.5, -1, -0.4], [0.8, 0, -0.6], [0.7, 0.3, 0.7]) },
  prepare: { lead: { ...hikite(1, 0), open: true } },
  shows: ["nukite"],
};

export const ARMS = {
  yoi: { hanmi: 0, end: both(fist([0.2, 0.13, -0.03], [-0.3, 1, 0], SELF)), prepare: {}, shows: [] },

  // Socos
  /** Os dois punhos no quadril, para mostrar só a base. */
  waist: { hanmi: 0, end: both(hikite(1, 0)), prepare: {}, shows: [] },
  /** Guarda de kumite. */
  guard: {
    hanmi: 40,
    end: { lead: fist([0.46, 0.06, 0.44], [0, 0.6, -1], [0, -1, -0.3]), other: fist([0.22, -0.04, 0.26], [-0.3, -1, -0.5], [0, 1, 0.3]) },
    prepare: {},
    shows: [],
  },
  kiz: single(["kizami-zuki"], 50, fist([0.64, 0.02, 0.55], [0, 0.6, -1], DOWN)),
  side: single(["yoko-zuki"], 0, fist([0.08, 0.68, 0.44], [0.2, 0, -1], DOWN), { lead: hikite(1, 0) }),
  /** Soco em gancho, de baixo para cima, até o queixo. */
  upper: single(["tsukiage"], 0, fist([0.32, 0.02, 0.62], [0, 0.3, -1], SELF), { lead: hikite(1, 0) }),
  /** Soco curto, com a palma para cima e o cotovelo junto do corpo. */
  ura: single(["ura-zuki"], 0, fist([0.36, 0.06, 0.36], [-0.2, 0.4, -1], [0, 0, 1]), { lead: hikite(1, 0) }),
  /** A palma vem do alto, por fora, e desvia o soco junto ao rosto. */
  nagP: single(["nagashi-uke"], 20, hand([0.26, -0.08, 0.6], [0, 0.5, -1], [0, -1, 0]), { lead: hand([0.2, 0.26, 0.62], [-0.2, 1, -0.6], [0, -1, 0]) }),
  zuki: single(["oi-zuki", "gyaku-zuki", "choku-zuki"], 0, fist([0.49, 0, 0.4], [0, 0.6, -1], DOWN), { lead: hikite(1, 0) }),
  jab: single(["yoko-zuki"], 45, fist([0.62, 0.1, 0.42], [0, 0.6, -1], DOWN), { lead: hikite(1, 0) }),
  kagi: single(["kagi-zuki"], 0, fist([0.27, -0.14, 0.3], [0.2, 1, -0.1], DOWN), { lead: hikite(1, 0) }),
  down: single(["choku-zuki"], 20, fist([0.32, 0.02, 0.06], [0, 1, -0.4], DOWN), { lead: hikite(1, 0) }),
  /** Soco por cima do ombro oposto, com o outro cotovelo para trás. */
  over: single(["tsukiage"], 0, fist([0.17, -0.13, 0.58], [1, 0.4, -0.2], SELF), { lead: hikite(1, 0) }),
  /** Soco ascendente para trás, com o corpo e o olhar já virados para o salto. */
  rising: {
    hanmi: -50,
    end: { lead: fist([-0.2, 0.17, 0.98], [0.3, 0.7, -0.2], SELF), other: fist([0.12, 0.08, 0.5], [0.2, -1, -0.3], SELF) },
    prepare: { lead: fist([0.2, 0.2, 0.15], [-0.5, 1, 0], [0, 0, 1]) },
    shows: ["tsukiage"],
  },
  /** Soco duplo das Tekki: um para o lado, o outro em gancho. */
  double: {
    hanmi: 0,
    end: { lead: fist([0.12, 0.68, 0.42], [0, 0, -1], DOWN), other: fist([0.27, 0.12, 0.42], [0.3, -1, 0], DOWN) },
    prepare: {},
    shows: ["yoko-zuki"],
  },
  yama: {
    hanmi: 0,
    end: { lead: fist([0.46, 0.05, 0.7], [0, 0.7, -0.6], DOWN), other: fist([0.44, -0.06, 0.2], [0, -0.7, -1], [0, 0, 1]) },
    prepare: {},
    shows: ["yama-zuki"],
  },
  nukite: {
    hanmi: 0,
    end: { lead: hand([0.5, 0, 0.42], [0, 0.5, -1], [0, -1, 0]), other: hand([0.28, 0.08, 0.25], [0, -1, -0.2], DOWN) },
    prepare: { lead: { ...hikite(1, 0), open: true }, other: hand([0.4, 0, 0.4], [0, -1, -0.5], DOWN) },
    shows: ["nukite"],
  },

  // Defesas
  gedan: single(["gedan-barai"], 45, fist([0.45, 0.15, 0.08], [-0.2, 1, 0], [-1, -0.3, -0.3]), {
    lead: fist([0.13, -0.19, 0.6], [1, 0.2, -0.4], SELF),
    other: fist([0.4, 0, 0.12], [0, -1, -0.3], DOWN),
  }),
  /** Gedan-barai para o lado, em kiba-dachi. */
  gedanS: single(["gedan-barai"], 0, fist([0.12, 0.42, 0.02], [0, 1, 0.2], [-0.6, -1, -0.2]), {
    lead: fist([0.16, -0.14, 0.52], [1, 0.4, -0.4], SELF),
    other: reach,
  }),
  gedanM: {
    hanmi: 0,
    end: { lead: fist([0.12, 0.42, 0.02], [0, 1, 0.2], [-0.6, -1, -0.2]), other: shelf },
    prepare: { lead: fist([0.18, 0, 0.5], [1, 0.8, -0.3], SELF) },
    shows: ["gedan-barai", "oshi-uke"],
  },
  furi: {
    hanmi: 15,
    end: { lead: fist([0.16, 0.4, 0.04], [0, 1, 0.2], [-0.6, -1, -0.2]), other: fist([0.08, -0.26, 0.78], [0, -1, 0], AWAY) },
    prepare: {},
    shows: ["gedan-barai"],
  },
  age: single(["age-uke"], 45, fist([0.3, -0.09, 0.82], [0.5, 1, -0.1], [1, 0, 0.1]), {
    lead: fist([0.24, -0.04, 0.3], [0, 1, -0.6], [-1, 0, 0.3]),
    other: hand([0.32, -0.02, 0.66], [0.2, -1, -0.6], [1, 0, -0.2]),
  }),
  /** A primeira metade do age-uke, com a mão aberta. */
  ageO: single(["age-uke"], 30, hand([0.32, -0.02, 0.76], [0.4, 1, -0.2], AWAY), { lead: hand([0.24, -0.04, 0.3], [0, 1, -0.6], [-1, 0, 0.3]) }),
  ageB: { hanmi: 0, end: both(fist([0.24, 0.13, 0.8], [0.5, 1, 0.1], AWAY)), prepare: both(hand([0.3, 0.04, 0.35], [0, 1, -0.6], SELF)), shows: ["age-uke"] },
  /** A abertura da Kankū Dai: as mãos sobem juntas e o olhar passa entre elas. */
  sky: { hanmi: 0, end: both(hand([0.2, 0.08, 0.94], [0.3, 1, 0], AWAY)), prepare: both(hand([0.36, 0.08, 0.3], [0, 1, -0.4], DOWN)), shows: ["age-uke"] },
  skyDown: { hanmi: 0, end: both(hand([0.24, 0.05, 0.02], [0, 1, 0], SELF)), prepare: both(hand([0.06, 0.66, 0.5], [0, 0, -1], AWAY)), shows: ["osae-uke"] },
  uchi: single(["uchi-uke"], 45, uchi, uchiPrepare),
  /** Uchi-uke de frente, em kiba-dachi. */
  uchiF: single(["uchi-uke"], 0, fist([0.38, 0.2, 0.46], [0.1, 0.4, -1], SELF), uchiPrepare),
  uchiS: {
    hanmi: 0,
    end: { lead: fist([0.36, 0.24, 0.46], [0.1, 0.4, -1], SELF), other: hand([0.28, 0.16, 0.34], [0, -1, -0.4], AWAY) },
    prepare: { lead: fist([0.12, -0.18, 0.18], [0.4, 1, 0], DOWN) },
    shows: ["uchi-uke"],
  },
  uchiGedan: {
    hanmi: 0,
    end: { lead: fist([0.4, 0.16, 0.45], [0.1, 0.4, -1], SELF), other: fist([0.37, -0.2, 0.08], [-0.2, -1, 0], SELF) },
    prepare: { lead: fist([0.26, -0.1, 0.06], [0.2, 1, 0], SELF), other: fist([0.24, 0.1, 0.5], [0.4, -1, -0.3], SELF) },
    shows: ["uchi-uke"],
  },
  soto: single(["soto-uke"], 45, fist([0.48, 0.08, 0.43], [0.1, 0.2, -1], SELF), { lead: fist([0.02, 0.4, 0.66], [-0.4, 1, 0], AWAY), other: reach }),
  morote: {
    hanmi: 45,
    end: { lead: uchi, other: fist([0.32, 0.12, 0.22], [-0.2, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: fist([0.12, -0.2, 0.18], [0.4, 1, 0], DOWN), other: fist([-0.02, -0.26, 0.2], [-1, -0.4, 0], [0, 0, 1]) },
    shows: ["morote-uke"],
  },
  haiwan: {
    hanmi: 45,
    end: { lead: fist([0.48, 0.15, 0.64], [1, 0.1, -1], SELF), other: fist([0.18, -0.06, 0.76], [-0.3, -1, 0.3], AWAY) },
    prepare: both(fist([0.14, -0.05, 0.2], [0, 1, -0.2], SELF)),
    shows: ["haiwan-uke"],
  },
  haiwanO: {
    hanmi: 45,
    end: { lead: hand([0.48, 0.15, 0.61], [1, 0.1, -1], [0.3, -1, 0], [0.12, 0, 1]), other: hand([0.17, -0.07, 0.76], [-0.3, -1, 0.3], AWAY, [0.8, 0.5, 0.05]) },
    prepare: both(hand([0.14, -0.05, 0.2], [0, 1, -0.2], DOWN)),
    shows: ["haiwan-uke"],
  },
  /** Haiwan-uke da Kankū Dai: a outra mão fica à frente do plexo. */
  haiwanK: {
    hanmi: 45,
    end: { lead: hand([0.47, 0.17, 0.62], [0.8, 0.2, -1], [0.3, -1, 0], [0.12, 0, 1]), other: hand([0.17, -0.02, 0.26], [-0.7, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: hand([0.16, -0.14, 0.36], [0.4, 1, -0.2], DOWN) },
    shows: ["haiwan-uke"],
  },
  /** Defesa que recolhe junto ao rosto, nas Tekki. */
  nagashi: { hanmi: 0, end: { lead: fist([0.14, 0.24, 0.74], [0.6, 1, -0.6], SELF), other: prop }, prepare: {}, shows: ["haiwan-uke"] },
  shuto: {
    hanmi: 45,
    end: { lead: hand([0.54, 0.12, 0.37], [-0.1, 0.25, -1], [0.7, -0.4, -0.7]), other: hand([0.17, -0.02, 0.26], [-0.7, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: hand([0.1, -0.15, 0.56], [1, 0.3, -0.5], SELF), other: hand([0.46, 0, 0.32], [0, -1, -0.6], DOWN) },
    shows: ["shuto-uke"],
  },
  shutoG: {
    hanmi: 45,
    end: { lead: hand([0.44, 0.15, 0.1], [-0.2, 1, -0.2], [0.3, -0.4, -1]), other: hand([0.17, -0.02, 0.26], [-0.7, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: hand([0.1, -0.15, 0.56], [1, 0.3, -0.5], SELF) },
    shows: ["shuto-uke"],
  },
  /** Tate-shutō-uke: braço estendido e mão aberta na vertical. */
  tate: single(["shuto-uke"], 0, hand([0.48, 0.05, 0.46], [0, 0.6, -1], [1, -0.4, 0], [0.12, 0, 1]), { lead: hand([0.2, -0.16, 0.35], [0.4, 1, -0.2], SELF) }),
  haishu: single(["haishu-uke"], 0, hand([0.14, 0.61, 0.46], [0.2, 0, -1], [0.7, 0, 0.7]), { lead: hand([0.2, -0.14, 0.36], [0.4, 1, -0.2], SELF) }),
  juji: {
    hanmi: 0,
    end: { lead: fist([0.3, -0.05, 0.1], [0, 1, -0.2], [0, -1, 0]), other: fist([0.27, 0.05, 0.08], [0, -1, -0.2], [0, 1, 0]) },
    prepare: { lead: hikite(1, 0), other: hikite(-1, 0) },
    shows: ["juji-uke"],
  },
  jujiH: {
    hanmi: 0,
    end: { lead: hand([0.26, -0.04, 0.86], [0.3, 1, -0.5], AWAY), other: hand([0.23, 0.04, 0.84], [0.3, -1, -0.5], AWAY) },
    prepare: { lead: hand([0.28, -0.05, 0.35], [0, 1, -0.4], AWAY), other: hand([0.25, 0.05, 0.33], [0, -1, -0.4], AWAY) },
    shows: ["juji-uke"],
  },
  jujiC: {
    hanmi: 0,
    end: { lead: fist([0.3, -0.07, 0.46], [0, 1, -0.6], SELF), other: fist([0.27, 0.07, 0.44], [0, -1, -0.6], SELF) },
    prepare: {},
    shows: ["juji-uke"],
  },
  /** As mãos abertas, cruzadas pelos punhos, giram e pressionam para baixo à frente do peito. */
  press: { hanmi: 0, end: { lead: hand([0.34, -0.04, 0.4], [0, 1, -0.3], DOWN), other: hand([0.32, 0.04, 0.34], [0, -1, -0.3], DOWN) }, prepare: {}, shows: ["osae-uke"] },
  kaki: {
    hanmi: 0,
    end: both(fist([0.42, 0.19, 0.46], [0, 0.5, -1], [1, -0.3, 0])),
    prepare: both(fist([0.32, -0.05, 0.42], [0, 1, -0.5], SELF)),
    shows: ["kakiwake-uke"],
  },
  /** Manji-uke: um braço embaixo, à frente; o outro erguido atrás. */
  manji: {
    hanmi: 60,
    end: { lead: fist([0.43, 0.14, 0.06], [-0.2, 1, 0], [-1, -0.3, -0.3]), other: fist([-0.34, -0.2, 0.76], [-1, -0.4, -0.3], AWAY) },
    prepare: { lead: fist([0.12, -0.16, 0.5], [1, 0.2, -0.4], SELF), other: fist([0.32, -0.12, 0.3], [0, -1, -0.3], DOWN) },
    shows: ["manji-uke"],
  },
  /** Manji-uke de lado, com os pés juntos: um braço embaixo e o outro erguido. */
  manjiS: {
    hanmi: 0,
    end: { lead: fist([0.08, 0.42, 0.02], [0, 1, 0.2], [-0.6, -1, -0.2]), other: fist([0.12, -0.36, 0.76], [-0.2, -1, -0.4], AWAY) },
    prepare: { lead: fist([0.22, -0.12, 0.36], [0.6, 1, -0.2], SELF) },
    shows: ["manji-uke"],
  },
  sukui: single(["sukui-uke"], 30, fist([0.34, -0.02, 0], [0, 1, 0], [0, 0, 1]), { lead: fist([0.2, 0.42, 0.3], [0, 1, 0], DOWN) }),
  tsukamiS: single(["tsukami-uke"], 0, hand([0.18, 0.54, 0.44], [0.2, 0, -1], [0.3, 0, -1]), { lead: hand([0.2, -0.12, 0.34], [0.4, 1, -0.2], SELF) }),
  tsukamiB: {
    hanmi: 20,
    end: { lead: hand([0.52, 0, 0.48], [0, 0.6, -1], [0.5, 0, -1]), other: hand([0.36, 0.06, 0.4], [0, -1, -0.5], [0.4, 0, -1]) },
    prepare: { lead: hand([0.25, 0.1, 0.15], [0, 1, 0], DOWN) },
    shows: ["tsukami-uke"],
  },
  otoshi: {
    hanmi: 0,
    end: { lead: fist([0.42, 0.14, 0.26], [0, 0.5, -1], [0, 0, 1]), other: hand([0.26, 0.1, 0.24], [0, -1, -0.2], DOWN) },
    prepare: { lead: fist([0.2, 0.24, 0.72], [0.6, 0.8, -0.6], SELF) },
    shows: ["uchi-otoshi"],
  },
  sokumen: {
    hanmi: 0,
    end: { lead: fist([0.2, 0.42, 0.62], [0.2, 1, -1], SELF), other: shelf },
    prepare: {},
    shows: ["sokumen-uke"],
  },
  nami: {
    hanmi: 0,
    end: { lead: fist([0.2, 0.42, 0.58], [0.2, 0.8, -1], SELF), other: fist([0.24, 0.24, 0.26], [0.3, -1, 0], DOWN) },
    prepare: {},
    shows: ["nami-gaeshi"],
  },
  /** O mesmo antebraço defende o lado oposto. */
  namiX: {
    hanmi: 25,
    end: { lead: fist([0.36, -0.12, 0.6], [0.6, -0.1, -1], SELF), other: fist([0.24, -0.02, 0.26], [0, -1, 0], DOWN) },
    prepare: {},
    shows: ["nami-gaeshi"],
  },
  hineri: {
    hanmi: 0,
    end: { lead: fist([0.38, 0.1, 0.36], [0, 0.4, -1], [0, 0, 1]), other: hand([0.24, 0.1, 0.28], [0, -1, -0.3], DOWN) },
    prepare: {},
    shows: ["zenwan-hineri", "oi-zuki"],
  },

  // Golpes
  tettsui: single(["tettsui-uchi", "mae-geri"], 20, fist([0.58, 0.12, 0.47], [0, 0.8, -1], [0, -1, 0]), { via: fist([0.24, -0.08, 0.3], [0.2, 1, -0.2], SELF), lead: fist([0.16, 0.08, 0.88], [0.4, 1, 0.2], [0, -1, 0]) }),
  /** O golpe da Heian Nidan: a outra mão desvia junto ao ombro. */
  tettsuiN: {
    hanmi: 10,
    end: { lead: fist([0.5, 0.02, 0.56], [0, 0.8, -1], [0, -1, 0]), other: fist([0.16, 0.12, 0.54], [0.6, -1, -0.3], SELF) },
    prepare: { lead: fist([0.12, 0.3, 0.6], [0, 1, 0], AWAY) },
    shows: ["tettsui-uchi"],
  },
  tettsuiS: single(["tettsui-uchi"], 0, fist([0.1, 0.68, 0.45], [0.2, 0, -1], [1, 0, 0]), { lead: fist([0.18, -0.2, 0.42], [0.6, 1, 0], DOWN) }),
  hasami: { hanmi: 0, end: both(fist([0.44, 0.09, 0.28], [0, 1, -0.4], [0, 0, 1])), prepare: both(fist([0.12, 0.5, 0.45], [0, 1, 0], [0, 0, 1])), shows: ["tettsui-uchi"] },
  /** Uraken para o lado. */
  uraS: single(["uraken-uchi"], 0, fist([0.15, 0.58, 0.58], [0.2, 0.2, -1], [0.3, -1, 0.3]), { lead: fist([0.18, -0.06, 0.5], [0.8, 1, 0], SELF) }),
  uraF: single(["uraken-uchi"], 20, fist([0.45, 0.03, 0.56], [0, 0.4, -1], [-1, 0, 0.3]), { lead: fist([0.16, 0, 0.62], [1, 0.8, 0], SELF) }),
  /** Uraken das Tekki, com o outro antebraço sob o cotovelo. */
  uraT: {
    hanmi: 0,
    end: { lead: fist([0.36, 0.16, 0.6], [0.2, 0.3, -1], SELF), other: prop },
    prepare: { lead: fist([0.08, 0.24, 0.74], [0.4, 1, -0.4], SELF), other: fist([0.32, -0.12, 0.02], [0, -1, 0], DOWN) },
    shows: ["uraken-uchi"],
  },
  kickU: single(["yoko-geri-keage"], 0, fist([0.11, 0.67, 0.51], [0.2, 0.2, -1], [0.3, -1, 0.3]), {
    lead: fist([0.18, -0.13, 0.22], [0.2, 1, 0], SELF),
    other: fist([0.07, -0.21, 0.14], [-1, -0.3, 0], [0, 0, 1]),
  }),
  shutoU: {
    hanmi: 20,
    end: { lead: hand([0.52, 0, 0.58], [0, 1, -0.6], [0, 0, 1]), other: hand([0.24, -0.1, 0.8], [0.1, -1, 0], AWAY) },
    prepare: { lead: hand([0, 0.38, 0.66], [-0.3, 1, 0], AWAY), other: hand([0.34, -0.1, 0.05], [0, -1, 0], DOWN) },
    shows: ["shuto-uchi"],
  },
  shutoL: {
    hanmi: 20,
    end: { lead: hand([0.42, 0.02, 0.08], [0, 1, -0.2], [0, 0, 1]), other: hand([0.18, 0.12, 0.54], [0.5, -1, -0.3], SELF) },
    prepare: { lead: hand([0.05, 0.36, 0.6], [-0.3, 1, 0], AWAY), other: hand([0.16, -0.3, 0.58], [0, -1, -0.3], AWAY) },
    shows: ["shuto-uchi"],
  },
  /** Cotovelada para o lado, com os punhos no quadril. */
  empiS: { hanmi: 0, end: both(fist([0.09, 0.2, 0.1], [0.1, 1, 0.2], SELF)), prepare: {}, shows: ["empi-uchi"] },
  /** Cotovelada para a frente, na palma da outra mão. */
  empiM: {
    hanmi: 45,
    end: { lead: fist([0.2, -0.05, 0.44], [1, 0.1, 0.1], DOWN), other: palmTarget([0.32, -0.12, 0.42]) },
    prepare: { lead: hikite(1, 0), other: palmTarget([0.42, -0.12, 0.42]) },
    shows: ["empi-uchi", "mikazuki-geri"],
  },
  /** Cotovelada para o lado oposto, na palma da outra mão. */
  empiX: {
    hanmi: 60,
    end: { lead: fist([0.1, -0.18, 0.44], [0.8, -0.8, 0.1], DOWN), other: palmTarget([0.26, -0.3, 0.42]) },
    prepare: { lead: hikite(1, 0), other: palmTarget([0.2, -0.52, 0.42]) },
    shows: ["empi-uchi"],
  },
  /** Joelhada: as mãos agarram no alto e puxam para baixo. */
  pull: { hanmi: 0, end: both(fist([0.32, 0.21, 0.12], [0, 1, 0], DOWN)), prepare: both(hand([0.36, 0.12, 0.84], [0.2, 1, -0.5], [0, -1, 0])), shows: ["hiza-geri"] },
  uraZ: {
    hanmi: 0,
    end: { lead: fist([0.38, 0.04, 0.5], [0, 0.4, -1], SELF), other: hand([0.24, 0.08, 0.34], [0, -1, -0.4], AWAY) },
    prepare: { lead: hikite(1, 0) },
    shows: ["hiza-geri"],
  },
  /** A mão aberta serve de alvo para o mikazuki-geri. */
  target: { hanmi: 0, end: { lead: hikite(1, 0), other: hand([0.52, -0.1, 0.42], [0, -1, -0.5], [0, 1, 0]) }, prepare: {}, shows: ["mikazuki-geri"] },
  sute: single(["gedan-furisute"], 20, fist([0.42, 0.24, 0.04], [0, 1, 0], [0, -1, 0]), { lead: fist([0.16, 0.04, 0.5], [1, 0.8, 0], SELF) }),

  // Posturas
  /** Punhos empilhados no quadril do lado indicado. */
  koshi: {
    hanmi: 0,
    end: { lead: fist([0.07, 0.21, 0.14], [-1, 0.3, 0], [0, 0, 1]), other: fist([0.18, 0.13, 0.22], [0.2, -1, 0], SELF) },
    prepare: {},
    shows: ["koshi-gamae", "yoko-geri-kekomi"],
  },
  hips: { hanmi: 0, end: both(fist([0.09, 0.2, 0.08], [-0.2, 1, 0], SELF)), prepare: {}, shows: ["koshi-gamae"] },
  suihei: { hanmi: 0, end: both(fist([0.26, 0.05, 0.42], [0.1, 1, 0], DOWN)), prepare: {}, shows: ["suihei-kamae"] },
  kensei: { hanmi: 0, end: { lead: fist([0.36, 0.14, 0.06], [0, 1, -0.2], SELF), other: shelf }, prepare: {}, shows: ["gedan-kensei", "uchi-otoshi"] },
  floor: { hanmi: 0, end: both(hand([0.43, 0.2, 0.42], [0, 1, -0.5], AWAY)), prepare: {}, shows: ["osae-uke", "mikazuki-geri"] },

  // Jion, Jitte, Enpi, Hangetsu e Gankaku
  teisho: single(["teisho-uke"], 0, hand([0.2, 0.52, 0.42], [0.2, 0.2, -1], [0.3, 1, 0]), { lead: { ...hikite(1, 0), open: true } }),
  teishoF: single(["teisho-uke"], 0, hand([0.46, 0.02, 0.46], [0, 0.5, -1], [1, 0, 0.4]), { lead: { ...hikite(1, 0), open: true } }),
  /** Uma palma sobe e a outra pressiona para baixo. */
  teishoD: {
    hanmi: 0,
    end: { lead: hand([0.42, 0.08, 0.52], [0, 0.5, -1], [0.8, 0, 0.6]), other: hand([0.36, -0.1, 0.1], [0, -1, 0.2], DOWN) },
    prepare: { lead: hand([0.3, 0.12, 0.1], [0, 1, -0.2], [0, 0, 1]), other: hand([0.3, -0.12, 0.5], [0, -1, -0.4], DOWN) },
    shows: ["teisho-uke"],
  },
  teishoA: { hanmi: 0, end: both(hand([0.36, 0.05, 0.06], [0, 1, -0.2], [0.6, 0, -0.8])), prepare: both(hand([0.2, 0.12, 0.36], [0, 1, -0.4], SELF)), shows: ["teisho-uke"] },
  tekubi: single(["osae-uke"], 0, hand([0.42, 0.04, 0.32], [0, 0.6, -1], [0, 0, 1]), { lead: hand([0.3, 0, 0.62], [0.2, 1, -0.4], DOWN) }),
  osaeA: {
    hanmi: 0,
    end: { lead: hand([0.27, -0.1, 0.42], [0.2, 1, 0], DOWN), other: hand([0.34, -0.06, 0.14], [0, -1, 0], DOWN) },
    prepare: { lead: hand([0.3, 0.32, 0.46], [0, 1, -0.4], [0, -1, 0]) },
    shows: ["osae-uke"],
  },
  haitoS: single(["haito-uchi"], 0, hand([0.14, 0.64, 0.45], [0.2, 0.2, -1], DOWN), { lead: hand([0.24, -0.18, 0.36], [0.4, 1, -0.2], DOWN) }),
  moroteS: {
    hanmi: 0,
    end: { lead: fist([0.18, 0.46, 0.6], [0.2, 0.4, -1], SELF), other: fist([0.24, 0.1, 0.36], [0, -1, -0.3], [0, 0, 1]) },
    prepare: { lead: fist([0.2, -0.16, 0.2], [0.4, 1, 0], DOWN) },
    shows: ["morote-uke"],
  },
  /** Os dois punhos descem abertos para os lados. */
  sides: { hanmi: 0, end: both(fist([0.14, 0.42, 0.02], [0, 1, 0], SELF)), prepare: both(fist([0.3, -0.05, 0.56], [0, 1, -0.4], SELF)), shows: ["kakiwake-uke"] },
  sidesO: { hanmi: 0, end: both(hand([0.14, 0.42, 0.02], [0, 1, 0], AWAY)), prepare: both(hand([0.28, -0.05, 0.76], [0.2, 1, -0.4], AWAY)), shows: ["kakiwake-uke"] },
  jujiF: {
    hanmi: 0,
    end: { lead: fist([0.27, -0.04, 0.84], [0.3, 1, -0.5], AWAY), other: fist([0.24, 0.04, 0.82], [0.3, -1, -0.5], AWAY) },
    prepare: { lead: fist([0.28, -0.05, 0.35], [0, 1, -0.4], AWAY), other: fist([0.25, 0.05, 0.33], [0, -1, -0.4], AWAY) },
    shows: ["juji-uke"],
  },
  uraJ: {
    hanmi: 0,
    end: { lead: fist([0.44, 0.04, 0.6], [0, 0.4, -1], SELF), other: fist([0.2, -0.16, 0.72], [0.2, -1, -0.4], AWAY) },
    prepare: { lead: fist([0.18, 0.12, 0.66], [0.8, 0.8, 0], SELF) },
    shows: ["uraken-uchi"],
  },
  /** Soco de um braço, com o outro recolhido junto à cabeça. */
  tsukiN: {
    hanmi: 0,
    end: { lead: fist([0.49, 0, 0.42], [0, 0.6, -1], DOWN), other: fist([0.02, -0.28, 0.74], [-0.4, -1, -0.4], [0, 1, 0]) },
    prepare: { lead: hikite(1, 0) },
    shows: ["nagashi-uke"],
  },
  otoshiS: single(["uchi-otoshi"], 0, fist([0.24, 0.42, 0.34], [0.2, 0.3, -1], [0, 0, 1]), { lead: fist([0.1, 0.34, 0.86], [0, 1, 0], AWAY) }),
  /** Soco para o lado com a outra mão puxando, como quem estica um arco. */
  yumi: {
    hanmi: 0,
    end: { lead: fist([0.1, 0.7, 0.44], [0.2, 0, -1], DOWN), other: fist([0.18, -0.12, 0.42], [-0.2, -1, 0], DOWN) },
    prepare: { lead: hikite(1, 0), other: hand([0.3, 0.2, 0.46], [0, -1, -0.3], [0, 1, 0]) },
    shows: ["yoko-zuki"],
  },
  /** As duas mãos num bastão: a do lado indicado no alto, à frente. */
  bo: {
    hanmi: 0,
    end: { lead: hand([0.36, 0.06, 0.68], [0.2, 1, -0.5], AWAY), other: hand([0.36, -0.04, 0.06], [0, -1, 0], [0.6, 0, 0.8]) },
    prepare: {},
    shows: ["bo-uke"],
  },
  /** O bastão erguido ao lado do corpo, do lado da perna de apoio. */
  boUp: {
    hanmi: 0,
    end: { lead: hand([0.26, -0.1, 0.12], [0.2, 1, 0], SELF), other: hand([0.06, -0.36, 0.76], [-0.2, -1, -0.2], AWAY) },
    prepare: {},
    shows: ["bo-uke"],
  },
  shutoJ: single(["shuto-uke"], 30, hand([0.3, -0.02, 0.8], [0.4, 1, 0], AWAY), { lead: hand([0.24, -0.1, 0.3], [0, 1, -0.6], SELF) }),
  shutoS: single(["shuto-uke"], 0, hand([0.18, 0.54, 0.6], [0.2, 0.2, -1], [0.4, 1, 0]), { lead: hand([0.18, -0.16, 0.5], [0.6, 1, -0.2], SELF) }),
  yamaK: {
    hanmi: 0,
    end: both(fist([0.1, 0.4, 0.8], [0, 1, -0.5], SELF)),
    prepare: {},
    shows: ["kakiwake-uke", "uchi-otoshi"],
  },
  yamaO: { hanmi: 0, end: both(hand([0.1, 0.4, 0.8], [0, 1, -0.5], AWAY)), prepare: both(hand([0.3, -0.05, 0.5], [0, 1, -0.4], SELF)), shows: ["kakiwake-uke"] },
  ageZ: single(["age-zuki"], 0, fist([0.44, 0, 0.62], [0, 0.6, -1], DOWN), { lead: fist([0.3, 0.16, 0.1], [-0.4, 1, 0], [0, 0, 1]) }),
  dropZ: {
    hanmi: 10,
    end: { lead: fist([0.42, 0, 0.16], [0, 0.6, -0.8], DOWN), other: fist([0.18, 0.12, 0.54], [0.5, -1, -0.3], SELF) },
    prepare: { lead: hikite(1, 0), other: hand([0.44, -0.04, 0.6], [0, -1, -0.5], AWAY) },
    shows: ["choku-zuki"],
  },
  haishuJ: single(["haishu-uke"], 0, hand([0.2, 0.48, 0.66], [0.2, 0.3, -1], SELF), { lead: hand([0.2, -0.16, 0.06], [0.2, 1, 0], SELF) }),
  koko: {
    hanmi: 0,
    end: { lead: hand([0.3, 0.34, 0.08], [0, 0.6, -0.8], [0, 0, 1]), other: hand([0.32, 0.1, 0.78], [0.2, -1, 0], [0, 0, 1]) },
    prepare: {},
    shows: ["koko-uke"],
  },
  kenC: { hanmi: 0, end: both(fist([0.2, 0.08, 0.42], [0, 1, 0.05], SELF)), prepare: both(fist([0.34, 0.08, 0.42], [0, 1, -0.2], SELF)), shows: ["ippon-ken-zuki"] },
  kenZ: { hanmi: 0, end: both(fist([0.46, 0.13, 0.42], [0, 0.8, -0.8], DOWN)), prepare: {}, shows: ["ippon-ken-zuki"] },
  /** Uchi-uke e gedan-barai ao mesmo tempo, com as mãos abertas. */
  uchiO: {
    hanmi: 0,
    end: { lead: hand([0.4, 0.17, 0.46], [0.1, 0.4, -1], SELF), other: hand([0.3, -0.24, 0], [-0.2, -1, 0], SELF) },
    prepare: { lead: hand([0.26, -0.1, 0.06], [0.2, 1, 0], SELF), other: hand([0.24, 0.1, 0.5], [0.4, -1, -0.3], SELF) },
    shows: ["uchi-uke"],
  },
  kake: {
    hanmi: 0,
    end: { lead: hand([0.42, 0.2, 0.42], [0.1, 0.5, -1], [0.8, 0, -0.6]), other: hand([0.3, -0.24, 0], [-0.2, -1, 0], SELF) },
    prepare: { lead: hand([0.36, 0.08, 0.5], [0.1, 0.5, -1], SELF) },
    shows: ["tsukami-uke", "kake-uke"],
  },
  uraH: single(["uraken-uchi"], 30, fist([0.46, 0.12, 0.42], [0, 0.4, -1], [0, 0, 1]), { lead: fist([0.24, 0.12, 0.82], [0.3, 1, 0], SELF) }),
  /** O punho vai ao ombro oposto durante o chute. */
  kataUe: single(["mae-geri"], 20, fist([0.2, -0.14, 0.52], [0.8, 0.6, -0.4], SELF)),
  zukiG: single(["gyaku-zuki", "oi-zuki", "choku-zuki"], 0, fist([0.44, 0, 0.14], [0, 0.6, -0.8], DOWN), { lead: hikite(1, 0) }),
  awase: {
    hanmi: 0,
    end: { lead: hand([0.32, -0.12, 0.64], [0.2, 1, -0.6], [0, 1, 0]), other: hand([0.26, -0.18, 0.6], [0.2, -1, -0.8], [0, -1, 0]) },
    prepare: both(hand([0.12, 0.3, 0.2], [-0.6, 1, 0], DOWN)),
    shows: ["awase-uke"],
  },
  /** Defesa baixa em kōkutsu-dachi, com o outro punho à frente do plexo. */
  gedanK: {
    hanmi: 45,
    end: { lead: fist([0.42, 0.15, 0.06], [-0.2, 1, -0.2], [0.3, -0.4, -1]), other: fist([0.17, -0.02, 0.24], [-0.7, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: fist([0.1, -0.15, 0.56], [1, 0.3, -0.5], SELF) },
    shows: ["gedan-barai"],
  },
  kakiO: {
    hanmi: 0,
    end: both(hand([0.42, 0.19, 0.46], [0, 0.5, -1], [1, -0.3, 0])),
    prepare: both(hand([0.32, -0.05, 0.42], [0, 1, -0.5], SELF)),
    shows: ["kakiwake-uke"],
  },
  /** Cotovelada circular com os punhos no quadril: é o tronco que gira. */
  hipsT: { hanmi: 55, end: { lead: hikite(1, 55), other: hikite(-1, 55) }, prepare: {}, shows: ["empi-uchi"] },
  /** Soco para o lado oposto, com o tronco girado. */
  sokuZ: single(["yoko-zuki"], 55, fist([0.28, -0.3, 0.42], [0.5, 0.4, -1], DOWN), { lead: hikite(1, 0) }),
  empiUp: {
    hanmi: 40,
    end: { lead: fist([0.12, 0.1, 0.78], [1, 0.1, -0.2], [0, -1, 0]), other: hand([0.32, 0.02, 0.66], [0, -1, -0.5], SELF) },
    prepare: { lead: hikite(1, 0) },
    shows: ["empi-uchi"],
  },

  /** A mesma cotovelada na Gekisai, com a outra mão no quadril. */
  empiUpH: {
    hanmi: 30,
    end: { lead: fist([0.1, 0.19, 0.63], [1, 0.1, 0], [0, -1, 0]), other: hikite(-1, 30) },
    prepare: { lead: hikite(1, 0) },
    shows: ["empi-uchi"],
  },

  // Bassai Shō, Kankū Shō, Sōchin e Nijūshihō
  /** Recebe o bastão: a mão da frente embaixo, a outra acima da cabeça. */
  boK: {
    hanmi: 45,
    end: { lead: hand([0.44, 0.16, 0.08], [0, 0.6, -0.8], [0, 0, 1]), other: hand([0.12, -0.14, 0.82], [0, -1, 0], [0, 0, 1]) },
    prepare: { lead: hand([0.14, -0.1, 0.3], [0.2, 1, -0.2], SELF) },
    shows: ["bo-uke"],
  },
  /** O bastão na horizontal, à altura do peito. */
  suiB: { hanmi: 45, end: { lead: hand([0.56, 0.12, 0.44], [0, 0.6, -1], DOWN), other: hand([0.12, -0.12, 0.46], [-0.6, -1, 0], DOWN) }, prepare: {}, shows: ["bo-uke"] },
  boP: { hanmi: 20, end: { lead: fist([0.42, 0.1, 0.14], [0, 1, -0.4], DOWN), other: fist([0.24, -0.02, 0.14], [0, -1, 0], [0, 0, 1]) }, prepare: {}, shows: ["bo-uke"] },
  kickH: single(["yoko-geri-keage"], 0, hand([0.11, 0.67, 0.51], [0.2, 0.2, -1], DOWN), {
    lead: hand([0.18, -0.13, 0.22], [0.2, 1, 0], SELF),
    other: fist([0.07, -0.21, 0.14], [-1, -0.3, 0], [0, 0, 1]),
  }),
  /** As duas mãos puxam ao quadril durante o mae-geri. */
  kickP: { hanmi: 0, end: { lead: fist([0.07, 0.21, 0.14], [-1, 0.3, 0], [0, 0, 1]), other: fist([0.18, 0.1, 0.2], [0.2, -1, 0], DOWN) }, prepare: {}, shows: ["mae-geri"] },
  uraB: { hanmi: 0, end: both(fist([0.4, 0.13, 0.6], [0, 0.5, -1], SELF)), prepare: both(fist([0.24, 0.16, 0.24], [-0.4, 1, -0.4], SELF)), shows: ["ura-zuki"] },
  uraN: {
    hanmi: 0,
    end: { lead: fist([0.42, 0.04, 0.6], [0, 0.4, -1], SELF), other: fist([0.06, -0.28, 0.74], [-0.2, -1, -0.4], AWAY) },
    prepare: { lead: fist([0.26, 0.14, 0.3], [-0.2, 1, -0.4], SELF) },
    shows: ["ura-zuki", "mae-geri"],
  },
  /** Soco duplo para o lado. */
  morZ: {
    hanmi: 0,
    end: { lead: fist([0.12, 0.7, 0.44], [0.2, 0, -1], DOWN), other: fist([0.3, 0.2, 0.36], [0.4, -1, -0.2], DOWN) },
    prepare: { lead: fist([0.18, -0.1, 0.22], [0.2, 1, 0], SELF), other: hikite(-1, 0) },
    shows: ["yoko-zuki"],
  },
  tsukN: {
    hanmi: 45,
    end: { lead: hand([0.42, 0.18, 0.44], [0, 0.6, -1], [0.5, 0, -1]), other: hand([0.28, 0, 0.3], [0, -1, -0.4], DOWN) },
    prepare: { lead: hand([0.5, 0.2, 0.74], [0, 1, -0.4], AWAY), other: hand([0.34, 0, 0.56], [0, -1, -0.4], AWAY) },
    shows: ["tsukami-uke"],
  },
  /** Musō-gamae: um braço embaixo, à frente, e o outro acima da testa. */
  muso: {
    hanmi: 0,
    end: { lead: fist([0.38, 0.14, 0.02], [-0.1, 1, 0], [-1, -0.3, -0.3]), other: fist([0.28, 0, 0.84], [0.4, -1, 0], AWAY) },
    prepare: { lead: fist([0.2, 0.04, 0.6], [0.8, 1, 0], SELF), other: fist([0.28, 0.02, 0.2], [0, -1, -0.3], SELF) },
    shows: ["age-uke", "mikazuki-geri"],
  },
  yumiF: {
    hanmi: 30,
    end: { lead: fist([0.56, 0.06, 0.42], [0, 0.6, -1], DOWN), other: fist([0.06, -0.18, 0.44], [-0.6, -1, 0], DOWN) },
    prepare: { lead: hikite(1, 0), other: hand([0.4, 0, 0.46], [0, -1, -0.4], [0, 1, 0]) },
    shows: ["choku-zuki"],
  },
  osaeR: single(["osae-uke"], 30, hand([0.36, 0, 0.36], [0.2, 1, -0.2], DOWN), { lead: hand([0.48, 0.12, 0.56], [0, 1, -0.4], DOWN) }),
  /** Os antebraços se juntam à frente do rosto. */
  hasU: { hanmi: 0, end: both(fist([0.3, 0.05, 0.66], [0.2, 0.4, -1], SELF)), prepare: both(fist([0.24, 0.3, 0.46], [0, 1, -0.6], SELF)), shows: ["hasami-uke"] },
  /** As bases das palmas empurram, uma alta e outra baixa. */
  teishoZ: {
    hanmi: 0,
    end: { lead: hand([0.44, 0.04, 0.6], [0, 0.6, -1], [1, 0, 0.3]), other: hand([0.42, -0.05, 0.16], [0, -0.7, -0.8], [1, 0, -0.3]) },
    prepare: { lead: hand([0.14, 0.18, 0.44], [-0.5, 1, 0], AWAY), other: hand([0.12, -0.18, 0.16], [-1, -0.4, 0], AWAY) },
    shows: ["teisho-uchi"],
  },
  /** Mawashi-uke: as mãos giram como uma roda, uma desce ao quadril e a outra sobe ao ombro. */
  mawaK: {
    hanmi: 0,
    end: { lead: hand([0.2, 0.26, 0.14], [-0.6, 1, 0], AWAY, [0.2, 0.5, -1]), other: hand([0.24, -0.26, 0.48], [-0.3, -0.8, -1], AWAY, [0.1, -0.2, 1]) },
    prepare: { lead: hand([0.32, -0.16, 0.5], [0, 1, -0.5], [0, 1, 0]), other: hand([0.28, 0.14, 0.2], [0, -1, -0.3], [0, -1, 0]) },
    shows: ["kakiwake-uke"],
  },
  /** As duas bases da palma empurram: uma no rosto, a outra no tronco. */
  teishoM: {
    hanmi: 0,
    end: { lead: hand([0.46, 0.07, 0.62], [0, 0.6, -1], AWAY, [0.1, 0, 1]), other: hand([0.44, -0.09, 0.26], [0, -0.7, -0.8], AWAY, [0.1, -0.7, -0.7]) },
    prepare: {},
    shows: ["teisho-uchi", "mawashi-uke"],
  },
  /** Haitō à frente, no alto, e a outra mão embaixo, atrás. */
  haitoK: {
    hanmi: 0,
    end: { lead: hand([0.48, 0.04, 0.6], [0, 1, -0.6], DOWN), other: hand([-0.2, -0.42, 0.04], [-0.4, -1, 0], [-1, 0, 0]) },
    prepare: { lead: hand([0.1, 0.44, 0.46], [-0.2, 1, -0.2], DOWN) },
    shows: ["haito-uchi"],
  },
  haishuU: {
    hanmi: 0,
    end: { lead: hand([0.3, 0.02, 0.76], [0.2, 1, -0.6], SELF), other: hand([0.3, 0.04, 0.88], [0.2, -1, -0.2], DOWN) },
    prepare: { lead: hand([0.34, 0.12, 0.1], [0, 1, 0], SELF) },
    shows: ["haishu-uke"],
  },
  /** Uma mão empurra o joelho do adversário e a outra o recolhe por baixo. */
  kuz: {
    hanmi: 0,
    end: { lead: hand([0.42, 0.08, 0.14], [0, 0.8, -0.8], AWAY), other: hand([0.34, -0.06, -0.02], [0, -1, 0], [0, 0, 1]) },
    prepare: { lead: hand([0.1, 0.2, 0.36], [-0.8, 0.6, 0], AWAY), other: hand([0.36, -0.16, 0.36], [0, -1, -0.4], DOWN) },
    shows: ["koko-uke"],
  },
  yamaG: {
    hanmi: 0,
    end: { lead: fist([0.36, 0.05, 0.02], [-0.4, 1, 0], [0, 0, 1]), other: fist([0.42, -0.05, 0.24], [0, -0.8, -0.8], DOWN) },
    prepare: both(hikite(1, 0)),
    shows: ["yama-zuki"],
  },
  haishuF: single(["haishu-uke"], 45, hand([0.5, 0.18, 0.46], [0, 0.4, -1], [0, 1, 0]), { lead: hand([0.14, -0.18, 0.36], [0.4, 1, -0.2], SELF) }),
  /** Cotovelada ascendente para o lado. */
  empiUS: single(["empi-uchi"], 0, fist([0.1, 0.28, 0.76], [0.2, 1, 0.3], SELF), { lead: hikite(1, 0) }),
  /** Soco baixo para o lado oposto, com o outro braço desviando junto à cabeça. */
  sokN: {
    hanmi: 50,
    end: { lead: fist([0.26, -0.32, 0.2], [0.5, 0.4, -1], DOWN), other: fist([0.02, -0.3, 0.72], [-0.2, -1, -0.4], SELF) },
    prepare: { lead: hikite(1, 0) },
    shows: ["nagashi-uke"],
  },

  // Unsu, Chinte, Meikyō, Wankan, Jiin e Gojūshiho
  unJ: { hanmi: 0, end: both(hand([0.27, 0.05, 0.6], [0.2, 0.3, -1], SELF, [-0.1, 0, 1])), prepare: both(hand([0.28, 0.08, 0.16], [0, 1, -0.3], [0, 0, 1])), shows: ["shuto-uke"] },
  /** As mãos que separam as nuvens. */
  unO: { hanmi: 0, end: both(hand([0.08, 0.7, 0.48], [0, 0, -1], [0, 1, 0], [0, 0.15, 1])), prepare: both(hand([0.2, 0.3, 0.56], [-0.2, 1, -0.4], [0, 1, 0])), shows: ["shuto-uke"] },
  /** As duas mãos à frente do peito, com os pulsos dobrados. */
  keitoM: {
    hanmi: 0,
    end: both(KEITO),
    prepare: both(hand([0.2, 0.36, 0.06], [-0.2, 1, 0], DOWN)),
    shows: ["keito-uke", "ashi-gake"],
  },
  /** A mão volta da estocada para a guarda em keitō. */
  keitoR: { hanmi: 0, end: both(KEITO), prepare: {}, shows: ["ippon-nukite"] },
  ipN: {
    hanmi: 15,
    end: { lead: hand([0.52, 0.08, 0.3], [0, 0.6, -1], [0, 0, 1]), other: across(KEITO) },
    prepare: { lead: hand([0.26, 0.2, 0.4], [-0.4, 0.6, -0.8], [0, 0, 1]) },
    shows: ["ippon-nukite"],
  },
  keitoB: {
    hanmi: 30,
    end: { lead: hand([0.44, 0.14, 0.54], [0, 0.3, -1], [-0.4, 0, -1], [1, 0, -0.5]), other: hand([-0.2, -0.44, 0.06], [-0.3, -1, 0], [-1, 0, -0.3], [0.1, -0.5, -1]) },
    prepare: { lead: hand([0.2, -0.16, 0.2], [0.4, 1, 0], DOWN) },
    shows: ["keito-uke"],
  },
  haitoF: single(["haito-uchi"], 0, hand([0.48, 0.04, 0.6], [0, 1, -0.6], DOWN), { lead: hand([0.1, 0.44, 0.44], [-0.2, 1, -0.2], DOWN) }),
  /** Finta: uma mão no alto e a outra embaixo. */
  fint: { hanmi: 20, end: { lead: hand([0.44, 0.08, 0.72], [0, 1, -0.5], AWAY), other: hand([0.12, -0.3, 0.06], [-0.4, -1, 0], DOWN) }, prepare: {}, shows: ["shuto-uke"] },
  teiH: {
    hanmi: 0,
    end: { lead: hand([0.46, 0, 0.36], [0, 0.6, -1], [0, 0, 1]), other: hand([0.46, 0, 0.48], [0, -1, -0.5], DOWN) },
    prepare: { lead: hand([0.24, 0.16, 0.02], [-0.4, 1, 0], [0, 0, 1]) },
    shows: ["teisho-uchi"],
  },
  pullC: { hanmi: 0, end: both(fist([0.2, 0.07, 0.42], [-0.2, 1, -0.4], SELF)), prepare: {}, shows: ["mae-geri"] },
  haitoU: single(["haito-uke"], 0, hand([0.18, 0.42, 0.68], [0.2, 0.8, -1], SELF), { lead: hand([0.24, -0.1, 0.1], [0.2, 1, 0], SELF) }),
  gedO: single(["gedan-barai"], 0, hand([0.12, 0.42, 0.02], [0, 1, 0.2], [-0.6, -1, -0.2]), { lead: hand([0.16, -0.14, 0.52], [1, 0.4, -0.4], SELF) }),
  /** As mãos abertas e unidas acima da testa. */
  tri: { hanmi: 0, end: both(hand([0.24, 0.07, 0.86], [0.2, 1, 0], AWAY)), prepare: both(hand([0.28, 0.08, 0.3], [0, 1, -0.4], AWAY)), shows: ["shuto-uke"] },
  /** Soco vertical na palma da outra mão. */
  tateZ: {
    hanmi: 0,
    end: { lead: fist([0.46, 0.01, 0.42], [0, 0.6, -1], [0, -1, 0]), other: hand([0.48, -0.06, 0.45], [0, -1, -0.6], [-0.3, 1, 0]) },
    prepare: { lead: hikite(1, 0) },
    shows: ["gyaku-zuki"],
  },
  tetG: single(["tettsui-uchi"], 0, fist([0.4, 0.08, 0.1], [0, 1, -0.3], [0, -1, 0]), { lead: fist([0.2, 0.16, 0.9], [0.2, 1, 0], [0, -1, 0]) }),
  /** As duas mãos varrem embaixo, para o lado indicado. */
  haiB: {
    hanmi: 0,
    end: { lead: hand([0.16, 0.44, 0.06], [0, 1, 0.2], [0, 0, 1]), other: hand([0.28, 0.12, 0.16], [0.2, -1, 0], DOWN) },
    prepare: { lead: hand([0.24, 0.1, 0.84], [0.2, 1, 0], AWAY), other: hand([0.24, -0.12, 0.84], [0.2, -1, 0], AWAY) },
    shows: ["haito-uchi"],
  },
  uchiD: { hanmi: 0, end: both(fist([0.38, 0.2, 0.46], [0.1, 0.4, -1], SELF)), prepare: both(fist([0.28, -0.06, 0.28], [0, 1, -0.4], DOWN)), shows: ["uchi-uke", "kakiwake-uke"] },
  /** O braço faz um círculo por trás e desce à frente. */
  kenO: single(["ippon-ken-zuki"], 10, fist([0.48, 0.04, 0.36], [0, 1, -0.4], [0, -1, 0]), { lead: fist([0.08, 0.26, 0.92], [0, 1, 0], [0, -1, 0]) }),
  uchN: single(["uchi-uke"], 30, hand([0.46, 0.18, 0.46], [0.1, 0.3, -1], SELF), { lead: hand([0.12, -0.2, 0.18], [0.4, 1, 0], DOWN) }),
  niN: single(["nihon-nukite"], 0, hand([0.46, 0.02, 0.64], [0, 0.6, -1], SELF), { lead: hand([0.28, 0.18, 0.12], [-0.4, 1, 0], [0, 0, 1]) }),
  teiS: single(["teisho-uchi"], 0, hand([0.5, 0.03, 0.46], [0, 0.5, -1], [1, 0, 0], [-0.2, 0, 1]), { lead: { ...hikite(1, 0), open: true } }),
  teiF: {
    hanmi: 0,
    end: { lead: hand([0.42, 0.05, 0.42], [0, 1, -0.4], [0, -1, 0]), other: hand([0.42, -0.07, 0.42], [0, -1, -0.4], [0, 1, 0]) },
    prepare: { lead: hand([0.14, 0.5, 0.42], [-0.2, 1, 0], AWAY) },
    shows: ["teisho-uchi"],
  },
  /** Os dois punhos golpeiam para trás. */
  hasB: { hanmi: 0, end: both(fist([-0.24, 0.24, 0.06], [-0.6, 1, 0], [0, -1, 0])), prepare: both(fist([0.12, 0.44, 0.2], [0, 1, 0], SELF)), shows: ["ippon-ken-zuki", "tettsui-uchi"] },
  kenH: { hanmi: 0, end: both(fist([0.4, 0.08, 0.36], [0, 1, -0.2], DOWN)), prepare: both(fist([0.12, 0.54, 0.5], [0, 1, -0.2], DOWN)), shows: ["ippon-ken-zuki"] },
  /** O punho direito coberto pela outra mão. */
  cov: { hanmi: 0, end: { lead: fist([0.32, 0.03, 0.5], [0, 1, -0.7], SELF), other: hand([0.34, -0.03, 0.51], [0, -1, -0.7], SELF) }, prepare: {}, shows: ["jotai-sonomama"] },
  hipsC: { hanmi: 0, end: both(fist([0.09, 0.2, 0.08], [-0.2, 1, 0], SELF)), prepare: both(hand([0.24, 0.12, 0.84], [0.2, 1, 0], AWAY)), shows: ["koshi-gamae"] },
  josh: { hanmi: 0, end: both(hand([0.26, 0.16, 0.68], [0.1, 1, -0.5], SELF)), prepare: both(hand([0.28, 0.05, 0.5], [0, 1, -0.6], SELF)), shows: ["kakiwake-uke"] },
  shutoK: single(["shuto-uchi"], 0, hand([0.12, 0.66, 0.44], [0.2, 0, -1], DOWN), { lead: hand([0.15, -0.14, 0.6], [0.6, 1, 0], SELF) }),
  gedB: { hanmi: 0, end: both(fist([0.28, 0.24, 0], [-0.2, 1, 0], SELF)), prepare: {}, shows: ["gedan-barai"] },
  zukiJ: single(["choku-zuki", "oi-zuki"], 0, fist([0.46, 0, 0.62], [0, 0.6, -1], DOWN), { lead: hikite(1, 0) }),
  /** Mão aberta à frente, com o dorso da outra sob o cotovelo. */
  ryu: {
    hanmi: 0,
    end: { lead: hand([0.46, 0.18, 0.44], [0, 0.4, -1], [0.5, 0.6, -0.4]), other: hand([0.32, 0.06, 0.28], [0, -1, -0.3], DOWN) },
    prepare: { lead: hand([0.42, -0.14, 0.3], [0, 0.8, -0.8], [0, 0, 1]), other: hand([0.28, 0.02, 0.3], [0, -1, -0.3], DOWN) },
    shows: ["ryuun-no-uke"],
  },
  /** Uma mão desce à frente e a outra recua, com a palma para cima. */
  kosaG: {
    hanmi: 45,
    end: { lead: hand([0.42, 0.14, 0.08], [-0.2, 1, -0.2], [0.3, -0.4, -1]), other: hand([-0.04, -0.3, 0.32], [-1, -0.5, 0], [0, 0, 1]) },
    prepare: { lead: hand([0.28, 0.04, 0.46], [0.2, 1, -0.4], DOWN) },
    shows: ["shuto-uke"],
  },
  /** As duas mãos abertas descem para o lado indicado. */
  moG: {
    hanmi: 0,
    end: { lead: hand([0.14, 0.42, 0.04], [0, 1, 0.2], [-0.4, 0.4, -1]), other: hand([0.28, 0.14, 0.14], [0.2, -1, 0], DOWN) },
    prepare: { lead: hand([0.18, -0.12, 0.52], [0.8, 0.6, -0.3], SELF), other: hand([0.2, -0.34, 0.2], [0, -1, 0], DOWN) },
    shows: ["gedan-barai"],
  },
  moF: {
    hanmi: 0,
    end: { lead: fist([0.16, 0.4, 0.06], [0, 1, 0.2], [0, 0, 1]), other: fist([0.26, 0.14, 0.14], [0.2, -1, 0], DOWN) },
    prepare: {},
    shows: ["uchi-otoshi"],
  },
  /** As mãos agarram à frente, uma acima da outra. */
  boA: { hanmi: 0, end: { lead: hand([0.42, 0.04, 0.56], [0, 1, -0.6], DOWN), other: hand([0.42, -0.04, 0.36], [0, -1, -0.6], [0, 0, 1]) }, prepare: {}, shows: ["bo-uke"] },
  ushG: {
    hanmi: -45,
    end: { lead: fist([-0.34, 0.32, 0.12], [-0.2, 1, 0], DOWN), other: fist([0.2, 0.1, 0.4], [0.4, -1, 0], SELF) },
    prepare: { lead: fist([0.2, -0.06, 0.5], [0.8, 1, 0], SELF) },
    shows: ["gedan-barai"],
  },
  nobi: { hanmi: 0, end: both(fist([0.48, 0.09, 0.44], [0, 0.8, -1], DOWN)), prepare: {}, shows: ["choku-zuki"] },
  seiR: { hanmi: 0, end: both(hand([0.44, 0.08, 0.26], [0, 0.6, -1], [0.3, -1, 0.2])), prepare: both(hand([0.2, 0.26, 0.3], [-0.4, 1, 0], AWAY)), shows: ["seiryuto-uchi"] },
  heiko: { hanmi: 0, end: both(fist([0.48, 0.07, 0.42], [0, 0.8, -1], [0, -1, 0])), prepare: both(fist([0.16, 0.16, 0.2], [-0.4, 1, 0], SELF)), shows: ["choku-zuki"] },
  /** Uma mão com o pulso dobrado, no alto, e a outra sob o cotovelo. */
  kei: {
    hanmi: 20,
    end: { lead: hand([0.38, 0.17, 0.52], [0, 0.3, -1], [0.2, 0, -1]), other: hand([0.3, 0.08, 0.28], [0, -1, -0.3], DOWN) },
    prepare: { lead: hand([0.26, -0.18, 0.12], [0.2, 1, 0], DOWN) },
    shows: ["keito-uke"],
  },
  keiN: {
    hanmi: 0,
    end: { lead: hand([0.14, 0.24, 0.56], [-0.6, 1, 0], [0.2, 0, -1]), other: hand([0.44, -0.04, 0.1], [0, -1, -0.2], DOWN) },
    prepare: { other: hand([0.3, 0, 0.44], [0, -1, -0.4], DOWN) },
    shows: ["nagashi-uke"],
  },
  /** Ippon-nukite com a outra mão junto ao cotovelo. */
  ipp: {
    hanmi: 0,
    end: { lead: hand([0.5, 0.02, 0.4], [0, 0.6, -1], DOWN), other: hand([0.28, 0.02, 0.32], [0, -1, -0.4], DOWN) },
    prepare: { lead: hand([0.2, 0.12, 0.34], [-0.6, 1, -0.2], DOWN) },
    shows: ["ippon-nukite"],
  },
  ipD: { hanmi: 0, end: both(hand([0.46, 0.1, 0.2], [0, 0.7, -0.9], [0, 0, 1])), prepare: both(hand([0.22, 0.2, 0.42], [-0.4, 1, -0.4], [0, 0, 1])), shows: ["ippon-nukite"] },
  washD: single(["washide-uchi"], 0, hand([0.44, 0.03, 0.44], [0, 1, -0.4], DOWN), { lead: hand([0.22, 0.12, 0.92], [0.2, 1, 0], DOWN) }),
  washU: single(["washide-uchi"], 0, hand([0.42, 0.03, 0.66], [0, 1, -0.6], [0.4, 0, 1]), { lead: hand([0.4, 0.06, 0.34], [0, 1, -0.4], [0, 0, 1]) }),
  empiK: {
    hanmi: 40,
    end: { lead: fist([0.14, 0.14, 0.72], [1, 0.2, -0.1], [0, -1, 0]), other: fist([-0.26, -0.32, 0.06], [-0.3, -1, 0], DOWN) },
    prepare: { lead: fist([0.26, 0.16, 0.36], [0, 1, -0.4], SELF) },
    shows: ["empi-uchi"],
  },
  nukS: single(["nukite"], 0, hand([0.5, 0, 0.42], [0, 0.6, -1], [0, -1, 0]), { lead: { ...hikite(1, 0), open: true } }),
  /** As mãos apoiam no chão durante o chute. */
  yukaA: { hanmi: -25, end: { lead: hand([0.36, 0.36, 0.39], [-0.5, 0.7, 0], [0, 1, 0]), other: hand([0.2, 0.26, 0.27], [0.2, -1, 0.4], [0, -1, 0]) }, prepare: {}, shows: ["mawashi-geri"] },
  handsD: { hanmi: 0, end: both(hand([0.43, 0.2, 0.36], [0, 1, -0.5], AWAY)), prepare: {}, shows: [] },
  /** As mãos junto ao peito durante o giro no ar, e depois no chão. */
  floorW: { hanmi: 0, end: both(hand([0.43, 0.2, 0.42], [0, 1, -0.5], AWAY)), prepare: both(hand([0.24, 0.1, 0.36], [-0.2, 1, -0.5], SELF)), shows: ["mikazuki-geri"] },
  // Seiyunchin e Suparinpei
  /** Yama-uke do Gōjū-ryū: as mãos sobem abertas e se juntam em ponta à frente do peito. */
  yamaF: YAMAF,
  yamaFN: facing(-40, YAMAF),
  /** As mesmas mãos em ponta, depois de um círculo amplo dos cotovelos por cima. */
  yamaR: { hanmi: 0, end: both(hand([0.27, 0.07, 0.46], [-0.1, 1, -0.4], SELF, [0.05, -0.35, 1])), prepare: both(hand([0.22, 0.2, 0.86], [0.2, 1, 0], SELF)), shows: ["yama-uke"] },
  /** As mãos sobem juntas, dorso com dorso, até o queixo. */
  backs: BACKS,
  backsN: facing(-40, BACKS),
  sidesG: { hanmi: 0, end: both(fist([0.12, 0.44, 0.04], [-0.2, 1, 0], SELF)), prepare: both(fist([0.3, -0.05, 0.3], [0, 1, -0.4], SELF)), shows: ["gedan-barai"] },
  /** Mão em concha para cima, com a outra aberta junto ao quadril. */
  scoop: SCOOP,
  scoopN: facing(-40, SCOOP),
  /** Kake-uke: a mão gira e prende por fora, com a palma para a frente. */
  hook: HOOK,
  hookN: facing(-40, HOOK),
  /** Kake-uke com o punho no quadril. */
  hookF: single(["kake-uke"], 0, hand([0.42, 0.2, 0.44], [0, 0.6, -1], [1, 0.2, -0.3], [0.5, 0.3, 1]), { lead: hand([0.3, -0.12, 0.3], [0.2, 1, -0.4], SELF) }),
  /** A outra mão puxa junto ao peito, e a da técnica entra por baixo, com a palma para cima. */
  nukU: NUKU,
  nukUN: facing(40, NUKU),
  /** Punho apoiado na palma da outra mão, junto ao peito e no soco. */
  propC: { hanmi: 0, end: { lead: fist([0.2, 0.06, 0.32], [-0.6, 1, -0.2], [0, 0, 1]), other: hand([0.2, -0.05, 0.27], [-0.2, -1, -0.2], [0, 0, 1]) }, prepare: {}, shows: [] },
  propZ: { hanmi: 0, end: { lead: fist([0.46, 0.01, 0.36], [0, 0.6, -1], DOWN), other: hand([0.38, -0.05, 0.36], [0, -1, -0.5], [0.8, 0.6, 0]) }, prepare: {}, shows: ["choku-zuki"] },
  /** Hojo-uke: o antebraço defende, com a palma da outra mão apoiada junto ao pulso. */
  hojo: {
    hanmi: 20,
    end: { lead: fist([0.46, 0.13, 0.46], [0, 0.4, -1], SELF), other: hand([0.38, 0.04, 0.42], [0, -1, -0.5], [0.6, 0.8, 0]) },
    prepare: { lead: fist([0.2, -0.12, 0.24], [0.2, 1, 0], SELF), other: hand([0.16, -0.16, 0.24], [0, -1, 0], [0.4, 0.8, 0]) },
    shows: ["morote-uke"],
  },
  /** Uma mão empurra para baixo, ao lado do joelho, e a outra protege a cabeça. */
  hara: {
    hanmi: 0,
    end: { lead: hand([0.16, 0.42, 0.06], [-0.2, 0.6, 0.6], DOWN), other: hand([0.2, 0.02, 0.76], [0.2, -1, 0.1], AWAY, [0, 1, 0.15]) },
    prepare: { lead: hand([0.24, 0.08, 0.62], [0, 1, -0.3], SELF), other: hand([0.28, -0.08, 0.5], [0, -1, -0.3], AWAY) },
    shows: ["gedan-barai"],
  },
  /** Punho alto à frente do rosto, com a palma da outra mão junto ao cotovelo. */
  hojoJ: {
    hanmi: 10,
    end: { lead: fist([0.36, 0.08, 0.62], [0.3, 0.3, -1], SELF), other: hand([0.27, 0, 0.34], [0, -1, -0.3], [0.5, 0.4, 0.8]) },
    prepare: { lead: fist([0.2, 0.18, 0.2], [-0.4, 1, 0], [0, 0, 1]) },
    shows: ["morote-uke"],
  },
  hojoU: {
    hanmi: 10,
    end: { lead: fist([0.42, 0.08, 0.6], [0.1, 0.4, -1], SELF), other: hand([0.27, -0.02, 0.38], [0, -1, -0.4], [0.4, 1, 0], [0.4, 0.2, 1]) },
    prepare: { lead: fist([0.18, 0.06, 0.6], [0.8, 0.7, 0], SELF) },
    shows: ["uraken-uchi"],
  },
  /** Os braços cruzados antes de girar: um punho baixo, o outro junto ao ombro contrário. */
  kosP: { hanmi: 0, end: { lead: fist([0.26, -0.08, 0.08], [0.2, 1, 0], SELF), other: fist([0.22, 0.12, 0.54], [0.4, -1, -0.3], SELF) }, prepare: {}, shows: [] },
  /** Soco subindo, uraken e gedan-barai, os três para o lado. */
  ageS: single(["age-zuki"], 0, fist([0.14, 0.42, 0.62], [0, 0.6, -1], [-0.3, -1, 0]), { lead: fist([0.1, 0.24, 0.12], [-1, 0.4, 0], [0, 0, 1]) }),
  uraL: single(["uraken-uchi"], 0, fist([0.1, 0.68, 0.53], [0.2, 0.2, -1], [0.3, -1, 0.3])),
  // Gekisai Dai Ichi, Seishan e Pinan Nidan do Wadō
  /** Awase-zuki: os dois punhos saem juntos, o de baixo com a palma para cima. */
  awaseZ: {
    hanmi: 0,
    end: { lead: fist([0.42, 0.06, 0.24], [0, 0.4, -1], [0, 0, 1]), other: fist([0.47, -0.06, 0.46], [0, -0.7, -0.8], DOWN) },
    prepare: both(hikite(1, 0)),
    shows: ["choku-zuki"],
  },
  /** Os punhos juntos: à frente do corpo, na garganta com os cotovelos altos e à frente da faixa. */
  fistsM: { hanmi: 0, end: both(fist([0.24, 0.05, 0.3], [0, 1, 0], SELF)), prepare: {}, shows: ["osae-uke"] },
  fistsH: { hanmi: 0, end: both(fist([0.2, 0.05, 0.58], [0.1, 1, 0.3], DOWN)), prepare: {}, shows: ["osae-uke"] },
  fistsL: { hanmi: 0, end: both(fist([0.28, 0.05, 0.04], [0, 1, 0.2], SELF)), prepare: {}, shows: ["osae-uke"] },
  /** A mão que agarrou recolhe ao quadril, e a outra fica em defesa baixa. */
  pullG: { hanmi: 0, end: { lead: hikite(1, 0), other: hand([0.3, -0.24, 0], [-0.2, -1, 0], SELF) }, prepare: {}, shows: ["tsukami-uke"] },
  /** As duas palmas para cima, uma sobre a outra, à frente do peito. */
  palmsU: { hanmi: 20, end: { lead: hand([0.46, 0.02, 0.36], [0, 1, -0.8], [0, 0, 1]), other: hand([0.42, 0.02, 0.29], [0, -1, -0.6], [0, 0, 1]) }, prepare: {}, shows: ["shuto-uke"] },
  /** Shutō baixo para o lado, em shiko-dachi. */
  shutoGS: {
    hanmi: 0,
    end: { lead: hand([0.14, 0.5, 0.12], [0.1, 0.8, -0.6], [0.6, 0, -0.8]), other: hand([0.17, -0.02, 0.26], [-0.7, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: hand([0.14, -0.14, 0.5], [1, 0.4, -0.4], SELF) },
    shows: ["shuto-uke"],
  },
  /** Cotovelo à frente e cotovelo atrás, ao mesmo tempo. */
  empiW: {
    hanmi: 35,
    end: { lead: fist([0.2, -0.1, 0.44], [1, 0.4, 0.1], DOWN), other: fist([-0.02, -0.24, 0.22], [-1, -0.4, 0], [0, 0, 1]) },
    prepare: { lead: fist([0.2, -0.1, 0.36], [0, 1, 0], DOWN), other: fist([0.24, 0.12, 0.42], [0.3, -1, 0], DOWN) },
    shows: ["empi-uchi"],
  },
  /** Um braço fica em uchi-uke enquanto o outro recolhe ao quadril ou soca. */
  uchiK: single(["kakiwake-uke"], 0, fist([0.38, 0.2, 0.46], [0.1, 0.4, -1], SELF)),
  uchiZ: { hanmi: 0, end: { lead: fist([0.49, 0, 0.4], [0, 0.6, -1], DOWN), other: fist([0.38, -0.2, 0.46], [0.1, -0.4, -1], SELF) }, prepare: { lead: hikite(1, 0) }, shows: ["choku-zuki"] },
  uchiR: { hanmi: 0, end: both(fist([0.38, 0.2, 0.46], [0.1, 0.4, -1], SELF)), prepare: { lead: fist([0.32, -0.1, 0.3], [0.1, 1, -0.4], DOWN) }, shows: ["uchi-uke"] },
  /** Soco curto, que para ao lado do outro punho, à frente do peito. */
  zukiC: { hanmi: 0, end: both(fist([0.32, 0.1, 0.38], [0, 1, -0.5], DOWN)), prepare: { lead: hikite(1, 0) }, shows: ["choku-zuki"] },
  /** As duas palmas empurram para os lados, com os braços estendidos. */
  wings: { hanmi: 0, end: both(hand([0.06, 0.64, 0.43], [-0.2, 0.2, -1], [0, 1, 0], [0, 0.1, 1])), prepare: both(hand([0.24, 0.05, 0.6], [0.2, 1, -0.6], SELF)), shows: ["teisho-uke"] },
  /** A palma desce, e o outro punho recolhe alto, junto ao peito. */
  drop: {
    hanmi: 0,
    end: { lead: hand([0.38, 0.1, 0.06], [-0.1, 1, -0.2], DOWN), other: fist([0, -0.23, 0.36], [-1, -0.5, 0.1], DOWN) },
    prepare: { lead: hand([0.32, 0.1, 0.5], [0, 1, -0.4], DOWN) },
    shows: ["teisho-uke"],
  },
  /** Soco baixo com a junta do dedo médio, antes de virar o corpo. */
  kenL: single([], 0, fist([0.38, 0.06, 0.12], [0, 1, -0.4], DOWN), { lead: fist([0.16, 0.14, 0.52], [0.2, 1, 0], DOWN) }),
  tettG: { hanmi: 0, end: both(fist([0.12, 0.44, 0.04], [-0.2, 1, 0], [0, -1, -0.3])), prepare: both(fist([0.28, -0.04, 0.4], [0, 1, -0.3], SELF)), shows: ["tettsui-uchi"] },
  uchiL: single(["uchi-uke"], 0, fist([0.3, 0.36, 0.46], [0, 0.7, -1], [-0.6, -0.6, 0]), { lead: fist([0.16, -0.14, 0.2], [0.4, 1, 0], DOWN) }),
  /** Uma palma apara por baixo, voltada para cima, e a outra pressiona. */
  scoopP: {
    hanmi: 0,
    end: { lead: hand([0.38, 0.16, 0.4], [0, 0.7, -1], [0, 0, 1]), other: hand([0.32, -0.16, 0.06], [-0.1, -1, 0], DOWN) },
    prepare: { lead: hand([0.3, 0.1, 0.12], [0, 1, -0.2], [0, 0, 1]), other: hand([0.3, -0.1, 0.46], [0, -1, -0.4], DOWN) },
    shows: ["sukui-uke"],
  },
  hookP: { hanmi: 0, end: { lead: hand([0.38, 0.22, 0.46], [0, 0.6, -1], [1, 0.2, -0.3], [0.5, 0.3, 1]), other: hand([0.32, -0.16, 0.06], [-0.1, -1, 0], DOWN) }, prepare: {}, shows: ["kake-uke"] },
  /** Cotovelada para o lado, com a outra mão sobre o punho. */
  empiY: {
    hanmi: 0,
    end: { lead: fist([0.2, 0.02, 0.44], [0.1, 1, 0.1], DOWN), other: hand([0.23, -0.05, 0.45], [0.1, -1, -0.1], [-0.2, 1, 0]) },
    prepare: { lead: fist([0.22, -0.12, 0.3], [0.2, 1, 0], DOWN), other: hand([0.22, -0.2, 0.3], [0, -1, 0], [0, 1, 0]) },
    shows: ["empi-uchi"],
  },
  /** Uraken para o lado, com a outra mão apoiada sob o cotovelo. */
  uraY: {
    hanmi: 0,
    end: { lead: fist([0.18, 0.4, 0.62], [0.2, 0.5, -1], [-0.2, -1, 0]), other: hand([0.22, 0.14, 0.38], [0.2, -1, 0], DOWN) },
    prepare: { lead: fist([0.2, 0.02, 0.56], [0.2, 1, 0], SELF) },
    shows: ["uraken-uchi"],
  },
  /** Kake-uke para a diagonal, com a outra mão aberta no quadril. */
  hookD: {
    hanmi: 0,
    end: { lead: hand([0.32, 0.38, 0.44], [0, 0.8, -1], [0.8, 0.8, -0.3], [0.3, 0.4, 1]), other: hand([0.08, -0.21, 0.17], [-1, -0.2, 0], DOWN) },
    prepare: { lead: hand([0.28, -0.06, 0.4], [0.2, 1, -0.4], SELF) },
    shows: ["kake-uke"],
  },
  /** Nukite na horizontal para a diagonal do outro lado, com a mão de apoio. */
  nukH: {
    hanmi: 20,
    end: { lead: hand([0.38, -0.3, 0.42], [0.2, 0.8, -0.6], DOWN), other: hand([0.3, -0.36, 0.36], [0, -1, -0.5], [0, 0, 1]) },
    prepare: { lead: hand([0.08, 0.21, 0.17], [-1, 0.2, 0], DOWN) },
    shows: ["nukite"],
  },
  /** Koken-uke: o dorso do pulso sobe, com os dedos caídos; a outra mão fica dobrada mais abaixo. */
  koken: {
    hanmi: 0,
    end: { lead: hand([0.32, 0.3, 0.6], [0, 1, -0.6], [-0.4, -0.3, -0.6], [0.3, 0.2, -1]), other: hand([0.28, 0.04, 0.28], [-0.1, -1, -0.1], [-0.6, 0, -0.4], [0.3, 0.2, -1]) },
    prepare: { lead: hand([0.28, 0.1, 0.14], [0, 1, 0], DOWN, [0.4, 0, -1]), other: hand([0.24, -0.08, 0.08], [0, -1, 0], DOWN, [0.4, 0, -1]) },
    shows: ["koken-uke"],
  },
} as const satisfies Record<string, Technique>;

export type ArmsName = keyof typeof ARMS;

/** Técnicas em que os braços continuam como estavam. */
export const HOLD_SHOWS: readonly string[] = ["jotai-sonomama", "kao-muki", "mae-geri", "ashi-gake"];
