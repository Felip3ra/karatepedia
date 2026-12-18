namespace Karatepedia.Application.Abstractions;

/// <summary>Papéis da área administrativa.</summary>
public static class Roles
{
    /// <summary>Gerencia usuários e papéis.</summary>
    public const string Admin = "Admin";

    /// <summary>Faixa preta que aprova ou devolve conteúdo.</summary>
    public const string Reviewer = "Revisor";

    /// <summary>Escreve conteúdo e o envia para revisão.</summary>
    public const string Editor = "Editor";

    /// <summary>Para o atributo [Authorize(Roles = ...)], que exige uma constante.</summary>
    public const string AnyStaff = Admin + "," + Reviewer + "," + Editor;

    public const string CanReview = Admin + "," + Reviewer;

    public static readonly IReadOnlyList<string> All = [Admin, Reviewer, Editor];

    /// <summary>Qualquer papel da equipe editorial.</summary>
    public static readonly IReadOnlyList<string> Staff = All;
}

public sealed record CurrentUserInfo(string Id, string Name, IReadOnlySet<string> Roles)
{
    public bool IsInAnyRole(IEnumerable<string> roles) => roles.Any(Roles.Contains);
}

/// <summary>Usuário autenticado da requisição atual (ou nulo, se anônimo).</summary>
public interface ICurrentUser
{
    Task<CurrentUserInfo?> GetAsync(CancellationToken cancellationToken);
}

/// <summary>Mensagens que exigem um dos papéis listados. Verificado pelo AuthorizationBehavior.</summary>
public interface IRequireRole
{
    IReadOnlyList<string> RequiredRoles { get; }
}

/// <summary>Limpa o cache das consultas públicas quando o conteúdo muda.</summary>
public interface IContentCache
{
    void InvalidateAll();
}
