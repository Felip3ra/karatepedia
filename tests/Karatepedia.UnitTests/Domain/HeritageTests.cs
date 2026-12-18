using Karatepedia.Domain.Common;
using Karatepedia.Domain.Masters;

namespace Karatepedia.UnitTests.Domain;

public sealed class HeritageTests
{
    private static Master NewMaster(int? born, int? died) =>
        new(Guid.NewGuid(), Slug.From("mestre-teste"), new JapaneseTerm("", "Mestre Teste", ""), MasterEra.Okinawa, 1, born, died, "Shuri", "Mestre", "Resumo.");

    [Fact]
    public void Master_cannot_die_before_being_born() =>
        Assert.Throws<ArgumentException>(() => NewMaster(1900, 1850));

    [Fact]
    public void Master_accepts_unknown_dates() =>
        Assert.Null(NewMaster(null, null).BirthYear);

    [Fact]
    public void Teachers_are_not_duplicated()
    {
        var master = NewMaster(1900, 1950).LearnedFrom("itosu-anko", "itosu-anko").LearnedFrom("itosu-anko");
        Assert.Single(master.Teachers);
    }

    [Fact]
    public void Master_without_citation_cannot_be_submitted()
    {
        var result = NewMaster(1900, 1950).SubmitForReview();
        Assert.True(result.IsFailure);
    }
}
