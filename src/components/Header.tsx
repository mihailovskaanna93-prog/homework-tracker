import { Menu } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useAuth } from '../hooks/useAuth';

interface Props {
  title: string;
  onOpenMenu(): void;
}

export function Header({ title, onOpenMenu }: Props) {
  const { t } = useI18n();
  const { profile } = useAuth();

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <button
          type="button"
          className="header__burger"
          onClick={onOpenMenu}
          aria-label={t('nav.openMenu')}
        >
          <Menu size={18} />
        </button>
        <div style={{ minWidth: 0 }}>
          <div className="header__title">{title}</div>
          {profile && <div className="header__subtitle">{profile.username}</div>}
        </div>
      </div>
      <div className="header__right">{/* Зарезервировано под действия страницы */}</div>
    </header>
  );
}
