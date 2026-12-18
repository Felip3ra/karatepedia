using Karatepedia.Application.Common;
using Karatepedia.Application.Features.Glossary;

namespace Karatepedia.UnitTests.Application;

public sealed class BodyWeaponMatcherTests
{
    private static JapaneseTermDto W(string romaji, string translation) => new("", romaji, translation);

    [Theory]
    [InlineData("Seiken (os dois primeiros nós dos dedos)", "Seiken", "Punho frontal")]
    [InlineData("Shutō (borda da mão)", "Shutō", "Mão em faca")]
    [InlineData("Empi / Hiji (cotovelo)", "Empi / Hiji", "Cotovelo")]
    [InlineData("Koshi ou haisoku (peito do pé)", "Koshi / Jōsokutei", "Planta anterior do pé")]
    [InlineData("Koshi ou haisoku (peito do pé)", "Haisoku", "Peito do pé")]
    [InlineData("Sola do pé (sokutei)", "Teisoku / Sokutei", "Sola do pé")]
    [InlineData("Antebraços", "Ude", "Antebraço")]
    [InlineData("Palma ou antebraço", "Ude", "Antebraço")]
    public void Recognizes_the_weapon_in_the_contact_surface(string surface, string romaji, string translation) =>
        Assert.True(BodyWeaponMatcher.Uses(surface, W(romaji, translation)));

    [Theory]
    [InlineData("Uraken (dorso dos nós)", "Seiken", "Punho frontal")]
    [InlineData("Nakadaka-ippon-ken", "Ippon-ken", "Punho de um nó")]
    [InlineData("Ponta dos dedos (shihon)", "Tsumasaki", "Ponta dos dedos do pé")]
    [InlineData("Palma", "Teishō", "Base da palma")]
    [InlineData(null, "Seiken", "Punho frontal")]
    public void Does_not_mix_up_similar_names(string? surface, string romaji, string translation) =>
        Assert.False(BodyWeaponMatcher.Uses(surface, W(romaji, translation)));
}
