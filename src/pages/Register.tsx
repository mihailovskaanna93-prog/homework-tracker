import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useAuth } from '../hooks/useAuth';
import { errorMessage } from '../services/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Register() {
  const { t } = useI18n();
  const { signUp } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError(t('auth.needUsername'));
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError(t('auth.invalidEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.minPassword'));
      return;
    }
    if (password !== confirm) {
      setError(t('auth.passwordsDontMatch'));
      return;
    }

    setBusy(true);
    try {
      await signUp(email, password, username.trim());
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <GraduationCap size={20} aria-hidden="true" />
          {t('app.name')}
        </div>
        <h1 className="auth__title">{t('auth.createTitle')}</h1>
        <p className="auth__hint">{t('auth.createHint')}</p>

        <form className="auth__form" onSubmit={(e) => void handleSubmit(e)}>
          <div className="field">
            <label className="field__label" htmlFor="reg-username">
              {t('auth.username')}
            </label>
            <input
              id="reg-username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={50}
              autoComplete="username"
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="reg-email">
              {t('auth.email')}
            </label>
            <input
              id="reg-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="reg-password">
              {t('auth.password')}
            </label>
            <input
              id="reg-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <span className="form-hint">{t('auth.minPassword')}</span>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="reg-confirm">
              {t('auth.passwordConfirm')}
            </label>
            <input
              id="reg-confirm"
              className="input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn btn--block" disabled={busy}>
            {t('auth.signUp')}
          </button>
        </form>

        <div className="auth__switch">
          {t('auth.hasAccount')} <Link to="/login">{t('auth.login')}</Link>
        </div>
      </div>
    </div>
  );
}
