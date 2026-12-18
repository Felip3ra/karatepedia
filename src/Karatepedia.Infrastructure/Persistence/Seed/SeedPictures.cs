using Karatepedia.Domain.Common;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Fotos e ilustrações de licença livre da Wikimedia Commons. Autor e licença foram conferidos na API da Commons
/// (extmetadata) em dezembro de 2026. Ficaram de fora arquivos com licença frágil (ex.: foto antiga enviada como
/// "obra própria" sem autor identificado) e imagens pequenas ou que não mostram a técnica com clareza. As imagens não são copiadas: o site mostra o arquivo da Commons com crédito.
/// </summary>
internal static class SeedPictures
{
    private const string PublicDomain = "Domínio público";
    private const string Cc0 = "http://creativecommons.org/publicdomain/zero/1.0/";
    private const string BySa3 = "https://creativecommons.org/licenses/by-sa/3.0";
    private const string BySa25 = "https://creativecommons.org/licenses/by-sa/2.5";
    private const string BySa4 = "https://creativecommons.org/licenses/by-sa/4.0";
    private const string By3 = "https://creativecommons.org/licenses/by/3.0";

    public static IReadOnlyDictionary<string, Picture> Masters { get; } = new Dictionary<string, Picture>
    {
        ["matsumura-sokon"] = P("0/04/S%C5%8Dkon_Matsumura.jpg", "S%C5%8Dkon_Matsumura.jpg", "Okinawa Karate Kaikan", "CC0", Cc0,
            "Retrato desenhado de Matsumura Sōkon, do Okinawa Karate Kaikan. Não há foto conhecida dele."),
        ["itosu-anko"] = P("thumb/6/6a/Anko_Itosu.jpg/500px-Anko_Itosu.jpg", "Anko_Itosu.jpg", "Okinawa Karate Kaikan", "CC0", Cc0,
            "Retrato desenhado de Itosu Ankō, do Okinawa Karate Kaikan."),
        ["funakoshi-gichin"] = P("5/5b/Funakoshi_Gichin.jpg", "Funakoshi_Gichin.jpg", "Publicada em Rentan Goshin Karate Jutsu (1924)", PublicDomain, null,
            "Funakoshi Gichin, foto publicada em 1924."),
        ["funakoshi-yoshitaka"] = P("8/88/Gigo_funakoshi.jpg", "Gigo_funakoshi.jpg", "Autor desconhecido (acervo de alunos)", PublicDomain, null,
            "Funakoshi Yoshitaka (Gigō) em postura de kata."),
        ["egami-shigeru"] = P("d/dd/Egamishigeru.jpg", "Egamishigeru.jpg", "Autor desconhecido", PublicDomain, null,
            "Egami Shigeru treinando, na década de 1930."),
        ["nakayama-masatoshi"] = P("d/db/Maestro_Masatoshi_Nakayama.jpg", "Maestro_Masatoshi_Nakayama.jpg", "Csksnakayama", "CC BY-SA 3.0", BySa3,
            "Nakayama Masatoshi."),
        ["okazaki-teruyuki"] = P("b/ba/Teruyuki_Okazaki_2006_07_17.gif", "Teruyuki_Okazaki_2006_07_17.gif", "Chrisdmoller", "CC BY-SA 3.0", BySa3,
            "Okazaki Teruyuki acompanhando o kihon dos alunos num seminário em Bellevue (EUA), em 2006."),
        ["kase-taiji"] = P("b/be/Sensei_TAIJI_KASE.jpg", "Sensei_TAIJI_KASE.jpg", "Marc Master RE", "CC BY-SA 4.0", BySa4,
            "Kase Taiji."),
        ["asai-tetsuhiko"] = P("thumb/3/39/Asai_Sensei_Nijushiho.jpg/500px-Asai_Sensei_Nijushiho.jpg", "Asai_Sensei_Nijushiho.jpg", "Keisersansbamby", "CC BY-SA 3.0", BySa3,
            "Asai Tetsuhiko executando a kata Nijūshiho."),
        ["miyagi-chojun"] = P("d/d6/Miyagi_Chojun.jpg", "Miyagi_Chojun.jpg", "Nakasone Genwa, Karate-dō Taikan (1938)", PublicDomain, null,
            "Miyagi Chōjun, foto publicada em 1938."),
        ["mabuni-kenwa"] = P("a/a6/Mabuni_Kenwa.jpg", "Mabuni_Kenwa.jpg", "Nakasone Genwa, Karate-dō Taikan (1938)", PublicDomain, null,
            "Mabuni Kenwa, foto publicada em 1938."),
        ["chibana-choshin"] = P("3/3a/Chibana.jpg", "Chibana.jpg", "Autor desconhecido", PublicDomain, null,
            "Retrato de Chibana Chōshin."),
        ["oyama-masutatsu"] = P("thumb/6/6f/Masutatsu_Oyama_karate.jpg/500px-Masutatsu_Oyama_karate.jpg", "Masutatsu_Oyama_karate.jpg", "Nihon Sports Shuppansha", PublicDomain, null,
            "Ōyama Masutatsu treinando, em 1954."),
    };

    public static IReadOnlyDictionary<string, Picture> Techniques { get; } = new Dictionary<string, Picture>
    {
        ["zenkutsu-dachi"] = P("9/9f/Jud-sho-zenkutsu-dashi.gif", "Jud-sho-zenkutsu-dashi.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração da base zenkutsu-dachi."),
        ["kokutsu-dachi"] = P("2/2d/Jud-kokutsu-dashi-esquema.gif", "Jud-kokutsu-dashi-esquema.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração esquemática da base kokutsu-dachi."),
        ["fudo-dachi"] = P("d/dc/Jud-sochin-dashi.gif", "Jud-sochin-dashi.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração da base sochin-dachi (fudō-dachi)."),
        ["neko-ashi-dachi"] = P("2/21/Jud-nekoashi-dashi.gif", "Jud-nekoashi-dashi.gif", "Judcosta", "CC BY 3.0", By3,
            "Ilustração da base neko-ashi-dachi."),
        ["kosa-dachi"] = P("5/5f/Jud-kosa-dashi.gif", "Jud-kosa-dashi.gif", "Judcosta", "CC BY 3.0", By3,
            "Ilustração da base kōsa-dachi."),
        ["heisoku-dachi"] = P("thumb/4/49/Heisoku-dachi.svg/960px-Heisoku-dachi.svg.png", "Heisoku-dachi.svg", "Judcosta; versão de Oliver Kurmis", "CC BY 3.0", By3,
            "Ilustração da base heisoku-dachi, com os pés juntos."),
        ["musubi-dachi"] = P("b/bf/Jud-musubi-dashi.gif", "Jud-musubi-dashi.gif", "Judcosta", "CC BY 3.0", By3,
            "Ilustração da base musubi-dachi."),
        ["hachiji-dachi"] = P("7/74/Jud-hachiji-dashi-esquema.gif", "Jud-hachiji-dashi-esquema.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração esquemática da base hachiji-dachi."),
        ["oi-zuki"] = P("9/9a/Jud-oi-zuki.gif", "Jud-oi-zuki.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração do oi-zuki: soco com o braço do mesmo lado da perna da frente."),
        ["gyaku-zuki"] = P("5/52/Jud-gyaku-zuki.gif", "Jud-gyaku-zuki.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração do gyaku-zuki: soco com o braço do lado contrário à perna da frente."),
        ["age-uke"] = P("6/6a/Ageuke.jpg", "Ageuke.jpg", "Regine Becker", "CC BY-SA 2.5", BySa25,
            "Desenho do age-uke."),
        ["uchi-uke"] = P("f/f5/Uchiuke.jpg", "Uchiuke.jpg", "Regine Becker", "CC BY-SA 2.5", BySa25,
            "Desenho do uchi-uke."),
        ["mae-geri"] = P("thumb/2/27/Horst_Espeloer_2014-01-17_Mae-geri.jpg/960px-Horst_Espeloer_2014-01-17_Mae-geri.jpg", "Horst_Espeloer_2014-01-17_Mae-geri.jpg", "Reclus", "CC0", Cc0,
            "Horst Espeloer demonstra o mae-geri num treino em Witten (Alemanha)."),
        ["yoko-geri-kekomi"] = P("thumb/d/dc/Yoko_geri_by_Damien_Dovy.jpg/960px-Yoko_geri_by_Damien_Dovy.jpg", "Yoko_geri_by_Damien_Dovy.jpg", "MDovy", "CC BY-SA 4.0", BySa4,
            "Damien Dovy executando um yoko-geri."),
        ["uraken-uchi"] = P("c/c2/Jud-uraken.gif", "Jud-uraken.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração da superfície de contato: o dorso do punho (uraken)."),
        ["shuto-uchi"] = P("5/58/Shuto.png", "Shuto.png", "Kurmis", "CC BY 3.0", By3,
            "Ilustração da superfície de contato: a borda da mão (shutō)."),
        ["empi-uchi"] = P("e/e5/Jud-hiji.gif", "Jud-hiji.gif", "Judcosta", "CC BY-SA 3.0", BySa3,
            "Ilustração da superfície de contato: o cotovelo (hiji)."),
    };

    private static Picture P(string path, string file, string author, string license, string? licenseUrl, string caption) =>
        Picture.Create(Picture.ImageHost + path, Picture.PagePrefix + file, author, license, licenseUrl, caption).Value;
}
