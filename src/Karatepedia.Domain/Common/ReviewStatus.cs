namespace Karatepedia.Domain.Common;

/// <summary>Situação editorial do conteúdo.</summary>
public enum ReviewStatus
{
    /// <summary>Em escrita.</summary>
    Draft = 0,

    /// <summary>Escrito e com fontes, aguardando revisão técnica de um faixa preta.</summary>
    PendingReview = 1,

    /// <summary>Validado por revisor qualificado.</summary>
    Reviewed = 2,
}
