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
 *   impulso, com o outro pé puxado atrás), J:S1.2 (salto), K:S1.3 (salto com dois chutes, nidan-geri) ou
 *   W:S0.7 (salto com giro completo, ushiro-geri no ar e queda sobre as mãos, na Unsu).
 *   Com ^ no fim, o pé sobe antes de pisar (nami-gaeshi, fumikomi alto);
 * Os tempos de um mesmo movimento são separados por " + ". No começo do texto, ~ marca um movimento lento e
 * ! um que emenda no seguinte, sem pausa; ~ antes do segundo tempo deixa lento só dali em diante.
 *
 * O ritmo vem das fontes. Lento é o que as notas da sequência dizem ser lento (Best Karate e as fontes citadas em
 * cada kata). Emendam: os socos seguidos na mesma base (ren-zuki), porque o manual técnico da JKA pede as combinações
 * numa só respiração; as combinações que André Bertel descreve nas Heian Nidan, Sandan e Godan; e a Tekki Sandan,
 * feita quase toda sem pausa.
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
    "!haiwan/L kok/L L W", "!tettsuiN/R kok/L 0 W", "jab/L kok/L 0 W", "!haiwan/R kok/R 0 E>", "!tettsuiN/L kok/R 0 E", "jab/R kok/R 0 E",
    "kickU/R keage/R R E:S", "shuto/L kok/L R N", "shuto/R kok/R R N", "shuto/L kok/L L N", "nukite/R zen/R R N",
    "shuto/L kok/L L E<", "shuto/R kok/R R SE", "shuto/R kok/R R W", "shuto/L kok/L L SW",
    "uchi/R zen/L L S", "= mae/R R S", "zuki/L zen/R R S", "uchi/L zen/R 0 S", "= mae/L L S", "zuki/R zen/L L S", "morote/R zen/R R S",
    "gedan/L zen/L L W<", "ageO/L zen/L 0 W + age/R zen/R R NW", "gedan/R zen/R R E", "age/L zen/L L NE",
  ],
  "heian-sandan": [
    "uchi/L kok/L L W", "uchiGedan/R heis/R R W", "uchiGedan/L heis/L 0 W", "uchi/R kok/R R E>", "uchiGedan/L heis/L L E", "uchiGedan/R heis/R 0 E",
    "morote/L kok/L L N", "!nukite/R zen/R R N", "tettsuiS/L kiba/L L E:N<", "zuki/R zen/R R N",
    "~hips/R heis/L L S<", "empiS/R kiba/R R^ E:S", "uraS/R kiba/R 0 E:S", "empiS/L kiba/L L^ W:S>", "uraS/L kiba/L 0 W:S", "empiS/R kiba/R R^ E:S<", "uraS/R kiba/R 0 E:S",
    "haishu/R kiba/R 0 E:S + zuki/L zen/L L S", "over/R kiba/R S:S0.6 N<", "over/L kiba/L S:E0.35 N",
  ],
  "heian-yondan": [
    "~haiwanO/L kok/L L W", "~haiwanO/R kok/R 0 E>", "juji/R zen/L L N", "morote/R kok/R R N",
    "koshi/R crane/L L N:W", "kickU/L keage/L L N:W", "empiM/R zen/L L W", "koshi/L crane/R R N:E", "kickU/R keage/R R N:E", "empiM/L zen/R R E",
    "shutoU/R zen/L L N", "= maeJ/R R N", "uraF/R kosa/R T:N0.9 N",
    "~kaki/R kok/L L SE<", "= maeJ/R R SE", "!zuki/R zen/R R SE", "zuki/L zen/R 0 SE", "~kaki/R kok/R R SW>", "= maeJ/L L SW", "!zuki/L zen/L L SW", "zuki/R zen/L 0 SW",
    "morote/L kok/L L S<", "morote/R kok/R R S", "morote/L kok/L L S", "pull/R hiza/R R S", "shuto/L kok/L R N<", "shuto/R kok/R R N",
  ],
  "heian-godan": [
    "uchi/L kok/L L W", "zuki/R kok/L 0 W", "~kagi/L heis/L L N:E", "uchi/R kok/R R E", "zuki/L kok/R 0 E", "~kagi/R heis/R R N:W",
    "morote/R kok/R R N", "juji/R zen/L L N", "jujiH/R zen/L 0 N", "!press/R zen/L 0 N", "!zuki/L zen/L 0 N", "zuki/R zen/R R N",
    "gedanS/R kiba/R R^ E:S<", "~haishu/L kiba/L 0 E:N", "target/R mika/R R N", "empiM/R kiba/R R W:N", "morote/R kosa/R L N", "rising/R reno/L L S<",
    "juji/R kosa/R J:S1.2 E<", "morote/R zen/R R S>", "shutoL/R zen/L L N< + manji/L kok/L 0 N", "~manjiS/L heis/L L E:N", "shutoL/L zen/R R N< + manji/R kok/R 0 N",
  ],
  "bassai-dai": [
    "morote/R kosa/R T:N1.2 N", "uchi/L zen/L L S<", "uchi/R zen/L 0 S", "soto/L zen/R 0 N>", "uchi/R zen/R 0 N", "sukui/R heis/R R E + soto/R zen/R R E", "uchi/L zen/R 0 E",
    "koshi/R hachi/R R N", "~tate/L hachi/L 0 N", "zuki/R hachi/R 0 N", "uchi/R kutsu/R 0 N", "zuki/L hachi/L 0 N", "uchi/L kutsu/L 0 N",
    "shuto/R kok/R R N", "shuto/L kok/L L N", "shuto/R kok/R R N", "shuto/L kok/L R N", "~tsukamiB/R zen/L 0 N", "koshi/R kekomi/R R W:N",
    "shuto/L kok/L R S", "shuto/R kok/R R S", "ageB/R heis/R R S", "hasami/R zen/R R S", "zuki/R zen/R S:S0.4 S", "shutoL/R zen/L L N< + ~manjiS/L heis/L L E:N",
    "gedanS/R kiba/R R^ W:N<", "~haishu/L kiba/L 0 W:S", "target/R mika/R R S + empiM/R kiba/R R E:S<", "gedanM/R kiba/R 0 E:S", "gedanM/L kiba/L 0 E:N", "gedanM/R kiba/R 0 E:S",
    "koshi/L zen/R R S>", "yama/L zen/R 0 S", "~koshi/R heis/R R S", "yama/R zen/L L S", "~koshi/L heis/L L S", "yama/L zen/R R S",
    "sukui/R kutsuW/R L N<", "sukui/L kutsuW/L 0 N", "shuto/R kok/R R NE", "~= kok/R R SE:NE", "shuto/L kok/L R NW<",
  ],
  "kanku-dai": [
    "~sky/R hachi/R 0 N", "~skyDown/R hachi/R 0 N", "haiwanK/L kok/L L W", "haiwanK/R kok/R 0 E>", "~tate/L hachi/L L N",
    "zuki/R hachi/R 0 N", "uchi/R kutsu/R 0 N", "zuki/L hachi/L 0 N", "uchi/L kutsu/L 0 N", "koshi/L crane/R R E:S", "kickU/R keage/R R E:S",
    "shuto/L kok/L R N", "shuto/R kok/R R N", "shuto/L kok/L L N", "nukite/R zen/R R N",
    "shutoU/R zen/L 0 S<", "= maeJ/R R S", "manji/L kok/L R N<", "shutoL/R zen/L 0 N", "~gedan/L reno/L L N",
    "shutoU/R zen/L L N", "= maeJ/R R N", "manji/L kok/L R S<", "shutoL/R zen/L 0 S", "~gedan/L reno/L L S",
    "koshi/R crane/L L S:E", "kickU/L keage/L L S:E", "empiM/R zen/L L E", "koshi/L crane/R R S:W", "kickU/R keage/R R S:W", "empiM/L zen/R R W",
    "shuto/L kok/L L E<", "shuto/R kok/R R SE", "shuto/R kok/R R W>", "shuto/L kok/L L SW",
    "shutoU/R zen/L L S", "= maeJ/R R S", "uraF/R kosa/R T:S1.1 S", "uchi/R zen/R L S", "!zuki/L zen/R 0 S", "zuki/R zen/R 0 S",
    "uraZ/R hiza/R R N<", "floor/R fuse/R R N", "shutoG/L kok/L L S<", "shuto/R kok/R R S",
    "uchi/L zen/L L W<", "zuki/R zen/L 0 W", "uchi/R zen/R R E>", "!zuki/L zen/R 0 E", "zuki/R zen/R 0 E",
    "koshi/L crane/R R E:S", "kickU/R keage/R R E:S", "shuto/L kok/L R N<", "nukite/R zen/R R N",
    "uraS/L kiba/L L E:N<", "tettsuiS/L kiba/L S:N0.4 E:N", "empiX/R kiba/R 0 E:N", "koshi/L kiba/L 0 E:S", "gedanS/R kiba/R 0 E:S",
    "furi/L kiba/L L^ W:S>", "down/R kiba/R 0 W:S", "jujiH/R hachi/R R W", "= zen/R L S>", "~jujiC/R zen/R 0 S", "uraF/R zen/R K:S1.3 S",
  ],
  "tekki-shodan": [
    "= cross/L L N:E", "haishu/R kiba/R R^ N:E", "empiX/L kiba/L 0 N:E", "koshi/R kiba/R 0 N:W", "gedanS/L kiba/L 0 N:W", "kagi/R kiba/R 0 N:W",
    "~= cross/R R N:W", "uchiF/R kiba/L L^ N:W", "uraT/L kiba/L 0 N:W", "= kiba/L 0 N:W", "nami/L kiba/L L^ N:W", "= kiba/R 0 N:E", "namiX/L kiba/R R^ N:E",
    "koshi/R kiba/R 0 N:W", "double/L kiba/L 0 N:W", "~haishu/L kiba/L 0 N:W", "empiX/R kiba/R 0 N:W", "koshi/L kiba/L 0 N:E", "gedanS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E",
    "~= cross/L L N:E", "uchiF/L kiba/R R^ N:E", "uraT/R kiba/R 0 N:E", "= kiba/R 0 N:E", "nami/R kiba/R R^ N:E", "= kiba/L 0 N:W", "namiX/R kiba/L L^ N:W",
    "koshi/L kiba/L 0 N:E", "double/R kiba/R 0 N:E",
  ],
  "tekki-nidan": [
    "~suihei/R cross/L L N:E", "sokumen/R kiba/R R^ N:E", "kensei/R cross/L L N:E", "gedanM/R kiba/R R N:E",
    "~suihei/L heis/R R N:W", "sokumen/L kiba/L L^ N:W", "kensei/L cross/R R N:W", "gedanM/L kiba/L L N:W",
    "koshi/L kiba/L 0 N:E", "uchiS/R kiba/R 0 N:E", "empiM/R kiba/R R^ N:E", "~tsukamiS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E",
    "~= cross/L L N:E", "uchiF/L kiba/R R^ N:E", "uraT/R kiba/R 0 N:E",
    "koshi/R kiba/R 0 N:W", "uchiS/L kiba/L 0 N:W", "empiM/L kiba/L L^ N:W", "~tsukamiS/L kiba/L 0 N:W", "kagi/R kiba/R 0 N:W",
    "~= cross/R R N:W", "uchiF/R kiba/L L^ N:W", "uraT/L kiba/L 0 N:W",
  ],
  "tekki-sandan": [
    "!uchiF/L kiba/R R N", "!uchiGedan/R kiba/R 0 N", "!otoshi/R kiba/R 0 N", "!nagashi/R kiba/R 0 N", "!uraT/R kiba/R 0 N", "!koshi/R kiba/R 0 N", "!zuki/R kiba/R 0 N", "hineri/R kiba/R 0 N:E",
    "~= cross/L L N:E", "!gedanM/R kiba/R R^ N:E", "!sute/R kiba/R 0 N:E", "!koshi/R kiba/R 0 N", "!zuki/R kiba/R 0 N",
    "!uchiGedan/R kiba/R 0 N", "!uchiGedan/L kiba/L 0 N", "uraT/L kiba/L 0 N", "= kiba/L 0 N:W",
    "~= cross/R R N:W", "!kensei/L kiba/L L^ N", "!otoshi/L kiba/L 0 N", "!nagashi/L kiba/L 0 N", "!uraT/L kiba/L 0 N", "!koshi/L kiba/L 0 N", "!zuki/L kiba/L 0 N", "hineri/L kiba/L 0 N:W",
    "~= cross/R R N:W", "!gedanM/L kiba/L L^ N:W", "!sute/L kiba/L 0 N:W", "!koshi/L kiba/L 0 N", "zuki/L kiba/L 0 N",
    "~tsukamiS/R kiba/R 0 N:E", "kagi/L kiba/L 0 N:E", "~= cross/L L N:E", "!uchiF/L kiba/R R^ N", "!uchiGedan/R kiba/R 0 N", "uraT/R kiba/R 0 N",
  ],
  "jion": [
    "uchiGedan/R zen/R L N", "~kaki/R zen/L L NW", "= mae/R R NW", "!zuki/R zen/R R NW", "!zuki/L zen/R 0 NW", "zuki/R zen/R 0 NW", "~kaki/R zen/R R NE>",
    "= mae/L L NE", "!zuki/L zen/L L NE", "!zuki/R zen/L 0 NE", "zuki/L zen/L 0 NE", "age/L zen/L L N", "zuki/R zen/L 0 N", "age/R zen/R R N",
    "zuki/L zen/R 0 N", "age/L zen/L L N", "zuki/R zen/R R N", "manji/L kok/L L E<", "kagi/R kiba/L S:E0.35 S:E", "manji/R kok/R 0 W",
    "kagi/L kiba/R S:W0.35 S:W", "gedan/L zen/L L S", "teisho/R kiba/R R E:S", "teisho/L kiba/L L W:S", "teisho/R kiba/R R E:S", "manji/L kok/L L W<",
    "moroteS/L heis/L R N:W", "manji/R kok/R R E", "moroteS/R heis/R L N:E", "~sides/R heis/R 0 N", "juji/R kosa/R T:N0.9 N", "sides/R zen/R L N",
    "kaki/R zen/L L N", "jujiF/R zen/R R N", "uraJ/R zen/R 0 N", "tsukiN/L zen/R 0 N", "uraT/R zen/R 0 N", "uchi/L zen/L L E<", "zuki/R zen/R R E",
    "uchi/R zen/R R W>", "zuki/L zen/L L W", "gedan/L zen/L L S<", "otoshiS/R kiba/R R^ E:S", "otoshiS/L kiba/L L^ W:S", "otoshiS/R kiba/R R^ E:S",
    "~yumi/L kiba/L L N:W<", "yumi/R kiba/R S:E0.35 N:E",
  ],
  "jitte": [
    "~tekubi/R zen/R L N", "~teishoD/L zen/L L NW", "osaeA/L zen/L 0 NW", "haitoS/R kiba/R S:E0.35 N:E", "teisho/R kiba/R R W:N", "teisho/L kiba/L L E:N",
    "teisho/R kiba/R R W:N", "jujiF/R cross/R R W:S", "sides/R kiba/L L W:S", "yamaK/L kiba/L S:S0.45 W:S", "yamaK/L kiba/L L^ E:N>",
    "yamaK/R kiba/R R^ W:N<", "yamaK/L kiba/L L^ E:N>", "~sides/R hachi/R S:N0.01 E", "shutoJ/R zen/R R S>", "bo/L zen/R 0 S",
    "~boUp/L craneB/L L S + bo/R zen/L L S", "boUp/R craneB/R R S + bo/L zen/R R S", "manji/L kok/L L W<", "manji/R kok/R 0 E", "age/L zen/L L N",
    "age/R zen/R R N", "age/L zen/L L S<", "age/R zen/R R S",
  ],
  "empi": [
    "gedanS/R knee/L L NW:N", "koshi/L hachi/R R N", "gedan/R zen/R R E", "kagi/L kiba/L L N", "gedan/L zen/L L N", "ageZ/R zen/L 0 N",
    "dropZ/L kosa/R T:N1.2 N", "gedanS/R gyaku/R L W:N<", "gedan/L zen/L L S<", "ageZ/R zen/L 0 S", "dropZ/L kosa/R T:S1.2 S", "gedanS/R gyaku/R L E:S<",
    "gedan/L zen/L L N<", "~haishuJ/L kiba/L L^ N:W", "empiM/R craneB/R R W", "~tate/L kiba/R R N", "!zuki/R kiba/R 0 N", "zuki/L kiba/L 0 N",
    "gedan/L zen/L L W", "ageZ/R zen/L 0 W", "shuto/R kok/R R W", "= heis/R R W + shuto/L kok/L L W", "zuki/R kok/L 0 W", "shuto/R kok/R R W",
    "gedan/L zen/L L E<", "ageZ/R zen/L 0 E", "dropZ/L kosa/R T:E1.2 E", "gedanS/R gyaku/R L N:E<", "gedan/L zen/L L W<", "~teishoF/R zen/L 0 W",
    "~teishoD/R zen/R R N", "~teishoD/L zen/L L N", "~teishoD/R zen/R R N", "gedan/R kok/R S:N0.3 N", "koko/R kiba/R S:N0.3 W:N", "shuto/R kok/R J:N0.5 N<",
    "shuto/L kok/L R N",
  ],
  "hangetsu": [
    "~uchi/L han/L L N", "~zuki/R han/L 0 N", "~uchi/R han/R R N", "~zuki/L han/R 0 N", "~uchi/L han/L L N", "~zuki/R han/L 0 N", "~kenC/R han/L 0 N",
    "~kenZ/R han/L 0 N", "~yamaO/R han/L 0 N", "~sidesO/R han/L 0 N", "uchiO/R han/L R S<", "~kake/R han/L 0 S", "uchiO/L han/R R S", "~kake/L han/R 0 S",
    "uchiO/R han/L L S", "~kake/R han/L 0 S", "uchi/R han/R R W>", "!zuki/L han/R 0 W", "zuki/R han/R 0 W", "uchi/L han/L L E<", "!zuki/R han/L 0 E",
    "zuki/L han/L 0 E", "uchi/R han/R R S>", "!zuki/L han/R 0 S", "zuki/R han/R 0 S", "~uraH/L kok/L L^ N<", "~= kosa/L R N", "kataUe/L mae/L L N",
    "gedan/L han/L L N", "zuki/R han/L 0 N", "age/L han/L 0 N", "~uraH/R kok/R R^ S>", "~= kosa/R L S", "kataUe/R mae/R R S", "gedan/R han/R R S",
    "zuki/L han/R 0 S", "age/R han/R 0 S", "~uraH/L kok/L L^ N<", "target/R mika/R R N", "zukiG/R han/L R N", "~teishoA/R neko/L S:S0.15 N",
  ],
  "gankaku": [
    "awase/R kok/L R N", "press/R kok/L 0 N", "!zuki/L kok/L 0 N", "zuki/R kok/L 0 N", "gedanS/R kiba/R R^ E:S<", "jujiH/R zen/L L N", "~jujiC/R zen/L 0 N",
    "juji/R zen/L K:N1.2 N", "juji/R zen/L L S>", "gedanK/R kok/R R N>", "shutoG/L kok/L L N", "~kakiO/R zen/R R N", "~kakiO/R kiba/L L W<",
    "~sides/R hachi/R S:N0.01 W", "manji/L kok/L L S", "manji/R kok/R R S", "manji/L kok/L L N<", "juji/R knee/L R W", "~kaki/R kiba/R R W",
    "~sides/R hachi/R S:N0.01 W", "hips/R hachi/R 0 W", "hipsT/R kutsu/R 0 W", "hipsT/L kutsu/L 0 W", "~kaki/R kosa/R L E>", "~manjiS/L craneB/L L E:N",
    "~koshi/R craneB/L 0 E:N", "kickU/L keage/L L E:N", "= zen/L L N + zuki/R zen/R R N", "~manjiS/R craneB/R R W:N<", "~koshi/L craneB/R 0 W:N",
    "kickU/R keage/R R W:N", "sokuZ/L kiba/R R W:N", "~manjiS/L craneB/L L W:S", "~koshi/R craneB/L 0 W:S", "kickU/L keage/L L W:S", "sokuZ/R kiba/L L W:S",
    "shutoS/R kiba/R 0 W:N", "empiUp/L zen/R R N", "koshi/L zen/R 0 N", "koshi/R craneB/L L W:S>", "kickU/L keage/L L W:S",
    "= zen/L L S + zuki/R zen/R R S",
  ],
  "bassai-sho": [
    "awase/R kosa/R T:N1.1 N", "boK/L kok/L L S< + ~suiB/L kok/L 0 S", "sukui/R heis/R R E> + gedan/R heis/R 0 E", "boK/L kok/L L E + ~suiB/L kok/L 0 E",
    "koshi/L heis/L L N:E", "kickH/R keage/R R N:E", "~tate/L kiba/R R N", "!zuki/R kiba/R 0 N", "zuki/L kiba/L 0 N", "manji/L kok/L 0 W",
    "manji/R kok/R 0 E", "shuto/R kok/R R N", "shuto/L kok/L L N", "shuto/R kok/R R N", "shuto/L kok/L R N", "~tsukamiB/R zen/L 0 N",
    "koshi/R kekomi/R R W:N", "kaki/L kok/L R S", "uraB/L kok/L S:S0.25 S", "soto/R crane/R R S + morZ/R kiba/R R E:S", "tettsuiS/L kiba/L 0 E:N",
    "zuki/R zen/R R N", "soto/R crane/R R S< + morZ/R kiba/R R E:S", "soto/L crane/L L S + morZ/L kiba/L L W:S",
    "soto/R crane/R R S + morZ/R kiba/R R E:S", "~tsukN/L neko/L L NW<", "~= cross/L L NW:NE + tsukN/R neko/R R NE",
  ],
  "kanku-sho": [
    "morote/L kok/L L W", "morote/R kok/R 0 E", "morote/L kok/L L N", "zuki/R zen/R R N + hineri/R zen/R 0 N", "zuki/L zen/L L N + hineri/L zen/L 0 N",
    "zuki/R zen/R R N", "~tsukamiB/R zen/L L S<", "kickP/R mae/R R S", "uraF/R kosa/R T:S0.9 S", "uchi/R zen/R L S", "!zuki/L zen/R 0 S",
    "zuki/R zen/R 0 S", "manji/L kok/L L N<", "~gedan/L reno/L L N", "~tsukamiB/R zen/L L N", "kickP/R mae/R R N", "uraF/R kosa/R T:N0.9 N",
    "uchi/R zen/R L N", "!zuki/L zen/R 0 N", "zuki/R zen/R 0 N", "manji/L kok/L L S<", "~gedan/L reno/L L S", "manji/L kok/L L E",
    "morZ/L kiba/L S:E0.35 S:E", "manji/R kok/R 0 W", "morZ/R kiba/R S:W0.35 S:W", "~boK/R kok/R R S + boP/R kok/R S:S0.25 S", "shuto/R kok/R J:S0.3 S<",
    "koshi/R crane/L L S:E", "kickU/L keage/L L S:E", "empiM/R zen/L L E", "koshi/L crane/R R S:W", "kickU/R keage/R R S:W", "empiM/L zen/R R W",
    "~tsukamiB/R zen/L L S", "kickP/R mae/R R S", "uraF/R kosa/R T:S0.9 S", "uchi/R zen/R L S", "!zuki/L zen/R 0 S", "zuki/R zen/R 0 S",
    "~haishuJ/L gyaku/L 0 E:N + floor/R fuse/R J:S0.4 S<", "shutoG/L kok/L L S", "shuto/R kok/R R S", "uchi/L zen/L L W<", "zuki/R zen/R R W",
    "uchi/R zen/R R E>", "zuki/L zen/L L E",
  ],
  "sochin": [
    "~muso/R fud/R R N", "~tate/R fud/L L N", "!zuki/L fud/L 0 N", "zuki/R fud/L 0 N", "manji/L kok/L L W", "muso/R fud/R R W", "~tate/R fud/L L W",
    "!zuki/L fud/L 0 W", "zuki/R fud/L 0 W", "manji/L kok/L L E<", "muso/R fud/R R E", "~tate/R fud/L L E", "!zuki/L fud/L 0 E", "zuki/R fud/L 0 E",
    "koshi/R crane/L L N:W", "kickU/L keage/L L N:W", "empiM/R fud/L L W", "koshi/L crane/R R N:E", "kickU/R keage/R R N:E", "empiM/L fud/R R E",
    "shuto/R kok/R R W>", "shuto/L kok/L L SW", "shuto/L kok/L L E<", "shuto/R kok/R R SE", "shuto/R kok/R R S", "shuto/L kok/L L S",
    "nukite/R kok/L S:S0.2 S", "= mae/L L S + uraN/L mae/R R S", "uraN/R fud/R R S", "target/R mika/R R N< + muso/R fud/R R N", "uchi/L fud/L L NW",
    "zuki/R fud/R R NW", "uchi/R fud/R R NE>", "zuki/L fud/L L NE", "uchi/L fud/L L N", "uchi/R fud/L 0 N", "= mae/R R N", "~yumiF/L fud/L R N",
    "!zuki/R fud/L 0 N", "zuki/L fud/L 0 N",
  ],
  "nijushiho": [
    "~osaeR/L kok/L R N", "zuki/R kok/L S:N0.2 N", "~empiM/L zen/R R N", "hips/R san/R R S>", "yama/R san/R 0 S", "hasU/R hiza/R R S", "~kaki/R zen/R R S",
    "age/L zen/L L E", "empiUp/R zen/L 0 E", "~haishu/R kiba/R R S:W", "koshi/R kekomiC/R R S:W", "kagi/L kiba/R R S:W", "~haishu/L kiba/L 0 S:E",
    "koshi/L kekomiC/L L S:E", "kagi/R kiba/L L S:E", "tsukamiB/R zen/L L E + ~teishoZ/R zen/R R SE", "haitoK/R zen/L L NW<", "haishuU/L heis/R R NW",
    "kuz/R zen/R L NW", "yamaG/R zen/R 0 NW", "~haishuF/L kok/L L E<", "empiUS/R kiba/R R N:E", "sokN/L kiba/R S:E0.3 N:E", "gedanS/R kiba/R S:W0.3 N:E",
    "~haishuF/L kok/L 0 W<", "empiM/R kiba/R R S:W", "gedanM/R kiba/R 0 S:W", "~haishuF/L kok/L L SW", "empiUS/R kiba/R R SE:SW",
    "sokN/L kiba/R S:SW0.3 SE:SW", "gedanS/R kiba/R S:NE0.3 SE:SW", "hips/R san/R R N<", "yama/R san/R 0 N", "kakiO/R san/R 0 N + ~teishoZ/R san/R 0 N",
  ],
  "unsu": [
    "~unJ/R heis/R R N + unO/R heis/R 0 N", "keitoM/R neko/R R N", "ipN/R neko/R 0 N + keitoR/R neko/R 0 N", "= nekoG/L L N",
    "ipN/L neko/L 0 N + keitoR/L neko/L 0 N", "= nekoG/R R N", "ipN/R neko/R 0 N + keitoR/R neko/R 0 N", "!tate/L fud/L L W", "!zuki/R zen/L 0 W",
    "!tate/R fud/R R E>", "!zuki/L zen/R 0 E", "!tate/L fud/L L N", "!zuki/R zen/L 0 N", "!tate/R fud/R R S>", "!zuki/L zen/R 0 S",
    "handsD/R crouch/L R S + yukaA/R yuka/L L S", "handsD/R crouch/R L S + yukaA/L yuka/R R S",
    "~handsD/R crouch/R R S + unJ/R heis/R R W + unO/R kiba/R R W:N", "keitoB/L zen/L L N", "keitoB/R zen/R R N", "haitoF/L zen/R 0 N", "= maeJ/L L N",
    "soto/R crane/L L S>", "zuki/L zen/R L S", "haitoF/R zen/L L N<", "= maeJ/R R N", "soto/L crane/R R S<", "zuki/R zen/L R S", "~sides/L heis/L L S:SE",
    "fint/L zen/L L SE + zukiG/R zen/R R SE", "zukiG/L zen/L 0 NW<", "zukiG/R zen/R 0 SE>", "~tate/L fud/L L NW<", "teiH/R zen/L 0 NW",
    "pullC/R mae/R R NW", "!zuki/L zen/R R NW", "zuki/R zen/R 0 NW", "gedanS/R kiba/R R E:S<", "haitoU/L kiba/L S:N0.35 E:N", "gedO/L kiba/L L W:S>",
    "haitoU/R kiba/R S:N0.35 W:N", "sokuZ/L kiba/R 0 W:N", "~haishuF/L kok/L 0 S", "target/R mika/R R S + floorW/R fuse/R W:S0.7 S<",
    "mawaK/R san/L L S + ~teishoM/R san/L 0 S", "mawaK/L san/R R S + ~teishoM/L san/R 0 S", "age/L zen/L L N<", "zuki/R zen/L 0 N",
  ],
  "chinte": [
    "~tettsuiS/R heis/R R N:E", "~tettsuiS/L heis/R 0 N:W", "tri/R kiba/L L E", "~tate/R fud/R R S", "tateZ/L zen/R 0 S", "~tate/L fud/L L S",
    "tateZ/R zen/L 0 S", "~tate/R fud/R R S", "empiUp/L zen/R 0 S", "shuto/L kok/L L N<", "shuto/R kok/R R N", "= mae/L L N", "uchiGedan/R zen/R L N",
    "sukui/R heis/L L N + tetG/R heis/L 0 N", "haiB/L kiba/R R E:N", "haiB/R kiba/R S:N0.35 E:S", "uchiD/R kiba/R S:N0.35 E", "~sides/R craneB/R R E",
    "kenO/R zen/R R E", "kenO/L zen/R 0 E", "uchN/R zen/R 0 E", "niN/L zen/L L E", "uchN/L zen/L L W<", "niN/R zen/R R W", "teiF/R fud/R R S<",
    "teiF/L fud/R 0 S", "hasB/R fud/R 0 S", "kenH/L fud/L L N<", "~tate/R fud/R R N", "tateZ/L zen/R 0 N", "~tate/L fud/L L N", "tateZ/R zen/L 0 N",
    "cov/R heis/L L N + cov/R heis/L J:S1 N",
  ],
  "meikyo": [
    "~hipsC/R kiba/R R N", "~josh/R kiba/R 0 N", "gedan/L zen/L L NW", "zuki/R zen/R R NW", "gedan/R zen/R R NE>", "zuki/L zen/L L NE", "~boK/R kok/R R N",
    "boP/R zen/R 0 N", "boP/L kok/L 0 S<", "~hipsC/R kiba/R R S", "uchi/L zen/L L SE", "zuki/R zen/R R SE", "uchi/R zen/R R SW>", "zuki/L zen/L L SW",
    "~boK/R kok/R R S", "boP/R zen/R 0 S", "boP/L kok/L 0 N<", "~hipsC/R kiba/R R N", "age/L zen/L L NW", "zuki/R zen/R R NW", "age/R zen/R R NE>",
    "zuki/L zen/L L NE", "tettsuiS/L kiba/L L E:N", "target/R mika/R R N", "sides/L kok/L R N", "haiwan/L kok/L 0 N", "haiwan/R kok/R R N",
    "jujiF/L zen/L L N + ~sides/L zen/L 0 N", "uchiD/R kok/R R N", "uraB/R kok/R S:N0.25 N", "age/L kok/L 0 S<",
    "empiM/R hiza/R R S + shuto/R kok/R J:S0.4 N<", "shuto/L kok/L R N",
  ],
  "wankan": [
    "~kaki/L cross/R R NW + kaki/L neko/L L NW", "~= cross/L L NE + kaki/R neko/R R NE", "hasU/R hiza/R R N", "hasU/R half/R R N", "hasU/L half/L L N",
    "~tate/L zen/R R N", "!zuki/R zen/R 0 N", "zuki/L zen/R 0 N", "kuz/R neko/L L W", "~tate/L zen/R R W", "!zuki/R zen/R 0 W", "zuki/L zen/R 0 W",
    "kuz/R neko/L L E<", "~tate/L zen/R R E", "!zuki/R zen/R 0 E", "zuki/L zen/R 0 E", "tettsuiS/R kiba/R R E:S", "tettsui/R mae/L L S", "zuki/L zen/L L S",
    "= mae/R R S", "zuki/R zen/R R S", "= mae/L L S", "zuki/L zen/L L S", "yama/L fud/R R N>",
  ],
  "jiin": [
    "uchiGedan/L zen/R L N", "manji/L kok/L L W", "manji/R kok/R 0 E", "age/L zen/L L NW", "zuki/R zen/R R NW", "age/R zen/R R NE>", "zuki/L zen/L L NE",
    "gedan/L zen/L L N", "shutoK/R kiba/R R W:N", "shutoK/L kiba/L L E:N", "shutoK/R kiba/R R W:N", "kaki/L zen/L L SE<", "= mae/R R SE",
    "!zuki/R zen/R R SE", "zuki/L zen/R 0 SE", "uchiGedan/R zen/R 0 SE", "kaki/R zen/R R SW>", "= mae/L L SW", "!zuki/L zen/L L SW", "zuki/R zen/L 0 SW",
    "uchiGedan/L zen/L 0 SW", "tettsuiS/R kiba/R R E:S", "tettsuiS/L kiba/L L W:S<", "tettsuiS/R kiba/R R E:S>", "~tate/L zen/L L S", "!zuki/R zen/L 0 S",
    "zuki/L zen/L 0 S", "= mae/R R S", "zuki/R zen/L R S", "uchiGedan/L zen/L 0 S", "uchiGedan/R kiba/L L N<", "gedB/R kiba/R 0 N", "uchiD/R kiba/R 0 N",
    "!zukiJ/L kiba/L 0 N", "zuki/R kiba/R 0 N",
  ],
  "gojushiho-sho": [
    "~uraT/R zen/R R N", "~kaki/L kok/L L NW", "~= cross/L L NE + kaki/R kok/R R NE", "~tate/L zen/L L NW", "!zuki/R zen/L 0 NW", "zuki/L zen/L 0 NW",
    "= mae/R R NW", "zuki/R zen/R R NW", "~tate/R zen/R R NE>", "!zuki/L zen/R 0 NE", "zuki/R zen/R 0 NE", "= mae/L L NE", "zuki/L zen/L L NE",
    "empiUp/R zen/R L N", "~ryu/R kok/L R S<", "kosaG/L kok/L 0 S", "nukite/R zen/R R S", "nukite/L zen/R 0 S", "nukite/R zen/R 0 S", "~ryu/R kok/L R N<",
    "kosaG/L kok/L 0 N", "nukite/R zen/R R N", "nukite/L zen/R 0 N", "nukite/R zen/R 0 N", "moG/L kiba/L L S:E<", "~moG/L cross/R R S:E",
    "boA/R crane/L L S + koshi/L kiba/L L S", "moG/R kiba/R 0 S:W", "~moG/R cross/L L S:W", "boA/L crane/R R S + koshi/R kiba/R R S", "~ryu/R kok/L R S",
    "kosaG/L kok/L 0 S", "nukite/R zen/R R S", "nukite/L zen/R 0 S", "nukite/R zen/R 0 S", "shutoU/R zen/L L N<", "~shutoU/R zen/R R N",
    "shutoU/L zen/R 0 N", "~shutoU/L zen/L L N", "uchi/R zen/L 0 N", "= mae/R R N", "dropZ/L kosa/R T:N0.8 N", "ushG/R zen/L L S:NW", "~ryu/R kok/L R S",
    "kosaG/L kok/L 0 S", "nukite/R zen/R R S", "nukite/L zen/R 0 S", "nukite/R zen/R 0 S", "moG/L kiba/L L N:W<", "~moG/L cross/R R N:W",
    "tate/L crane/L L N + zuki/R kiba/L L N", "moG/R kiba/R 0 N:E", "~moG/R cross/L L N:E", "tate/L crane/R R N + zuki/R kiba/R R N", "~uraT/R zen/R R N",
    "tettsuiS/L kiba/L R E:N", "zuki/R zen/R R N", "nobi/R hachi/L L W", "hasB/R bow/L 0 W", "hips/R hachi/L 0 W", "hips/R zen/L L S",
    "~sidesO/R neko/R R S", "~keitoM/R neko/R 0 S", "seiR/R neko/R S:S0.25 S", "~ryu/R kok/L R N<",
  ],
  "gojushiho-dai": [
    "~uraT/R zen/R R N", "~heiko/L zen/L L NW", "~heiko/R zen/R R NE", "~tate/L zen/L L NW", "!zuki/R zen/L 0 NW", "zuki/L zen/L 0 NW", "= mae/R R NW",
    "zuki/R zen/L R NW", "~tate/R zen/R R NE", "!zuki/L zen/R 0 NE", "zuki/R zen/R 0 NE", "= mae/L L NE", "zuki/L zen/R L NE", "empiUp/R zen/R R N",
    "kuz/R zen/L L S<", "kei/R neko/R R S", "keiN/R neko/R 0 S", "ipp/R neko/R S:S0.25 S", "ipp/L neko/R 0 S", "ipp/R neko/R 0 S", "kei/R neko/R R N<",
    "keiN/R neko/R 0 N", "ipp/R neko/R S:N0.25 N", "ipp/L neko/R 0 N", "ipp/R neko/R 0 N", "moG/L kiba/L L S:E<", "~moG/L cross/R R S:E",
    "boA/R crane/L L S + moF/L kiba/L L S:E", "moG/R kiba/R 0 S:W", "~moG/R cross/L L S:W", "boA/L crane/R R S + moF/R kiba/R R S:W", "kei/R neko/R R S",
    "keiN/R neko/R 0 S", "ipp/R neko/R S:S0.25 S", "ipp/L neko/R 0 S", "ipp/R neko/R 0 S", "shutoL/R zen/L L N<", "uraH/R zen/R R N",
    "shutoL/L zen/R 0 N", "uraH/L zen/L L N", "washD/R zen/R R N", "washU/R zen/R 0 N", "= mae/L L N", "dropZ/L crane/L L N", "empiK/L zen/L L S<",
    "kei/R neko/R R S", "keiN/R neko/R 0 S", "ipp/R neko/R S:S0.25 S", "ipp/L neko/R 0 S", "ipp/R neko/R 0 S", "moG/L kiba/L L N:W<",
    "~moG/L cross/R R N:W", "tate/L crane/L L N + nukS/R kiba/L L N", "moG/R kiba/R 0 N:E", "~moG/R cross/L L N:E",
    "tate/L crane/R R N + nukS/R kiba/R R N", "~uraT/R zen/R R N", "tettsuiS/L kiba/L R E:N", "zuki/R zen/R R N", "suihei/R hachi/L L W",
    "hasB/R bow/L 0 W", "suihei/R hachi/L 0 W", "suihei/R zen/L L S", "~sidesO/R neko/R R S", "~keitoM/R neko/R 0 S", "ipD/R neko/R S:S0.25 S",
    "kei/R neko/R R N<",
  ],
  "seiyunchin-goju": [
    "yamaFN/R shiko/R R NW:N", "backsN/R shiko/R 0 NW:N", "sidesG/R shiko/R 0 NW:N", "scoopN/R shiko/R 0 NW:N + hookN/R shiko/R 0 NW:N",
    "~nukUN/L shiko/R 0 NW:N", "yamaFN/L shiko/L L NE:N", "backsN/L shiko/L 0 NE:N", "sidesG/L shiko/L 0 NE:N",
    "scoopN/L shiko/L 0 NE:N + hookN/L shiko/L 0 NE:N", "~nukUN/R shiko/L 0 NE:N", "yamaFN/R shiko/R R NW:N", "backsN/R shiko/R 0 NW:N",
    "sidesG/R shiko/R 0 NW:N", "scoopN/R shiko/R 0 NW:N + hookN/R shiko/R 0 NW:N", "~nukUN/L shiko/R 0 NW:N",
    "propC/R shiko/R 0 NW:N + propC/R neko/R R N + propZ/R san/R R N", "empiUp/R san/L R N", "hojo/R san/R R NE", "gedanS/L shiko/L L SE:NE",
    "gedanS/R shiko/R L NW:NE", "hojo/L san/L L NW", "gedanS/R shiko/R R SW:NW", "gedanS/L shiko/L R NE:NW", "~hara/R shiko/R L W:N",
    "~hara/L shiko/L R E:N", "hojoJ/R san/R R N", "hojoU/R crane/R R N + hojoU/R san/R R N + hojoU/R san/R S:N0.25 N",
    "kosP/L kosa/R L N + uchiGedan/L san/L 0 S<", "ageS/R shiko/R R SE:SW + uraL/R shiko/R 0 SE:SW + gedanS/R shiko/R 0 SE:SW",
    "gedanS/L shiko/L R NW:SW", "empiW/R neko/R R N", "empiW/L neko/L R N", "kosP/R kosa/L R N + uchiGedan/R san/R 0 S>",
    "ageS/L shiko/L L SW:SE + uraL/L shiko/L 0 SW:SE + gedanS/L shiko/L 0 SW:SE", "gedanS/R shiko/R L NE:SE", "empiW/L neko/L L N", "empiW/R neko/R L N",
    "hojoU/R san/R S:N0.3 N", "yamaR/R neko/L R N",
  ],
  "suparinpei-goju": [
    "=/R hachi/R 0 N", "~uchiD/R san/R R N + uchiK/R san/R 0 N", "~uchiZ/L san/R 0 N + uchiR/L san/R 0 N", "~uchiD/L san/L L N + uchiK/L san/L 0 N",
    "~uchiZ/R san/L 0 N + uchiR/R san/L 0 N", "~uchiD/R san/R R N + uchiK/R san/R 0 N", "~uchiZ/L san/R 0 N + zukiC/R san/R 0 N", "~wings/R san/R 0 N",
    "mawaK/L san/L L N + teishoM/R san/L 0 N", "mawaK/R san/R R N + teishoM/L san/R 0 N", "hookF/R san/R 0 N", "nukU/L san/R 0 N",
    "mawaK/L san/L R S< + teishoM/R san/L 0 S", "mawaK/R san/R R S + teishoM/L san/R 0 S", "hookF/R san/R 0 S", "nukU/L san/R 0 S",
    "mawaK/L san/L L E< + teishoM/R san/L 0 E", "mawaK/R san/R R E + teishoM/L san/R 0 E", "hookF/R san/R 0 E", "nukU/L san/R 0 E",
    "mawaK/L san/L R W< + teishoM/R san/L 0 W", "mawaK/R san/R R W + teishoM/L san/R 0 W", "hookF/R san/R 0 W", "hook/R san/R 0 W", "nukU/L san/R 0 W",
    "mawaK/R neko/R R W + teishoM/L neko/R 0 W", "mawaK/R neko/R R E< + teishoM/L neko/R 0 E", "mawaK/R neko/R R S> + teishoM/L neko/R 0 S",
    "hips/R san/L R N< + yama/R san/L 0 N", "drop/R san/R R N", "zukiG/L san/R 0 N", "hips/R san/L R S< + yama/R san/L 0 S", "drop/R san/R R S",
    "zukiG/L san/R 0 S", "hips/R san/L R E< + yama/R san/L 0 E", "drop/R san/R R E", "zukiG/L san/R 0 E", "hips/R san/L R W< + yama/R san/L 0 W",
    "drop/R san/R R W", "zukiG/L san/R 0 W", "uchiL/L shiko/L L SW:SE + teisho/L shiko/L 0 SW:SE", "kenL/R san/R R SE + tettG/R shiko/R R NE:SE",
    "uchiL/L shiko/L 0 NE:NW + teisho/L shiko/L 0 NE:NW", "kenL/R san/R R NW + tettG/R shiko/R R SW:NW",
    "uchiL/L shiko/L R NW:SW + teisho/L shiko/L 0 NW:SW", "kenL/R san/R R SW + tettG/R shiko/R R SE:SW",
    "uchiL/L shiko/L 0 SE:NE + teisho/L shiko/L 0 SE:NE", "kenL/R san/R R NE + tettG/R shiko/R R NW:NE", "teishoA/L san/L L N", "kake/R san/R R N",
    "kake/L san/L L N", "= mae/R R N + empiY/R shiko/R R W:N", "uraY/R shiko/R 0 W:N + tate/L shiko/R 0 W", "teishoD/L san/L L S<",
    "~scoopP/R san/R R S + hookP/R san/R 0 S", "~scoopP/L san/L L S + hookP/L san/L 0 S", "~scoopP/R san/R R S + hookP/R san/R 0 S", "uchN/L san/L L N<",
    "target/R mika/R R N + target/R crane/R R S< + hookF/L san/R R N<", "empiY/R shiko/R K:N0.8 W:N", "uraY/R shiko/R 0 W:N", "teishoD/L san/L L S<",
    "hookD/L shiko/L L SW:S + nukH/R shiko/L 0 SW:S", "koken/R shiko/R L NW:N",
  ],
  "gekisai-goju": [
    "age/L san/L R W", "zukiJ/R zen/R R W", "gedanS/L shiko/L R N:W", "age/R san/R L E>", "zukiJ/L zen/L L E", "gedanS/R shiko/R L N:E", "uchi/L san/L L N",
    "uchi/R san/R R N", "= mae/L L N", "empiUpH/L zen/L L N", "uraF/L zen/L 0 N", "gedan/L zen/L 0 N", "zuki/R zen/L 0 N", "shutoK/R hachi/R R E:S>", "uchi/L san/L L S>",
    "= mae/R R S", "empiUpH/R zen/R R S", "uraF/R zen/R 0 S", "gedan/R zen/R 0 S", "zuki/L zen/R 0 S", "shutoK/L hachi/L L E:N<", "awaseZ/R zen/R L N",
    "hips/L heis/L L N + awaseZ/L zen/L R N",
  ],
  "seishan-wado": [
    "~uchi/L han/L L N", "~zuki/R han/L 0 N", "~uchi/R han/R R N", "~zuki/L han/R 0 N", "~uchi/L han/L L N", "~zuki/R han/L 0 N",
    "~fistsM/R han/L 0 N + fistsH/R han/L 0 N + fistsL/R han/L 0 N", "~yamaO/R han/L 0 N", "~sidesO/R han/L 0 N", "~uchiO/L han/L R S<",
    "~scoop/R han/L 0 S + pullG/R han/L 0 S", "~uchiO/R han/R R S", "~scoop/L han/R 0 S + pullG/L han/R 0 S", "~uchiO/L han/L L S",
    "~scoop/R han/L 0 S + pullG/R han/L 0 S", "uchi/R half/R R W>", "!zuki/L half/R 0 W", "zuki/R half/R 0 W", "uchi/L half/L L E<", "!zuki/R half/L 0 E",
    "zuki/L half/L 0 E", "uchi/R half/R R S>", "!zuki/L half/R 0 S", "zuki/R half/R 0 S", "uraS/L shiko/L L^ E:N<", "= cross/R R E:N + kataUe/L mae/L L N",
    "zukiG/L half/L L N", "zuki/R half/L 0 N", "age/L half/L 0 N", "uraS/R shiko/R R^ E:S>", "= cross/L L E:S + kataUe/R mae/R R S", "zukiG/R half/R R S",
    "zuki/L half/R 0 S", "age/R half/R 0 S", "uraS/L shiko/L L^ E:N<", "target/R mika/R R N", "zuki/R half/L R N", "teishoA/R neko/L S:S0.15 N",
  ],
  "pinan-wado": [
    "tettsui/L mah/L L W", "zuki/R zen/R R W", "gedan/R zen/R R E>", "tettsui/R neko/R R E", "zuki/L zen/L L E", "gedan/L zen/L L N", "age/R zen/R R N",
    "age/L zen/L L N", "age/R zen/R R N", "gedan/L zen/L L SE<", "zuki/R zen/R R SE", "gedan/R zen/R R SW>", "zuki/L zen/L L SW", "gedan/L zen/L L S<",
    "zuki/R zen/R R S", "zuki/L zen/L L S", "zuki/R zen/R R S", "palmsU/L neko/L L W< + shutoGS/L shiko/L L N:W", "shutoGS/R shiko/R R S:W<",
    "palmsU/R neko/R R E> + shutoGS/R shiko/R R N:E", "shutoGS/L shiko/L L S:E>",
  ],
};

export type Side = "left" | "right";

/** Lento, rápido (emenda no seguinte) ou comum. */
export type Tempo = "slow" | "quick" | "normal";

export interface Cue {
  /** Nulo mantém os braços como estavam. */
  readonly arms: { readonly name: ArmsName; readonly side: Side } | null;
  readonly stance: StanceName;
  readonly foot: Side;
  readonly moves: Side | "none" | { readonly kind: "slide" | "lunge" | "jump" | "doubleKick" | "whirl"; readonly toward: Direction; readonly distance: number };
  /** O pé sobe antes de pisar. */
  readonly raise: boolean;
  readonly body: Direction;
  readonly gaze: Direction;
  readonly turn: "right" | "left" | "shortest";
  readonly tempo: Tempo;
  /** Os tempos anteriores ao final, quando o movimento tem mais de um. */
  readonly stages?: readonly Cue[];
}

const sideOf = (letter: string): Side => (letter === "L" ? "left" : "right");

const TRAVEL = { S: "slide", T: "lunge", J: "jump", K: "doubleKick", W: "whirl" } as const;

/** Lê um movimento escrito na linguagem descrita no alto do arquivo. */
export function parseCue(text: string): Cue {
  const tempo: Tempo = text.startsWith("~") ? "slow" : text.startsWith("!") ? "quick" : "normal";
  let slow = false;
  const beats = text.split(" + ").map((beat) => {
    slow ||= beat.startsWith("~");
    return parseBeat(beat.replace(/^[~!]/, ""), slow ? "slow" : tempo);
  });
  const last = beats[beats.length - 1];
  return beats.length > 1 ? { ...last, stages: beats.slice(0, -1) } : last;
}

function parseBeat(text: string, tempo: Tempo): Cue {
  const [arms, stance, move, heading] = text.split(" ");
  const [armsName, armsSide] = arms.split("/");
  const [stanceName, foot] = stance.split("/");
  const travel = /^([STJKW]):([NESW]+)([\d.]+)/.exec(move);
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
    tempo,
  };
}

/** A coreografia da kata, ou nulo se ela ainda não tem boneco. */
export function choreographyOf(kataSlug: string): readonly Cue[] | null {
  return KATAS[kataSlug]?.map(parseCue) ?? null;
}

export const ANIMATED_KATAS: readonly string[] = Object.keys(KATAS);
