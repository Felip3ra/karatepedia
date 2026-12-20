/** Resultado de uma regra de negócio: sucesso com um valor, ou falha com a mensagem para quem usa o site. */
export type Result<T = void> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: string };

export const ok = <T = void>(value?: T): Result<T> => ({ ok: true, value: value as T });
export const fail = <T = never>(error: string): Result<T> => ({ ok: false, error });
