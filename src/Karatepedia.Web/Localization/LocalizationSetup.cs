using System.Globalization;
using Karatepedia.Web.Security;
using Microsoft.AspNetCore.Localization;

namespace Karatepedia.Web.Localization;

/// <summary>
/// Idiomas da interface. O conteúdo da enciclopédia continua em português (é o idioma das fontes revisadas);
/// o que muda é a navegação e os textos fixos do site.
/// </summary>
internal static class LocalizationSetup
{
    public const string DefaultCulture = "pt-BR";

    public static readonly IReadOnlyList<(string Code, string Name)> Languages =
    [
        ("pt-BR", "Português"),
        ("en", "English"),
    ];

    public static IServiceCollection AddKaratepediaLocalization(this IServiceCollection services)
    {
        services.AddLocalization(options => options.ResourcesPath = "Resources");
        services.Configure<RequestLocalizationOptions>(options =>
        {
            var cultures = Languages.Select(l => new CultureInfo(l.Code)).ToList();
            options.DefaultRequestCulture = new RequestCulture(DefaultCulture);
            options.SupportedCultures = cultures;
            options.SupportedUICultures = cultures;

            // Só a escolha explícita (cookie) muda o idioma; o site abre em português por padrão.
            options.RequestCultureProviders = [new CookieRequestCultureProvider()];
        });
        return services;
    }

    public static IEndpointRouteBuilder MapLanguageEndpoint(this IEndpointRouteBuilder app)
    {
        app.MapGet("/idioma/{code}", (string code, string? voltar, HttpContext context) =>
        {
            if (Languages.All(l => !string.Equals(l.Code, code, StringComparison.OrdinalIgnoreCase)))
            {
                return Results.NotFound();
            }

            var culture = Languages.First(l => string.Equals(l.Code, code, StringComparison.OrdinalIgnoreCase)).Code;
            context.Response.Cookies.Append(
                CookieRequestCultureProvider.DefaultCookieName,
                CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
                new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1), IsEssential = true, SameSite = SameSiteMode.Lax, HttpOnly = true });

            return Results.LocalRedirect(LocalUrl.Sanitize(voltar));
        });
        return app;
    }
}
