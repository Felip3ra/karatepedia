using Karatepedia.Domain.Common;
using Karatepedia.Domain.Kihon;

namespace Karatepedia.Infrastructure.Persistence.Seed;

/// <summary>Sequências básicas de kihon. Os programas reais variam por organização e faixa.</summary>
internal static class SeedKihon
{
    private static KihonStep S(int order, string technique, string stance, KihonMovement movement, int reps, string? notes = null) =>
        new(order, SeedIds.Technique(technique), SeedIds.Technique(stance), movement, reps, notes);

    public static IEnumerable<KihonDrill> All()
    {
        var socos = new KihonDrill(SeedIds.For("kihon:socos"), Slug.From("socos-basicos"), "Socos básicos",
            "Do soco parado ao soco com deslocamento: a base de toda a mecânica de quadril do Shotokan.", "Iniciante", 1);
        socos.AddStep(S(1, "choku-zuki", "hachiji-dachi", KihonMovement.Stationary, 10, "Alternando as mãos, contando em japonês."));
        socos.AddStep(S(2, "oi-zuki", "zenkutsu-dachi", KihonMovement.Advancing, 5, "Chudan (altura do plexo solar)."));
        socos.AddStep(S(3, "gyaku-zuki", "zenkutsu-dachi", KihonMovement.Retreating, 5));

        var defesas = new KihonDrill(SeedIds.For("kihon:defesas"), Slug.From("defesas-basicas"), "Defesas básicas",
            "As quatro defesas fundamentais em zenkutsu-dachi.", "Iniciante", 2);
        defesas.AddStep(S(1, "age-uke", "zenkutsu-dachi", KihonMovement.Retreating, 5));
        defesas.AddStep(S(2, "soto-uke", "zenkutsu-dachi", KihonMovement.Advancing, 5));
        defesas.AddStep(S(3, "uchi-uke", "zenkutsu-dachi", KihonMovement.Retreating, 5));
        defesas.AddStep(S(4, "gedan-barai", "zenkutsu-dachi", KihonMovement.Advancing, 5));

        var kokutsu = new KihonDrill(SeedIds.For("kihon:kokutsu"), Slug.From("shuto-uke-kokutsu-dachi"), "Shutō-uke em kokutsu-dachi",
            "Trabalho da base recuada com a defesa em faca, como nas Heian.", "Iniciante", 3);
        kokutsu.AddStep(S(1, "shuto-uke", "kokutsu-dachi", KihonMovement.Retreating, 5));
        kokutsu.AddStep(S(2, "shuto-uke", "kokutsu-dachi", KihonMovement.Advancing, 5));

        var chutes = new KihonDrill(SeedIds.For("kihon:chutes"), Slug.From("chutes-basicos"), "Chutes básicos",
            "Os chutes fundamentais, avançando em zenkutsu-dachi e lateralmente em kiba-dachi.", "Intermediário", 4);
        chutes.AddStep(S(1, "mae-geri", "zenkutsu-dachi", KihonMovement.Advancing, 5, "Chudan. Recolha a perna antes de assentar o pé."));
        chutes.AddStep(S(2, "mawashi-geri", "zenkutsu-dachi", KihonMovement.Advancing, 5));
        chutes.AddStep(S(3, "yoko-geri-keage", "kiba-dachi", KihonMovement.Advancing, 5, "Deslocamento lateral, cruzando os pés."));
        chutes.AddStep(S(4, "yoko-geri-kekomi", "kiba-dachi", KihonMovement.Advancing, 5, "Deslocamento lateral, cruzando os pés."));

        var combinacoes = new KihonDrill(SeedIds.For("kihon:combinacoes"), Slug.From("combinacoes-basicas"), "Combinações (renzoku-waza)",
            "Defesa seguida de contra-ataque, ligando as técnicas sem perder a base.", "Intermediário", 5);
        combinacoes.AddStep(S(1, "age-uke", "zenkutsu-dachi", KihonMovement.Retreating, 5, "Seguido de gyaku-zuki no mesmo lugar."));
        combinacoes.AddStep(S(2, "gyaku-zuki", "zenkutsu-dachi", KihonMovement.Stationary, 5, "Contra-ataque logo após a defesa."));
        combinacoes.AddStep(S(3, "mae-geri", "zenkutsu-dachi", KihonMovement.Advancing, 5, "Assente o pé à frente e emende um oi-zuki."));
        combinacoes.AddStep(S(4, "oi-zuki", "zenkutsu-dachi", KihonMovement.Advancing, 5));

        KihonDrill[] drills = [socos, defesas, kokutsu, chutes, combinacoes];
        foreach (var drill in drills)
        {
            drill.Cite(SeedSources.BestKarate2);
            drill.Cite(SeedSources.DynamicKarate);
            drill.SubmitForReview();
        }

        return drills;
    }
}
