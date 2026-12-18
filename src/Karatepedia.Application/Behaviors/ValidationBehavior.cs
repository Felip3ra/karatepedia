using System.Collections.Concurrent;
using System.Reflection;
using FluentValidation;
using Karatepedia.Domain.Common;
using Mediator;

namespace Karatepedia.Application.Behaviors;

/// <summary>
/// Executa os validadores FluentValidation da mensagem antes do handler.
/// Se a resposta for um Result, devolve falha de validação em vez de lançar exceção.
/// </summary>
public sealed class ValidationBehavior<TMessage, TResponse>(IEnumerable<IValidator<TMessage>> validators)
    : IPipelineBehavior<TMessage, TResponse>
    where TMessage : notnull, IMessage
{
    public async ValueTask<TResponse> Handle(
        TMessage message,
        MessageHandlerDelegate<TMessage, TResponse> next,
        CancellationToken cancellationToken)
    {
        var failures = new List<FluentValidation.Results.ValidationFailure>();
        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(message, cancellationToken);
            failures.AddRange(result.Errors);
        }

        if (failures.Count == 0)
        {
            return await next(message, cancellationToken);
        }

        var error = Error.Validation(
            $"{typeof(TMessage).Name}.Invalid",
            string.Join(" ", failures.Select(f => f.ErrorMessage).Distinct()));

        return ResultFailureFactory.TryCreate<TResponse>(error, out var failure)
            ? failure
            : throw new ValidationException(failures);
    }
}

internal static class ResultFailureFactory
{
    private static readonly ConcurrentDictionary<Type, MethodInfo?> Cache = new();

    public static bool TryCreate<TResponse>(Error error, out TResponse response)
    {
        var method = Cache.GetOrAdd(typeof(TResponse), static type =>
            typeof(IResult).IsAssignableFrom(type)
                ? type.GetMethods(BindingFlags.Public | BindingFlags.Static | BindingFlags.DeclaredOnly)
                    .SingleOrDefault(m => m.Name == nameof(Result.Failure)
                        && !m.IsGenericMethodDefinition
                        && m.ReturnType == type
                        && m.GetParameters() is [{ ParameterType: var p }] && p == typeof(Error))
                : null);

        if (method is null)
        {
            response = default!;
            return false;
        }

        response = (TResponse)method.Invoke(null, [error])!;
        return true;
    }
}
