using System.Diagnostics;
using Karatepedia.Domain.Common;
using Mediator;
using Microsoft.Extensions.Logging;

namespace Karatepedia.Application.Behaviors;

/// <summary>Registra cada mensagem processada, o tempo gasto e falhas de negócio.</summary>
public sealed class LoggingBehavior<TMessage, TResponse>(ILogger<LoggingBehavior<TMessage, TResponse>> logger)
    : IPipelineBehavior<TMessage, TResponse>
    where TMessage : notnull, IMessage
{
    public async ValueTask<TResponse> Handle(
        TMessage message,
        MessageHandlerDelegate<TMessage, TResponse> next,
        CancellationToken cancellationToken)
    {
        var name = typeof(TMessage).Name;
        var stopwatch = Stopwatch.StartNew();

        var response = await next(message, cancellationToken);

        stopwatch.Stop();
        if (response is IResult { IsSuccess: false } failed)
        {
            logger.LogWarning("{Message} falhou em {Elapsed} ms: {Code} - {Error}", name, stopwatch.ElapsedMilliseconds, failed.Error.Code, failed.Error.Message);
        }
        else if (logger.IsEnabled(LogLevel.Debug))
        {
            logger.LogDebug("{Message} processada em {Elapsed} ms", name, stopwatch.ElapsedMilliseconds);
        }

        return response;
    }
}
