using System.Text;
using System.Xml.Linq;
using Karatepedia.Application.Features.Katas;
using Karatepedia.Application.Features.Masters;
using Karatepedia.Application.Features.Techniques;
using Mediator;

namespace Karatepedia.Web;

/// <summary>robots.txt e sitemap.xml gerados a partir do conteúdo, para os buscadores.</summary>
internal static class SeoEndpoints
{
    private static readonly XNamespace SitemapNs = "http://www.sitemaps.org/schemas/sitemap/0.9";

    /// <summary>Páginas fixas indexáveis (configurações, busca e erros ficam de fora).</summary>
    private static readonly string[] StaticPaths =
    [
        "/", "/estilos", "/katas", "/tecnicas", "/kihon", "/mestres", "/historia", "/filosofia", "/graduacao", "/glossario", "/treino", "/roleta", "/quiz", "/flashcards", "/diario", "/fontes",
    ];

    public static IEndpointRouteBuilder MapSeoEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/robots.txt", (HttpRequest request) =>
            Results.Text(
                $"User-agent: *\nAllow: /\nDisallow: /busca\nDisallow: /configuracoes\n\nSitemap: {BaseUrl(request)}/sitemap.xml\n",
                "text/plain; charset=utf-8"));

        app.MapGet("/sitemap.xml", async (HttpRequest request, IMediator mediator, CancellationToken ct) =>
        {
            var paths = new List<string>(StaticPaths);

            var katas = await mediator.Send(new ListKatasQuery(), ct);
            if (katas.IsSuccess)
            {
                paths.AddRange(katas.Value.Select(k => $"/katas/{k.Slug}"));
            }

            var styles = await mediator.Send(new Karatepedia.Application.Features.Styles.ListStylesQuery(), ct);
            if (styles.IsSuccess)
            {
                paths.AddRange(styles.Value.Select(s => $"/estilos/{s.Slug}"));
            }

            var techniques = await mediator.Send(new ListTechniquesQuery(), ct);
            if (techniques.IsSuccess)
            {
                paths.AddRange(techniques.Value.Select(t => $"/tecnicas/{t.Slug}"));
            }

            var masters = await mediator.Send(new ListMastersQuery(), ct);
            if (masters.IsSuccess)
            {
                paths.AddRange(masters.Value.Select(m => $"/mestres/{m.Slug}"));
            }

            var baseUrl = BaseUrl(request);
            var xml = new XDocument(
                new XDeclaration("1.0", "utf-8", null),
                new XElement(SitemapNs + "urlset",
                    paths.Distinct().Select(p => new XElement(SitemapNs + "url", new XElement(SitemapNs + "loc", baseUrl + p)))));

            return Results.Text(xml.Declaration + "\n" + xml.Root, "application/xml; charset=utf-8", Encoding.UTF8);
        });

        return app;
    }

    private static string BaseUrl(HttpRequest request) => $"{request.Scheme}://{request.Host}{request.PathBase}";
}
