using Karatepedia.Domain.Common;
using Karatepedia.Domain.Styles;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Seed;

internal static class DataSeeder
{
    public static async Task SeedAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        await db.Database.EnsureCreatedAsync(cancellationToken);
        await SchemaUpgrader.UpgradeAsync(db, cancellationToken);
        if (!await db.Styles.AnyAsync(cancellationToken))
        {
            await SeedShotokanAsync(db, cancellationToken);
        }

        await AddOtherStylesAsync(db, cancellationToken);
        await AddMissingTechniquesAsync(db, cancellationToken);
        await AddMissingCompetitionRulesAsync(db, cancellationToken);
        await AddMissingKumiteAsync(db, cancellationToken);
        await AddMissingGlossaryTermsAsync(db, cancellationToken);
        await RefreshStepByStepAsync(db, cancellationToken);
        await SyncPicturesAsync(db, cancellationToken);
    }

    /// <summary>
    /// Mantém as fotos de licença livre de mestres e técnicas iguais à lista do seed (coloca, troca ou tira).
    /// Conteúdo já editado pelo site fica como está: a foto escolhida pela equipe editorial prevalece.
    /// </summary>
    private static async Task SyncPicturesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var edited = (await db.EditorialEvents
            .Where(e => e.Action == Domain.Editorial.EditorialAction.Edited)
            .Select(e => e.ContentId)
            .ToListAsync(cancellationToken)).ToHashSet();

        foreach (var master in await db.Masters.Where(m => !edited.Contains(m.Id)).ToListAsync(cancellationToken))
        {
            Sync(master, SeedPictures.Masters.GetValueOrDefault(master.Slug.Value));
        }

        foreach (var technique in await db.Techniques.Where(t => !edited.Contains(t.Id)).ToListAsync(cancellationToken))
        {
            Sync(technique, SeedPictures.Techniques.GetValueOrDefault(technique.Slug.Value));
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static void Sync(Domain.Common.CitedContent content, Domain.Common.Picture? picture)
    {
        if (content.Picture != picture)
        {
            content.ShowPicture(picture);
        }
    }

    /// <summary>Acrescenta a bancos já existentes as técnicas cadastradas depois (ex.: yama-zuki e sukui-uke da Bassai Dai).</summary>
    private static async Task AddMissingTechniquesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var existing = await db.Techniques.Select(t => t.Id).ToListAsync(cancellationToken);
        foreach (var technique in SeedTechniques.All().Where(t => !existing.Contains(t.Id)))
        {
            technique.Cite(SeedSources.BestKarate2);
            technique.Cite(SeedSources.DynamicKarate);
            technique.SubmitForReview();
            db.Techniques.Add(technique);
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Acrescenta a bancos já existentes os termos cadastrados depois (ex.: as armas naturais).</summary>
    private static async Task AddMissingGlossaryTermsAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var sourceIds = (await db.Sources.Select(s => s.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.Sources.AddRange(SeedGlossary.Sources().Where(s => !sourceIds.Contains(s.Id)));

        var existing = (await db.GlossaryTerms.Select(t => t.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.GlossaryTerms.AddRange(SeedGlossary.All().Where(t => !existing.Contains(t.Id)));
        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Acrescenta o kumite combinado e o kumite de cada nível do exame da JKA, pelo Id.</summary>
    private static async Task AddMissingKumiteAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var sourceIds = (await db.Sources.Select(s => s.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.Sources.AddRange(SeedKumite.Sources().Where(s => !sourceIds.Contains(s.Id)));

        var formIds = (await db.KumiteForms.Select(f => f.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.KumiteForms.AddRange(SeedKumite.Forms().Where(f => !formIds.Contains(f.Id)));

        var requirementIds = (await db.KumiteRequirements.Select(r => r.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.KumiteRequirements.AddRange(SeedKumite.Requirements().Where(r => !requirementIds.Contains(r.Id)));

        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Acrescenta as regras de competição (WKF e JKA) e as fontes delas, pelo Id: o que já existe fica como está.</summary>
    private static async Task AddMissingCompetitionRulesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var sourceIds = (await db.Sources.Select(s => s.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.Sources.AddRange(SeedCompetition.Sources().Where(s => !sourceIds.Contains(s.Id)));

        var ruleIds = (await db.CompetitionRules.Select(r => r.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.CompetitionRules.AddRange(SeedCompetition.Rules().Where(r => !ruleIds.Contains(r.Id)));

        var rowIds = (await db.RuleComparisons.Select(r => r.Id).ToListAsync(cancellationToken)).ToHashSet();
        db.RuleComparisons.AddRange(SeedCompetition.Comparison().Where(r => !rowIds.Contains(r.Id)));

        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Leva ao banco as correções do passo a passo (posição no embusen, direção, notas).
    /// Só reescreve a kata cujo passo a passo mudou no código e que nunca foi editada pelo editor do site:
    /// depois da primeira edição, quem manda é o banco.
    /// </summary>
    private static async Task RefreshStepByStepAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var edited = await db.EditorialEvents
            .Where(e => e.ContentType == Domain.Editorial.ContentType.Kata && e.Action == Domain.Editorial.EditorialAction.Edited)
            .Select(e => e.ContentId)
            .Distinct()
            .ToListAsync(cancellationToken);

        foreach (var (kataId, movements) in SeedKatas.StepByStepMovements().Where(s => !edited.Contains(s.KataId)))
        {
            var kata = await db.Katas.FirstOrDefaultAsync(k => k.Id == kataId, cancellationToken);
            if (kata is null || Same(kata.Movements, movements))
            {
                continue;
            }

            var result = kata.DefineMovements(movements);
            if (result.IsFailure)
            {
                throw new InvalidOperationException(result.Error.Message);
            }
        }

        // Vídeos novos só entram em katas sem vídeo e nunca editadas: um vídeo trocado ou removido no editor fica como está.
        foreach (var (kataId, video) in SeedKatas.SeedVideos().Where(v => !edited.Contains(v.KataId)))
        {
            var kata = await db.Katas.FirstOrDefaultAsync(k => k.Id == kataId, cancellationToken);
            if (kata is { Video: null })
            {
                kata.ShowVideo(video);
            }
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static bool Same(IReadOnlyList<Domain.Katas.KataMovement> current, List<Domain.Katas.KataMovement> seed) =>
        current.Count == seed.Count &&
        current.OrderBy(m => m.Number).Zip(seed.OrderBy(m => m.Number)).All(pair =>
            pair.First.Number == pair.Second.Number &&
            pair.First.TechniqueId == pair.Second.TechniqueId &&
            pair.First.StanceId == pair.Second.StanceId &&
            pair.First.Side == pair.Second.Side &&
            pair.First.Level == pair.Second.Level &&
            pair.First.Facing == pair.Second.Facing &&
            pair.First.X.Equals(pair.Second.X) &&
            pair.First.Y.Equals(pair.Second.Y) &&
            pair.First.IsKiai == pair.Second.IsKiai &&
            pair.First.Notes == pair.Second.Notes);

    private static async Task SeedShotokanAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        db.Sources.AddRange(SeedSources.All());
        SeedHeritage(db);

        var shotokan = new Style(
            SeedIds.For("style:shotokan"),
            Slug.From("shotokan"),
            new JapaneseTerm("松濤館", "Shōtōkan", "Casa de Shōtō (pseudônimo de Funakoshi: \"ondas de pinheiro\")"),
            "Gichin Funakoshi (1868–1957)",
            "Estilo desenvolvido a partir do karatê de Okinawa levado ao Japão por Gichin Funakoshi. Caracteriza-se por bases longas e baixas, técnicas lineares e potentes e ênfase no kihon, nas katas e no kumite.");
        shotokan.Cite(SeedSources.MyWayOfLife);
        shotokan.Cite(SeedSources.Cook);
        shotokan.SubmitForReview();
        db.Styles.Add(shotokan);

        foreach (var technique in SeedTechniques.All())
        {
            technique.Cite(SeedSources.BestKarate2);
            technique.Cite(SeedSources.DynamicKarate);
            technique.SubmitForReview();
            db.Techniques.Add(technique);
        }

        db.Katas.AddRange(SeedKatas.All(shotokan.Id));
        db.KihonDrills.AddRange(SeedKihon.All());

        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Outros estilos, com fontes e fundadores. Roda a cada inicialização e só acrescenta o que falta,
    /// para que um banco já existente receba o conteúdo novo sem perder nada.
    /// </summary>
    private static async Task AddOtherStylesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var sourceIds = await db.Sources.Select(s => s.Id).ToListAsync(cancellationToken);
        db.Sources.AddRange(SeedStyles.Sources().Where(s => !sourceIds.Contains(s.Id)));

        var masterIds = await db.Masters.Select(m => m.Id).ToListAsync(cancellationToken);
        db.Masters.AddRange(SeedStyles.Masters().Where(m => !masterIds.Contains(m.Id)));

        var shotokan = await db.Styles.FirstOrDefaultAsync(s => s.Id == SeedIds.For("style:shotokan"), cancellationToken);
        if (shotokan is { Order: 0 })
        {
            SeedStyles.DescribeShotokan(shotokan);
        }

        var styleIds = await db.Styles.Select(s => s.Id).ToListAsync(cancellationToken);
        foreach (var (style, katas) in SeedStyles.All().Where(s => !styleIds.Contains(s.Style.Id)))
        {
            db.Styles.Add(style);
            db.Katas.AddRange(katas);
        }

        var eventIds = await db.HistoryEvents.Select(e => e.Id).ToListAsync(cancellationToken);
        db.HistoryEvents.AddRange(SeedStyleHistory.All().Where(e => !eventIds.Contains(e.Id)));

        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Fase 2: mestres, história, filosofia e graduação.</summary>
    private static void SeedHeritage(KaratepediaDbContext db)
    {
        db.Masters.AddRange(SeedMasters.All());
        db.HistoryEvents.AddRange(SeedHistory.All());
        db.Precepts.AddRange(SeedPhilosophy.All());
        db.GradingRanks.AddRange(SeedGrading.All());
        db.GlossaryTerms.AddRange(SeedGlossary.All());
    }
}
