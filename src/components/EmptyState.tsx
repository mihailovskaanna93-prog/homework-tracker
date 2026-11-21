import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import type { TKey } from '../i18n/strings';

interface Props {
  icon?: LucideIcon;
  title: TKey;
  hint?: TKey;
}

export function EmptyState({ icon: Icon = Inbox, title, hint }: Props) {
  const { t } = useI18n();
  return (
    <div className="state">
      <Icon size={36} className="state__icon" aria-hidden="true" />
      <div className="state__title">{t(title)}</div>
      {hint && <div className="state__hint">{t(hint)}</div>}
    </div>
  );
}
