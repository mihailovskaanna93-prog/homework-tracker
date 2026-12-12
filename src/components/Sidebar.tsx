import {
  CalendarDays,
  ChartBar,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import type { TKey } from '../i18n/strings';

interface NavItem {
  to: string;
  labelKey: TKey;
  icon: LucideIcon;
}

const ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/homework', labelKey: 'nav.homework', icon: ClipboardList },
  { to: '/calendar', labelKey: 'nav.calendar', icon: CalendarDays },
  { to: '/subjects', labelKey: 'nav.subjects', icon: GraduationCap },
  { to: '/statistics', labelKey: 'nav.statistics', icon: ChartBar },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

interface Props {
  open: boolean;
  onNavigate(): void;
}

export function Sidebar({ open, onNavigate }: Props) {
  const { t } = useI18n();

  return (
    <nav
      className={`sidebar${open ? ' sidebar--open' : ''}`}
      aria-label={t('nav.menu')}
    >
      <div className="sidebar__brand">
        <GraduationCap size={22} className="sidebar__brand-icon" aria-hidden="true" />
        {t('app.name')}
      </div>
      {ITEMS.map(({ to, labelKey, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
          }
          onClick={onNavigate}
        >
          <Icon size={18} aria-hidden="true" />
          {t(labelKey)}
        </NavLink>
      ))}
      <div className="sidebar__footer">v1.0 · React + TypeScript</div>
    </nav>
  );
}
