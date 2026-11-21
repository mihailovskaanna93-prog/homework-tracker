import { useState, type FormEvent } from 'react';
import { LogOut, Trash2 } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useAuth } from '../hooks/useAuth';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { errorMessage } from '../services/errors';
import { changePassword, deleteAccount } from '../services/authService';
import type { DateFormat, Language, Theme } from '../types';

export function Settings() {
  const { t, theme, lang, dateFormat } = useI18n();
  const { user, profile, setProfile, signOut } = useAuth();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [usernameMsg, setUsernameMsg] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveUsername = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setBusy(true);
    setUsernameMsg(null);
    try {
      await setProfile({ username: username.trim() });
      setUsernameMsg(t('set.usernameUpdated'));
    } catch (err) {
      setUsernameMsg(errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordError(null);
    if (newPassword.length < 6) {
      setPasswordError(t('auth.minPassword'));
      return;
    }
    setBusy(true);
    try {
      await changePassword(newPassword);
      setNewPassword('');
      setPasswordMsg(t('set.passwordChanged'));
    } catch (err) {
      setPasswordError(errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteAccount();
      // Сессия закроется → редирект на вход произойдёт автоматически.
      await signOut().catch(() => undefined);
    } catch (err) {
      alert(errorMessage(err, t));
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="settings">
      <h1>{t('set.title')}</h1>

      {/* Аккаунт */}
      <section className="card settings__card">
        <div className="card__title" style={{ marginBottom: 0 }}>
          {t('set.account')}
        </div>

        <form className="settings__form" onSubmit={(e) => void saveUsername(e)}>
          <div className="field">
            <label className="field__label" htmlFor="set-username">
              {t('set.username')}
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="set-username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={50}
              />
              <button type="submit" className="btn" disabled={busy || !username.trim()}>
                {t('common.save')}
              </button>
            </div>
            {usernameMsg && <span className="settings__success">{usernameMsg}</span>}
          </div>
        </form>

        <div className="field">
          <label className="field__label" htmlFor="set-email">
            {t('set.email')}
          </label>
          <input id="set-email" className="input" value={user?.email ?? ''} readOnly disabled />
          <span className="form-hint">{t('set.emailReadonly')}</span>
        </div>
      </section>

      {/* Оформление */}
      <section className="card settings__card">
        <div className="card__title" style={{ marginBottom: 0 }}>
          {t('set.appearance')}
        </div>

        <div className="settings__row">
          <div className="settings__row-text">
            <span className="settings__row-label">{t('set.theme')}</span>
          </div>
          <div className="segmented" role="radiogroup" aria-label={t('set.theme')}>
            {(['light', 'dark'] as Theme[]).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={theme === value}
                className={`segmented__btn${theme === value ? ' segmented__btn--active' : ''}`}
                onClick={() => void setProfile({ theme: value })}
              >
                {value === 'light' ? t('set.themeLight') : t('set.themeDark')}
              </button>
            ))}
          </div>
        </div>

        <div className="settings__row">
          <div className="settings__row-text">
            <span className="settings__row-label">{t('set.language')}</span>
          </div>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={lang}
            onChange={(e) => void setProfile({ language: e.target.value as Language })}
            aria-label={t('set.language')}
          >
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="settings__row">
          <div className="settings__row-text">
            <span className="settings__row-label">{t('set.dateFormat')}</span>
          </div>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={dateFormat}
            onChange={(e) => void setProfile({ date_format: e.target.value as DateFormat })}
            aria-label={t('set.dateFormat')}
          >
            <option value="dd.mm.yyyy">ДД.ММ.ГГГГ</option>
            <option value="mm/dd/yyyy">ММ/ДД/ГГГГ</option>
            <option value="yyyy-mm-dd">ГГГГ-ММ-ДД</option>
          </select>
        </div>
      </section>

      {/* Пароль */}
      <section className="card settings__card">
        <div className="card__title" style={{ marginBottom: 0 }}>
          {t('set.password')}
        </div>
        <form className="settings__form" onSubmit={(e) => void savePassword(e)}>
          <div className="field">
            <label className="field__label" htmlFor="set-password">
              {t('set.newPassword')}
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="set-password"
                className="input"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t('auth.minPassword')}
                autoComplete="new-password"
              />
              <button type="submit" className="btn" disabled={busy}>
                {t('set.changePassword')}
              </button>
            </div>
            {passwordMsg && <span className="settings__success">{passwordMsg}</span>}
            {passwordError && <span className="form-error">{passwordError}</span>}
          </div>
        </form>
      </section>

      {/* Данные */}
      <section className="card settings__card">
        <div className="card__title" style={{ marginBottom: 0 }}>
          {t('set.data')}
        </div>
        <div className="settings__row">
          <div className="settings__row-text">
            <span className="settings__row-label">{t('set.syncHint')}</span>
          </div>
        </div>
        <div className="settings__row">
          <button type="button" className="btn btn--secondary" onClick={() => setConfirmSignOut(true)}>
            <LogOut size={16} aria-hidden="true" />
            {t('auth.signOut')}
          </button>
        </div>
      </section>

      {/* Опасная зона */}
      <section className="card settings__card settings__danger">
        <div className="card__title" style={{ marginBottom: 0, color: 'var(--danger)' }}>
          {t('set.danger')}
        </div>
        <div className="settings__row">
          <div className="settings__row-text">
            <span className="settings__row-label">{t('set.deleteAccount')}</span>
            <span className="settings__row-hint">{t('set.deleteAccountHint')}</span>
          </div>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmDelete(true)}
            disabled={busy}
          >
            <Trash2 size={16} aria-hidden="true" />
            {t('set.deleteAccount')}
          </button>
        </div>
      </section>

      {confirmSignOut && (
        <ConfirmDialog
          title={t('set.signOutTitle')}
          message={t('auth.signOut') + '?'}
          confirmLabel={t('auth.signOut')}
          onConfirm={async () => {
            await signOut();
            setConfirmSignOut(false);
          }}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title={t('set.deleteAccount')}
          message={t('set.deleteAccountConfirm')}
          onConfirm={() => handleDelete()}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}
