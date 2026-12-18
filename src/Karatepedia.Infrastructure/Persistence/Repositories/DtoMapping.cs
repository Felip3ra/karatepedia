using Karatepedia.Application.Common;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Sources;
using Karatepedia.Domain.Techniques;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

internal static class DtoMapping
{
    public static JapaneseTermDto ToDto(this JapaneseTerm term) => new(term.Kanji, term.Romaji, term.Translation);

    public static TechniqueRefDto ToRef(this Technique technique) =>
        new(technique.Slug.Value, technique.Name.Romaji, technique.Name.Kanji, technique.Name.Translation);

    public static IReadOnlyList<CitationDto> ToDtos(this IEnumerable<Citation> citations, IReadOnlyDictionary<Guid, Source> sources) =>
        citations
            .Where(c => sources.ContainsKey(c.SourceId))
            .Select(c =>
            {
                var s = sources[c.SourceId];
                return new CitationDto(s.Id, s.Title, s.Author, s.Year, s.Reliability, c.Locator);
            })
            .OrderBy(c => c.Reliability)
            .ToList();
}
