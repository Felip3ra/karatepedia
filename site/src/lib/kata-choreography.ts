import type { Direction } from "@/domain/katas/kata";
import type { ArmsName, StanceName } from "./kata-poses";

/**
 * A coreografia do boneco: o que a sequência da kata não diz por si só, como a perna da frente, o pé que se
 * desloca e a direção do corpo quando ele não está virado para onde se olha.
 *
 * Um texto por movimento: "braços/lado base/pé desloca corpo[:olhar][giro]"
 * - braços: nome em kata-poses (ou "=" para manter), com o lado que faz a técnica;
 * - base: com o pé da frente, o que cruza ou o que chuta;
 * - desloca: L, R, 0 (os pés só giram no lugar), S:N0.4 (desliza os dois pés), T:N0.9 (avança num
 *   impulso, com o outro pé puxado atrás), J:S1.2 (salto) ou K:S1.3 (salto com dois chutes, nidan-geri).
 *   Com ^ no fim, o pé sobe antes de pisar (nami-gaeshi, fumikomi alto);
 * Dois tempos de um mesmo movimento são separados por " + ".
 * - giro: > pela direita ou < pela esquerda; sem sinal, pelo caminho mais curto.
 */
const KATAS: Readonly<Record<string, readonly string[]>> = {
  "heian-shodan": [
    "gedan/L zen/L L W", "zuki/R zen/R R W", "gedan/R zen/R R E>", "tettsui/R zen/R R E", "zuki/L zen/L L E",
    "gedan/L zen/L L N", "age/R zen/R R N", "age/L zen/L L N", "age/R zen/R R N",
    "gedan/L zen/L L E<", "zuki/R zen/R R E", "gedan/R zen/R R W>", "zuki/L zen/L L W",
    "gedan/L zen/L L S", "zuki/R zen/R R S", "zuki/L zen/L L S", "zuki/R zen/R R S",
    "shuto/L kok/L L W<", "shuto/R kok/R R NW", "shuto/R kok/R R E", "shuto/L kok/L L NE",
  ],
  "heian-nidan": [
    "haiwan/L kok/L L W", "tettsuiN/R kok/L 0 W", "jab/L kok/L 0 W", "haiwan/R kok/R 0 E>", "tettsuiN/L kok/R 0 E", "jab/R kok/R 0 E",
    "kickU/R keage/R R E:S", "shuto/L kok/L R N", "shuto/R kok/R R N", "shuto/L kok/L L N", "nukite/R zen/R R N",
    "shuto/L kok/L L E<", "shuto/R kok/R R SE", "shuto/R kok/R R W", "shuto/L kok/L L SW",
    "uchi/R zen/L L S", "= mae/R R S", "zuki/L zen/R R S", "uchi/L zen/R 0 S", "= mae/L L S", "zuki/R zen/L L S", "morote/R zen/R R S",
    "gedan/L zen/L L W<", "ageO/L zen/L 0 W + age/R zen/R R NW", "gedan/R zen/R R E", "age/L zen/L L NE",
  ],
  "heian-sandan": [
    "uchi/L kok/L L W", "uchiGedan/R heis/R R W", "uchiGedan/L heis/L 0 W", "uchi/R kok/R R E>", "uchiGedan/L heis/L L E", "uchiGedan/R heis/R 0 E",
    "morote/L kok/L L N", "nukite/R zen/R R N", "tettsuiS/L kiba/L L E:N<", "zuki/R zen/R R N",
    "hips/R heis/L L S<", "empiS/R kiba/R R^ E:S", "uraS/R kiba/R 0 E:S", "empiS/L kiba/L L^ W:S>", "uraS/L kiba/L 0 W:S", "empiS/R kiba/R R^ E:S<", "uraS/R kiba/R 0 E:S",
    "haishu/R kiba/R 0 E:S + zuki/L zen/L L S", "over/R kiba/R S:S0.6 N<", "over/L kiba/L S:E0.35 N",
  ],
  "heian-yondan": [
    "haiwanO/L kok/L L W", "haiwanO/R kok/R 0 E>", "juji/R zen/L L N", "morote/R kok/R R N",
    "koshi/R crane/L L N:W", "kickU/L keage/L L N:W", "empiM/R zen/L L W", "koshi/L crane/R R N:E", "kickU/R keage/R R N:E", "empiM/L zen/R R E",
    "shutoU/R zen/L L N", "= maeJ/R R N", "uraF/R kosa/R T:N0.9 N",
    "kaki/R kok/L L SE<", "= maeJ/R R SE", "zuki/R zen/R R SE", "zuki/L zen/R 0 SE", "kaki/R kok/R R SW>", "= maeJ/L L SW", "zuki/L zen/L L SW", "zuki/R zen/L 0 SW",
    "morote/L kok/L L S<", "morote/R kok/R R S", "morote/L kok/L L S", "pull/R hiza/R R S", "shuto/L kok/L R N<", "shuto/R kok/R R N",
  ],
  "heian-godan": [
    "uchi/L kok/L L W", "zuki/R kok/L 0 W", "kagi/L heis/L L N:E", "uchi/R kok/R R E", "zuki/L kok/R 0 E", "kagi/R heis/R R N:W",
    "morote/R kok/R R N", "juji/R zen/L L N", "jujiH/R zen/L 0 N", "press/R zen/L 0 N", "zuki/L zen/L 0 N", "zuki/R zen/R R N",
    "gedanS/R kiba/R R^ E:S<", "haishu/L kiba/L 0 E:N", "target/R mika/R R N", "empiM/R kiba/R R W:N", "morote/R kosa/R L N", "rising/R reno/L L S<",
    "juji/R kosa/R J:S1.2 E<", "morote/R zen/R R S>", "shutoL/R zen/L L N< + manji/L kok/L 0 N", "manjiS/L heis/L L E:N", "shutoL/L zen/R R N< + manji/R kok/R 0 N",
  ],
  "bassai-dai": [
    "morote/R kosa/R T:N1.2 N", "uchi/L zen/L L S<", "uchi/R zen/L 0 S", "soto/L zen/R 0 N>", "uchi/R zen/R 0 N", "sukui/R heis/R R E + soto/R zen/R R E", "uchi/L zen/R 0 E",
    "koshi/R hachi/R R N", "tate/L hachi/L 0 N", "zuki/R hachi/R 0 N", "uchi/R kutsu/R 0 N", "zuki/L hachi/L 0 N", "uchi/L kutsu/L 0 N",
    "shuto/R kok/R R N", "shuto/L kok/L L N", "shuto/R kok/R R N", "shuto/L kok/L R N", "tsukamiB/R zen/L 0 N", "koshi/R kekomi/R R W:N",
    "shuto/L kok/L R S", "shuto/R kok/R R S", "ageB/R heis/R R S", "hasami/R zen/R R S", "zuki/R zen/R S:S0.4 S", "shutoL/R zen/L L N< + manjiS/L heis/L L E:N",
    "gedanS/R kiba/R R^ W:N<", "haishu/L kiba/L 0 W:S", "target/R mika/R R S + empiM/R kiba/R R E:S<", "gedanM/R kiba/R 0 E:S", "gedanM/L kiba/L 0 E:N", "gedanM/R kiba/R 0 E:S",
    "koshi/L zen/R R S>", "yama/L zen/R 0 S", "koshi/R heis/R R S", "yama/R zen/L L S", "koshi/L heis/L L S", "yama/L zen/R R S",
    "sukui/R kutsuW/R L N<", "sukui/L kutsuW/L 0 N", "shuto/R kok/R R NE", "= kok/R R SE:NE", "shuto/L kok/L R NW<",
  ],
  "kanku-dai": [
    "sky/R hachi/R 0 N", "skyDown/R hachi/R 0 N", "haiwanK/L kok/L L W", "haiwanK/R kok/R 0 E>", "tate/L hachi/L L N",
    "zuki/R hachi/R 0 N", "uchi/R kutsu/R 0 N", "zuki/L hachi/L 0 N", "uchi/L kutsu/L 0 N", "koshi/L crane/R R E:S", "kickU/R keage/R R E:S",
    "shuto/L kok/L R N", "shuto/R kok/R R N", "shuto/L kok/L L N", "nukite/R zen/R R N",
    "shutoU/R zen/L 0 S<", "= maeJ/R R S", "manji/L kok/L R N<", "shutoL/R zen/L 0 N", "gedan/L reno/L L N",
    "shutoU/R zen/L L N", "= maeJ/R R N", "manji/L kok/L R S<", "shutoL/R zen/L 0 S", "gedan/L reno/L L S",
    "koshi/R crane/L L S:E", "kickU/L keage/L L S:E", "empiM/R zen/L L E", "koshi/L crane/R R S:W", "kickU/R keage/R R S:W", "empiM/L zen/R R W",
    "shuto/L kok/L L E<", "shuto/R kok/R R SE", "shuto/R kok/R R W>", "shuto/L kok/L L SW",
    "shutoU/R zen/L L S", "= maeJ/R R S", "uraF/R kosa/R T:S1.1 S", "uchi/R zen/R L S", "zuki/L zen/R 0 S", "zuki/R zen/R 0 S",
    "uraZ/R hiza/R R N<", "floor/R fuse/R R N", "shutoG/L kok/L L S<", "shuto/R kok/R R S",
    "uchi/L zen/L L W<", "zuki/R zen/L 0 W", "uchi/R zen/R R E>", "zuki/L zen/R 0 E", "zuki/R zen/R 0 E",
    "koshi/L crane/R R E:S", "kickU/R keage/R R E:S", "shuto/L kok/L R N<", "nukite/R zen/R R N",
    "uraS/L kiba/L L E:N<", "tettsuiS/L kiba/L S:N0.4 E:N", "empiX/R kiba/R 0 E:N", "koshi/L kiba/L 0 E:S", "gedanS/R kiba/R 0 E:S",
    "furi/L kiba/L L^ W:S>", "down/R kiba/R 0 W:S", "jujiH/R hachi/R R W", "= zen/R L S>", "jujiC/R zen/R 0 S", "uraF/R zen/R K:S1.3 S",
  ],
  "tekki-shodan": [
    "= cross/L L N:E", "haishu/R kiba/R R^ N:E", "empiX/L kiba/L 0 N:E", "koshi/R kiba/R 0 N:W", "gedanS/L kiba/L 0 N:W", "kagi/R kiba/R 0 N:W",
    "= cross/R R N:W", "uchiF/R kiba/L L^ N:W", "uraT/L kiba/L 0 N:W", "= kiba/L 0 N:W", "nami/L kiba/L L^ N:W", "= kiba/R 0 N:E", "namiX/L kiba/R R^ N:E",
    "koshi/R kiba/R 0 N:W", "double/L kiba/L 0 N:W", "haishu/L kiba/L 0 N:W", "empiX/R kiba/R 0 N:W", "koshi/L kiba/L 0 N:E", "gedanS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E",
    "= cross/L L N:E", "uchiF/L kiba/R R^ N:E", "uraT/R kiba/R 0 N:E", "= kiba/R 0 N:E", "nami/R kiba/R R^ N:E", "= kiba/L 0 N:W", "namiX/R kiba/L L^ N:W",
    "koshi/L kiba/L 0 N:E", "double/R kiba/R 0 N:E",
  ],
  "tekki-nidan": [
    "suihei/R cross/L L N:E", "sokumen/R kiba/R R^ N:E", "kensei/R cross/L L N:E", "gedanM/R kiba/R R N:E",
    "suihei/L heis/R R N:W", "sokumen/L kiba/L L^ N:W", "kensei/L cross/R R N:W", "gedanM/L kiba/L L N:W",
    "koshi/L kiba/L 0 N:E", "uchiS/R kiba/R 0 N:E", "empiM/R kiba/R R^ N:E", "tsukamiS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E",
    "= cross/L L N:E", "uchiF/L kiba/R R^ N:E", "uraT/R kiba/R 0 N:E",
    "koshi/R kiba/R 0 N:W", "uchiS/L kiba/L 0 N:W", "empiM/L kiba/L L^ N:W", "tsukamiS/L kiba/L 0 N:W", "kagi/R kiba/R 0 N:W",
    "= cross/R R N:W", "uchiF/R kiba/L L^ N:W", "uraT/L kiba/L 0 N:W",
  ],
  "tekki-sandan": [
    "uchiF/L kiba/R R N", "uchiGedan/R kiba/R 0 N", "otoshi/R kiba/R 0 N", "nagashi/R kiba/R 0 N", "uraT/R kiba/R 0 N", "koshi/R kiba/R 0 N", "zuki/R kiba/R 0 N", "hineri/R kiba/R 0 N:E",
    "= cross/L L N:E", "gedanM/R kiba/R R^ N:E", "sute/R kiba/R 0 N:E", "koshi/R kiba/R 0 N", "zuki/R kiba/R 0 N",
    "uchiGedan/R kiba/R 0 N", "uchiGedan/L kiba/L 0 N", "uraT/L kiba/L 0 N", "= kiba/L 0 N:W",
    "= cross/R R N:W", "kensei/L kiba/L L^ N", "otoshi/L kiba/L 0 N", "nagashi/L kiba/L 0 N", "uraT/L kiba/L 0 N", "koshi/L kiba/L 0 N", "zuki/L kiba/L 0 N", "hineri/L kiba/L 0 N:W",
    "= cross/R R N:W", "gedanM/L kiba/L L^ N:W", "sute/L kiba/L 0 N:W", "koshi/L kiba/L 0 N", "zuki/L kiba/L 0 N",
    "tsukamiS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E", "= cross/L L N:E", "uchiF/L kiba/R R^ N", "uchiGedan/R kiba/R 0 N", "uraT/R kiba/R 0 N",
  ],
};

export type Side = "left" | "right";

export interface Cue {
  /** Nulo mantém os braços como estavam. */
  readonly arms: { readonly name: ArmsName; readonly side: Side } | null;
  readonly stance: StanceName;
  readonly foot: Side;
  readonly moves: Side | "none" | { readonly kind: "slide" | "lunge" | "jump" | "doubleKick"; readonly toward: Direction; readonly distance: number };
  /** O pé sobe antes de pisar. */
  readonly raise: boolean;
  readonly body: Direction;
  readonly gaze: Direction;
  readonly turn: "right" | "left" | "shortest";
  /** O primeiro tempo, quando o movimento tem dois. */
  readonly first?: Cue;
}

const sideOf = (letter: string): Side => (letter === "L" ? "left" : "right");

const TRAVEL = { S: "slide", T: "lunge", J: "jump", K: "doubleKick" } as const;

function parse(text: string): Cue {
  const [opening, closing] = text.split(" + ");
  return closing ? { ...parseBeat(closing), first: parseBeat(opening) } : parseBeat(text);
}

function parseBeat(text: string): Cue {
  const [arms, stance, move, heading] = text.split(" ");
  const [armsName, armsSide] = arms.split("/");
  const [stanceName, foot] = stance.split("/");
  const travel = /^([STJK]):([NESW]+)([\d.]+)/.exec(move);
  const [body, gaze = body] = heading.replace(/[<>]$/, "").split(":");
  return {
    arms: armsName === "=" ? null : { name: armsName as ArmsName, side: sideOf(armsSide) },
    stance: stanceName as StanceName,
    foot: sideOf(foot),
    moves: travel
      ? { kind: TRAVEL[travel[1] as keyof typeof TRAVEL], toward: travel[2] as Direction, distance: Number(travel[3]) }
      : move.startsWith("0")
        ? "none"
        : sideOf(move[0]),
    raise: move.endsWith("^"),
    body: body as Direction,
    gaze: gaze as Direction,
    turn: heading.endsWith(">") ? "right" : heading.endsWith("<") ? "left" : "shortest",
  };
}

/** A coreografia da kata, ou nulo se ela ainda não tem boneco. */
export function choreographyOf(kataSlug: string): readonly Cue[] | null {
  return KATAS[kataSlug]?.map(parse) ?? null;
}

export const ANIMATED_KATAS: readonly string[] = Object.keys(KATAS);
