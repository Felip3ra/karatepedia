import { parseCue } from "./kata-choreography";
import { planCues, type KataMotion } from "./kata-motion";
import { ARMS, STANCES } from "./kata-poses";

/**
 * O boneco nas páginas de técnica: uma sequência curta, na linguagem de kata-choreography, que faz a técnica dos
 * dois lados e volta ao yoi, para tocar em repetição. Quando a técnica tem mais de uma forma, cada uma tem o seu nome.
 */
type Demo = readonly string[] | Readonly<Record<string, readonly string[]>>;

const GUARD = "guard/L zen/L L N";
const STEP = "gedan/L zen/L L N";
const KIBA = "waist/R kiba/R R N";

const DEMOS: Readonly<Record<string, Demo>> = {
  // Bases
  "zenkutsu-dachi": ["waist/L zen/L L N", "waist/R zen/R R N"],
  "kokutsu-dachi": ["waist/L kok/L L N", "waist/R kok/R R N"],
  "kiba-dachi": [KIBA],
  "shiko-dachi": ["waist/R shiko/R R N"],
  "fudo-dachi": ["waist/L fud/L L N", "waist/R fud/R R N"],
  "hangetsu-dachi": ["~waist/L han/L L N", "~waist/R han/R R N"],
  "sanchin-dachi": ["~waist/R san/R R N", "~waist/L san/L L N"],
  "neko-ashi-dachi": ["waist/L neko/L L N", "waist/R neko/R R N"],
  "renoji-dachi": ["waist/L reno/L L N", "waist/R reno/R R N"],
  "kosa-dachi": [STEP, "waist/R kosa/R T:N0.9 N"],
  "hiza-dachi": ["waist/L knee/L L N"],
  "kata-ashi-dachi": ["waist/L crane/L L N", "waist/L hachi/L L N", "waist/R crane/R R N"],
  "heisoku-dachi": ["yoi/L heis/L L N"],
  "musubi-dachi": ["yoi/L musu/L L N"],
  "hachiji-dachi": ["yoi/L heis/L L N", "yoi/L hachi/L L N"],

  // Chutes
  "mae-geri": {
    "À altura do tronco": [GUARD, "= mae/R R N", "guard/R zen/R R N", "= mae/L L N", GUARD],
    "À altura do rosto": [GUARD, "= maeJ/R R N", "guard/R zen/R R N", "= maeJ/L L N", GUARD],
  },
  "mawashi-geri": [GUARD, "= mawa/R R N", "guard/R zen/R R N", "= mawa/L L N", GUARD],
  "mikazuki-geri": [GUARD, "target/R mika/R R N", "guard/R zen/R R N", "target/L mika/L L N", GUARD],
  "ushiro-geri": [GUARD, "= ushi/R R N:SE", "guard/L zen/L R N"],
  "hiza-geri": [GUARD, "pull/R hiza/R R N", "guard/R zen/R R N", "pull/L hiza/L L N", GUARD],
  "yoko-geri-keage": [
    "waist/R heis/R R N", "koshi/L crane/R R N:E", "kickU/R keage/R R N:E",
    "waist/R heis/R R N", "koshi/R crane/L L N:W", "kickU/L keage/L L N:W", "waist/L heis/L L N",
  ],
  "yoko-geri-kekomi": [
    "waist/R heis/R R N", "koshi/L crane/R R N:E", "koshi/L kekomiC/R R N:E",
    "waist/R heis/R R N", "koshi/R crane/L L N:W", "koshi/R kekomiC/L L N:W", "waist/L heis/L L N",
  ],
  "ashi-gake": ["keitoM/R neko/R R N", "= nekoG/L L N", "= nekoG/R R N"],

  // Posturas
  "gedan-kensei": [KIBA, "kensei/R kiba/R 0 N:E", "kensei/L kiba/L 0 N:W"],
  "jotai-sonomama": ["koshi/L kiba/R R N:E", "= cross/L L N:E", "= kiba/R R N:E"],
  "kao-muki": [KIBA, "= kiba/L 0 N:W", "= kiba/R 0 N:E", "= kiba/R 0 N"],
  "koshi-gamae": ["koshi/R hachi/R 0 N", "koshi/L hachi/L 0 N"],
  "suihei-kamae": ["suihei/R hachi/R 0 N"],

  // Socos
  "choku-zuki": ["zuki/L hachi/L 0 N", "zuki/R hachi/R 0 N", "zuki/L hachi/L 0 N"],
  "oi-zuki": [STEP, "zuki/R zen/R R N", "zuki/L zen/L L N"],
  "gyaku-zuki": [STEP, "zuki/R zen/L 0 N", "zuki/L zen/R R N"],
  "kizami-zuki": [GUARD, "kiz/L zen/L S:N0.12 N", "guard/L zen/L S:S0.12 N"],
  "kagi-zuki": [KIBA, "kagi/R kiba/R 0 N:W", "kagi/L kiba/L 0 N:E"],
  "yoko-zuki": [KIBA, "side/R kiba/R 0 N:E", "side/L kiba/L 0 N:W"],
  "yama-zuki": ["koshi/L heis/R R N", "yama/R zen/R R N", "koshi/R heis/L L N", "yama/L zen/L L N"],
  tsukiage: [STEP, "upper/R zen/L 0 N", "upper/L zen/R R N"],
  "age-zuki": [STEP, "ageZ/R zen/L 0 N", "ageZ/L zen/R R N"],
  "ura-zuki": [STEP, "ura/R zen/L 0 N", "ura/L zen/R R N"],
  "ippon-ken-zuki": ["kenC/R san/R R N + kenZ/R san/R 0 N"],
  nukite: [STEP, "nukite/R zen/R R N", "nukite/L zen/L L N"],

  // Golpes
  "empi-uchi": {
    "À frente": [STEP, "empiM/R zen/L 0 N", "empiM/L zen/R R N"],
    "Para cima": [STEP, "empiUp/R zen/L 0 N", "empiUp/L zen/R R N"],
    "Para o lado": [KIBA, "empiS/R kiba/R 0 N:E", "empiS/L kiba/L 0 N:W"],
  },
  "gedan-furisute": [KIBA, "gedanM/R kiba/R 0 N:E", "sute/R kiba/R 0 N:E", "gedanM/L kiba/L 0 N:W", "sute/L kiba/L 0 N:W"],
  "shuto-uchi": {
    "De fora para dentro": [STEP, "shutoU/R zen/L 0 N", "shutoU/L zen/R R N"],
    "Para o lado": [KIBA, "shutoK/R kiba/R 0 N:E", "shutoK/L kiba/L 0 N:W"],
  },
  "tettsui-uchi": {
    "De cima para baixo": [STEP, "tettsui/R zen/R R N", "tettsui/L zen/L L N"],
    "Para o lado": [KIBA, "tettsuiS/R kiba/R 0 N:E", "tettsuiS/L kiba/L 0 N:W"],
  },
  "uchi-otoshi": [KIBA, "uchiF/R kiba/R 0 N", "otoshi/R kiba/R 0 N", "uchiF/L kiba/L 0 N", "otoshi/L kiba/L 0 N"],
  "uraken-uchi": {
    "À frente": [STEP, "uraF/R zen/R R N", "uraF/L zen/L L N"],
    "Para o lado": [KIBA, "uraS/R kiba/R 0 N:E", "uraS/L kiba/L 0 N:W"],
  },
  "zenwan-hineri": [STEP, "zuki/R zen/R R N", "hineri/R zen/R 0 N", "zuki/L zen/L L N", "hineri/L zen/L 0 N"],
  "haito-uchi": [STEP, "haitoF/R zen/L 0 N", "haitoF/L zen/R R N"],
  "teisho-uchi": {
    "Com uma mão": [STEP, "teiS/R zen/L 0 N", "teiS/L zen/R R N"],
    "Com as duas": [STEP, "teishoZ/R zen/R R N", "teishoZ/L zen/L L N"],
  },
  "ippon-nukite": ["keitoM/R neko/R R N", "ipN/R neko/R 0 N + keitoR/R neko/R 0 N", "keitoM/L neko/L L N", "ipN/L neko/L 0 N + keitoR/L neko/L 0 N"],
  "nihon-nukite": [STEP, "niN/L zen/R R N", "niN/R zen/L L N"],
  "seiryuto-uchi": ["keitoM/R neko/R R N", "seiR/R neko/R S:N0.25 N"],
  "washide-uchi": {
    "De cima para baixo": [STEP, "washD/R zen/R R N"],
    "De baixo para cima": [STEP, "washU/R zen/R R N"],
  },

  // Defesas
  "age-uke": [STEP, "age/R zen/R R N", "age/L zen/L L N"],
  "gedan-barai": ["gedan/L zen/L L N", "gedan/R zen/R R N", "gedan/L zen/L L N"],
  "soto-uke": [STEP, "soto/R zen/R R N", "soto/L zen/L L N"],
  "uchi-uke": [STEP, "uchi/R zen/R R N", "uchi/L zen/L L N"],
  "shuto-uke": ["shuto/L kok/L L N", "shuto/R kok/R R N", "shuto/L kok/L L N"],
  "morote-uke": ["morote/L kok/L L N", "morote/R kok/R R N", "morote/L kok/L L N"],
  "haiwan-uke": ["haiwan/L kok/L L N", "haiwan/R kok/R R N"],
  "haishu-uke": [KIBA, "haishu/R kiba/R 0 N:E", "haishu/L kiba/L 0 N:W"],
  "juji-uke": {
    "Para baixo": [STEP, "juji/R zen/R R N", "juji/L zen/L L N"],
    "Para o alto": [STEP, "jujiH/R zen/R R N", "jujiH/L zen/L L N"],
  },
  "kakiwake-uke": ["kaki/L kok/L L N", "kaki/R kok/R R N"],
  "manji-uke": ["manji/L kok/L L N", "manji/R kok/R R N"],
  "nagashi-uke": [GUARD, "nagP/R zen/L 0 N", "nagP/L zen/R R N"],
  "nami-gaeshi": ["waist/R kiba/R R N:W", "nami/L kiba/L L^ N:W", "nami/R kiba/R R^ N:E"],
  "osae-uke": [STEP, "osaeR/R zen/R R N", "osaeR/L zen/L L N"],
  "oshi-uke": [KIBA, "gedanM/R kiba/R 0 N:E", "gedanM/L kiba/L 0 N:W"],
  "sokumen-uke": [KIBA, "sokumen/R kiba/R 0 N:E", "sokumen/L kiba/L 0 N:W"],
  "sukui-uke": ["waist/R heis/R R N", "sukui/R kutsuW/R R N", "sukui/L kutsuW/L 0 N"],
  "tsukami-uke": [KIBA, "tsukamiS/R kiba/R 0 N:E", "tsukamiS/L kiba/L 0 N:W"],
  "teisho-uke": {
    "À frente": [STEP, "teishoF/R zen/L 0 N", "teishoF/L zen/R R N"],
    "Para o lado": [KIBA, "teisho/R kiba/R 0 N:E", "teisho/L kiba/L 0 N:W"],
  },
  "koko-uke": [KIBA, "koko/R kiba/R 0 N:E", "koko/L kiba/L 0 N:W"],
  "awase-uke": ["awase/L kok/R R N", "awase/R kok/L L N"],
  "bo-uke": [STEP, "bo/R zen/R R N", "bo/L zen/L L N"],
  "hasami-uke": ["hasU/R half/R R N", "hasU/L half/L L N"],
  "keito-uke": ["keitoB/L zen/L L N", "keitoB/R zen/R R N"],
  "haito-uke": [KIBA, "haitoU/R kiba/R 0 N:E", "haitoU/L kiba/L 0 N:W"],
  "ryuun-no-uke": ["~ryu/R kok/R R N", "~ryu/L kok/L L N"],
  "mawashi-uke": ["~mawaK/L san/R R N + teishoM/R san/R 0 N", "~mawaK/R san/L L N + teishoM/L san/L 0 N"],
  "kake-uke": ["hookF/R san/R R N", "hookF/L san/L L N"],
  "yama-uke": ["yamaR/R neko/R R N", "yamaR/L neko/L L N"],
  "koken-uke": ["koken/R shiko/R R N:E", "koken/L shiko/L 0 N:W"],
};

/** Nos chutes, a técnica é da perna: a base em que o boneco está na hora do golpe. */
const KICKS: Readonly<Record<string, string>> = {
  mae: "mae-geri",
  maeJ: "mae-geri",
  mawa: "mawashi-geri",
  mika: "mikazuki-geri",
  ushi: "ushiro-geri",
  hiza: "hiza-geri",
  keage: "yoko-geri-keage",
  kekomiC: "yoko-geri-kekomi",
  nekoG: "ashi-gake",
};

export interface TechniqueDemo {
  /** A forma da técnica; nulo quando só há uma. */
  readonly label: string | null;
  readonly motion: KataMotion;
  /** Em cada movimento, o braço ou a perna que faz a técnica; nulo na preparação e na volta. */
  readonly limbs: readonly (string | null)[];
}

const isPlain = (demo: Demo): demo is readonly string[] => Array.isArray(demo);

/** As demonstrações da técnica, começando e terminando em yoi; vazio se ela não tem boneco. */
export function demosOf(slug: string): readonly TechniqueDemo[] {
  const demo = DEMOS[slug];
  if (!demo) return [];
  const variants: readonly (readonly [string | null, readonly string[]])[] = isPlain(demo) ? [[null, demo]] : Object.entries(demo);
  return variants.map(([label, texts]) => {
    const cues = texts.map(parseCue);
    const legs = Object.values(KICKS).includes(slug);
    const last = cues[cues.length - 1];
    // Para voltar ao yoi, sobe o pé que está no ar ou, com os dois no chão, o de trás.
    const back = "path" in STANCES[last.stance] === (last.foot === "left") ? "L" : "R";
    const limbs = cues.map((cue) => {
      const kick = KICKS[cue.stance];
      if (kick === slug) return `perna ${cue.foot === "left" ? "esquerda" : "direita"}`;
      const shows: readonly string[] = cue.arms ? ARMS[cue.arms.name].shows : [];
      return !legs && cue.arms && shows.includes(slug) ? `lado ${cue.arms.side === "left" ? "esquerdo" : "direito"}` : null;
    });
    return { label, motion: planCues([...cues, parseCue(`yoi/${back} hachi/${back} ${back} N`)]), limbs: [null, ...limbs, null] };
  });
}

export const DEMONSTRATED_TECHNIQUES: readonly string[] = Object.keys(DEMOS);
