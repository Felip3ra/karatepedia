using Karatepedia.Domain.Common;
using Karatepedia.Domain.Styles;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Seed;

internal static class DataSeeder
{
    public static async Task SeedAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        await db.Database.EnsureCreatedAsync(cancellationToken);
        await SchemaUpgrader.AddMissingTablesAsync(db, cancellationToken);
        if (await db.Styles.AnyAsync(cancellationToken))
        {
            return;
        }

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
