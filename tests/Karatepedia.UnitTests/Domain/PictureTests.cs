using Karatepedia.Domain.Common;

namespace Karatepedia.UnitTests.Domain;

public sealed class PictureTests
{
    private const string Url = "https://upload.wikimedia.org/wikipedia/commons/5/5b/Funakoshi_Gichin.jpg";
    private const string Page = "https://commons.wikimedia.org/wiki/File:Funakoshi_Gichin.jpg";

    [Theory]
    [InlineData("Domínio público")]
    [InlineData("Public domain")]
    [InlineData("CC0")]
    [InlineData("CC BY 3.0")]
    [InlineData("CC BY-SA 4.0")]
    public void Free_licenses_are_accepted(string license) =>
        Assert.True(Picture.Create(Url, Page, "Autor", license, null, "Legenda").IsSuccess);

    [Theory]
    [InlineData("CC BY-NC 4.0")]
    [InlineData("CC BY-ND 2.0")]
    [InlineData("CC BY-NC-SA 3.0")]
    [InlineData("Todos os direitos reservados")]
    [InlineData("")]
    public void Restricted_licenses_are_refused(string license) =>
        Assert.Equal(PictureErrors.NotFree, Picture.Create(Url, Page, "Autor", license, null, "Legenda").Error);

    [Fact]
    public void Images_from_other_sites_are_refused() =>
        Assert.Equal(PictureErrors.NotFromCommons,
            Picture.Create("https://exemplo.com/foto.jpg", Page, "Autor", "CC0", null, "Legenda").Error);

    [Fact]
    public void The_credit_needs_author_page_and_caption()
    {
        Assert.Equal(PictureErrors.MissingSourcePage, Picture.Create(Url, "https://exemplo.com", "Autor", "CC0", null, "Legenda").Error);
        Assert.Equal(PictureErrors.MissingAuthor, Picture.Create(Url, Page, " ", "CC0", null, "Legenda").Error);
        Assert.Equal(PictureErrors.MissingCaption, Picture.Create(Url, Page, "Autor", "CC0", null, "").Error);
    }
}
