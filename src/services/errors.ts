import type { TKey } from '../i18n/strings';

/** Ошибка приложения с локализованным ключом сообщения. */
export class AppError extends Error {
  readonly key: TKey;
  readonly vars?: Record<string, string | number>;

  constructor(key: TKey, vars?: Record<string, string | number>) {
    super(key);
    this.name = 'AppError';
    this.key = key;
    this.vars = vars;
  }
}

/** Преобразует любую ошибку в локализованное сообщение. */
export function errorMessage(e: unknown, t: (key: TKey, vars?: Record<string, string | number>) => string): string {
  if (e instanceof AppError) return t(e.key, e.vars);
  return t('common.error');
}
