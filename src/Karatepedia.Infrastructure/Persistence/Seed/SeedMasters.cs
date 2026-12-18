using Karatepedia.Domain.Common;
using Karatepedia.Domain.Masters;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>
/// Linhagem do Shotokan, de Okinawa à primeira geração de instrutores da JKA.
/// Datas cruzadas entre o histórico oficial da JKA, Harry Cook e a Wikipédia; divergências ficam em DateNote.
/// </summary>
internal static class SeedMasters
{
    public static IEnumerable<Master> All()
    {
        // ---------- Okinawa ----------
        yield return Cite(
            M("matsumura-sokon", "松村宗棍", "Matsumura Sōkon", MasterEra.Okinawa, 1, 1809, 1899, "Shuri, Reino de Ryūkyū",
                "Mestre de artes marciais da corte de Shuri",
                "Instrutor de artes marciais e guarda-costas de reis de Ryūkyū. É a raiz da linha de Shuri (Shuri-te), da qual descendem Itosu, Asato e, por meio deles, o Shotokan.",
                "As fontes divergem bastante: aparecem 1809–1899, 1809–1901, 1798–1890 e outras. Usamos as datas da placa do túmulo da família.")
                .LearnedFrom("Sakugawa Kanga")
                .WithHighlights(
                    "Serviu como instrutor e guarda-costas de reis de Ryūkyū.",
                    "Transmitiu katas que chegaram ao Shotokan, como as origens de Bassai, Chintō (Gankaku), Gojūshiho e Kūsankū (Kankū)."),
            SeedSources.Cook, SeedSources.Wikipedia);

        yield return Cite(
            M("asato-anko", "安里安恒", "Asato Ankō", MasterEra.Okinawa, 2, 1827, 1906, "Reino de Ryūkyū",
                "Primeiro professor de Funakoshi",
                "Nobre de Shuri e aluno de Matsumura. Foi o primeiro professor de Gichin Funakoshi, que o descreve em sua autobiografia como um mestre exigente e muito culto. Quase tudo o que se sabe sobre ele vem dos escritos de Funakoshi.",
                "Em japonês, o nome também aparece como Azato Yasutsune.")
                .LearnedFrom("matsumura-sokon")
                .WithHighlights(
                    "Ensinou Funakoshi durante anos, junto com Itosu.",
                    "Sua imagem chegou até nós principalmente pela autobiografia de Funakoshi."),
            SeedSources.MyWayOfLife, SeedSources.Wikipedia);

        yield return Cite(
            M("itosu-anko", "糸洲安恒", "Itosu Ankō", MasterEra.Okinawa, 3, 1831, 1915, "Shuri, Reino de Ryūkyū",
                "Criador das katas Pinan (Heian)",
                "Aluno de Matsumura, sistematizou o ensino do karatê para jovens. Criou as cinco katas Pinan, que no Shotokan se chamam Heian, e em 1908 escreveu os dez preceitos do karatê. Foi o segundo grande professor de Funakoshi.")
                .LearnedFrom("matsumura-sokon", "Nagahama Chikudun Pechin")
                .WithHighlights(
                    "Criou as katas Pinan, chamadas Heian no Shotokan.",
                    "Escreveu em 1908 os dez preceitos do karatê, endereçados às autoridades de educação e do exército.",
                    "A partir de 1905 ensinou karatê numa escola secundária de Okinawa, com um método pensado para estudantes."),
            SeedSources.MyWayOfLife, SeedSources.Cook, SeedSources.Wikipedia);

        // ---------- Fundação ----------
        yield return Cite(
            M("funakoshi-gichin", "船越義珍", "Funakoshi Gichin", MasterEra.Foundation, 1, 1868, 1957, "Shuri, Okinawa",
                "Fundador do Shotokan",
                "Professor primário em Okinawa, aluno de Asato e Itosu. Em 1922 levou o karatê para Tóquio, onde passou a ensinar em universidades. Shōtō, seu pseudônimo de poeta, deu nome ao dojo e ao estilo. Escreveu o Karate-dō Kyōhan e os vinte princípios (Nijū Kun), e foi presidente de honra da JKA.",
                "Nasceu em 10/11/1868 e morreu em 26/04/1957, em Tóquio. A JKA informa 89 anos de idade; a Wikipédia, 88.")
                .LearnedFrom("asato-anko", "itosu-anko")
                .WithHighlights(
                    "Fez em 1922 uma demonstração no Kōdōkan, a convite de Jigorō Kanō, e se mudou para Tóquio.",
                    "Publicou Tō-te Ryūkyū Kenpō (1922) e Karate-dō Kyōhan (1935).",
                    "Deixou os vinte princípios do karatê (Shōtō Nijū Kun).",
                    "Foi presidente de honra da JKA."),
            SeedSources.MyWayOfLife, SeedSources.JkaHistory, SeedSources.Wikipedia);

        yield return Cite(
            M("funakoshi-yoshitaka", "船越義豪", "Funakoshi Yoshitaka (Gigō)", MasterEra.Foundation, 2, 1906, 1945, "Okinawa",
                "Arquiteto técnico do Shotokan moderno",
                "Terceiro filho de Gichin Funakoshi. Responsável por grande parte da técnica que hoje identifica o Shotokan: bases mais longas e baixas, chutes altos e o treino de kumite livre. Morreu de tuberculose em novembro de 1945, aos 39 anos.")
                .LearnedFrom("funakoshi-gichin", "Shimoda Takeshi")
                .WithHighlights(
                    "Introduziu bases mais baixas e longas e chutes altos.",
                    "É creditado como criador da kata Taikyoku Shodan.",
                    "Desenvolveu formas de kumite livre."),
            SeedSources.Cook, SeedSources.Wikipedia);

        // ---------- Fundadores da JKA ----------
        yield return Cite(
            M("nakayama-masatoshi", "中山正敏", "Nakayama Masatoshi", MasterEra.JkaFounders, 1, 1913, 1987, "Prefeitura de Yamaguchi",
                "Instrutor-chefe da JKA",
                "Aluno de Gichin e Yoshitaka Funakoshi na Universidade Takushoku. Cofundador e instrutor-chefe da JKA, organizou o programa de formação de instrutores, ajudou a estabelecer o kata e o kumite como modalidades de competição e escreveu a série Best Karate.",
                "A Wikipédia o põe como instrutor-chefe desde 1949; o histórico da JKA registra a nomeação em 1958.")
                .LearnedFrom("funakoshi-gichin", "funakoshi-yoshitaka")
                .WithHighlights(
                    "Cofundou a JKA.",
                    "Criou o programa de formação de instrutores da JKA (1956).",
                    "Escreveu Dynamic Karate e os 11 volumes de Best Karate, base das referências técnicas desta enciclopédia."),
            SeedSources.JkaHistory, SeedSources.Cook, SeedSources.Wikipedia);

        yield return Cite(
            M("egami-shigeru", "江上茂", "Egami Shigeru", MasterEra.JkaFounders, 2, 1912, 1981, "Ōmuta, Fukuoka",
                "Fundador do Shōtōkai",
                "Aluno de Gichin e Yoshitaka Funakoshi. Seguiu um caminho diferente da JKA: fundou o Shōtōkai, que rejeita a competição esportiva e privilegia o estudo da técnica e do relaxamento.",
                "Uma fonte alternativa dá 10/01/1981 como data de falecimento; a mais citada é 08/01/1981.")
                .LearnedFrom("funakoshi-gichin", "funakoshi-yoshitaka")
                .WithHighlights(
                    "Fundou o Shōtōkai.",
                    "Escreveu The Way of Karate (1976)."),
            SeedSources.Cook, SeedSources.Wikipedia);

        // ---------- Expansão internacional ----------
        yield return Cite(
            M("nishiyama-hidetaka", "西山英峻", "Nishiyama Hidetaka", MasterEra.International, 1, 1928, 2008, "Tóquio",
                "Pioneiro do Shotokan nos Estados Unidos",
                "Um dos fundadores da JKA, onde ajudou a conduzir o programa de instrutores. Mudou-se para os Estados Unidos em 1961 e fundou a AAKF. Mais tarde criou a federação que se tornaria a ITKF.")
                .LearnedFrom("funakoshi-gichin", "funakoshi-yoshitaka", "nakayama-masatoshi")
                .WithHighlights(
                    "Cofundou a JKA em 1949.",
                    "Levou o Shotokan JKA aos Estados Unidos em 1961.",
                    "Escreveu, com Richard C. Brown, Karate: The Art of Empty Hand Fighting (1960)."),
            SeedSources.JkaHistory, SeedSources.Wikipedia);

        yield return Cite(
            M("okazaki-teruyuki", "岡崎照幸", "Okazaki Teruyuki", MasterEra.International, 2, 1931, 2020, "Prefeitura de Fukuoka",
                "Fundador da ISKF",
                "Aluno de Funakoshi e de Nakayama. Esteve à frente do programa de formação de instrutores da JKA e, nos Estados Unidos, fundou a ISKF em 1977. Morreu na Filadélfia em 2020.",
                "A Wikipédia data sua entrada no programa de instrutores em 1955; a JKA, em 1956.")
                .LearnedFrom("funakoshi-gichin", "nakayama-masatoshi")
                .WithHighlights(
                    "Fundou a ISKF (International Shotokan Karate Federation) em 1977."),
            SeedSources.JkaHistory, SeedSources.Wikipedia);

        yield return Cite(
            M("kanazawa-hirokazu", "金澤弘和", "Kanazawa Hirokazu", MasterEra.International, 3, 1931, 2019, "Prefeitura de Iwate",
                "Fundador da SKIF",
                "Formado no programa de instrutores da JKA, venceu o kumite do primeiro Campeonato Japonês da JKA em 1957. Foi enviado ao Havaí em 1961 e depois à Europa. Em 1977 deixou a JKA e fundou a SKIF.",
                "A Wikipédia dá 08/12/2019 como data de falecimento; outra tabela da mesma enciclopédia dá 09/12/2019.")
                .LearnedFrom("nakayama-masatoshi", "funakoshi-gichin")
                .WithHighlights(
                    "Campeão de kumite do primeiro Campeonato Japonês da JKA (1957).",
                    "Fundou a SKIF (Shotokan Karate-do International Federation) em 1977."),
            SeedSources.JkaHistory, SeedSources.Wikipedia);

        yield return Cite(
            M("kase-taiji", "加瀬泰治", "Kase Taiji", MasterEra.International, 4, 1929, 2004, "Chiba",
                "Pioneiro do Shotokan na Europa",
                "Aluno de Gichin e Yoshitaka Funakoshi, instrutor da JKA. A partir de 1967 levou o Shotokan para a Europa, com base na França. Em 1989 fundou, com Hiroshi Shirai, a WKSA. Seu estilo pessoal ficou conhecido como Kase-ha.",
                "Algumas fontes dão 9 de janeiro como data de nascimento; a mais citada é 9 de fevereiro.")
                .LearnedFrom("funakoshi-gichin", "funakoshi-yoshitaka", "nakayama-masatoshi")
                .WithHighlights(
                    "Difundiu o Shotokan na Europa a partir de 1967.",
                    "Cofundou a WKSA com Hiroshi Shirai (1989)."),
            SeedSources.Wikipedia);

        yield return Cite(
            M("enoeda-keinosuke", "榎枝慶之輔", "Enoeda Keinosuke", MasterEra.International, 5, 1935, 2003, "Kyūshū",
                "Instrutor-chefe da KUGB, o \"Tigre\"",
                "Instrutor da JKA conhecido pelo apelido de Tora (\"tigre\"). Foi instrutor-chefe da Karate Union of Great Britain e figura central do Shotokan no Reino Unido.")
                .LearnedFrom("nakayama-masatoshi", "kase-taiji")
                .WithHighlights(
                    "Instrutor-chefe da KUGB (Karate Union of Great Britain).",
                    "9º dan da JKA."),
            SeedSources.Wikipedia);

        yield return Cite(
            M("asai-tetsuhiko", "浅井哲彦", "Asai Tetsuhiko", MasterEra.International, 6, 1935, 2006, "Prefeitura de Ehime",
                "Fundador da JKS",
                "Campeão da JKA em kumite (1961) e em kata (1963). Levou o karatê a Taiwan. Em 2000 fundou a Japan Karate Shotorenmei (JKS).")
                .LearnedFrom("nakayama-masatoshi")
                .WithHighlights(
                    "Campeão japonês da JKA em kumite (1961) e kata (1963).",
                    "Fundou a JKS em 2000."),
            SeedSources.Wikipedia);
    }

    private static Master M(string slug, string kanji, string romaji, MasterEra era, int order, int? born, int? died,
        string birthplace, string role, string summary, string? dateNote = null) =>
        new(SeedIds.For($"master:{slug}"), Slug.From(slug), new JapaneseTerm(kanji, romaji, string.Empty),
            era, order, born, died, birthplace, role, summary, dateNote);

    private static Master Cite(Master master, params Guid[] sources)
    {
        foreach (var source in sources)
        {
            master.Cite(source);
        }

        master.SubmitForReview();
        return master;
    }
}
