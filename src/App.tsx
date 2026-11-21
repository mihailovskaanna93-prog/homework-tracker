import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, GraduationCap } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useI18n } from './hooks/useI18n';
import { backendMode } from './services/supabase';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LoadingState } from './components/LoadingState';
import { DataProvider } from './hooks/useData';
import { Dashboard } from './pages/Dashboard';
import { HomeworkPage } from './pages/Homework';
import { CalendarPage } from './pages/CalendarPage';
import { Subjects } from './pages/Subjects';
import { Statistics } from './pages/Statistics';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import type { TKey } from './i18n/strings';

/** Экран настройки: production-сборка без переменных Supabase. */
function SetupScreen() {
  const { t } = useI18n();
  return (
    <div className="setup">
      <div className="card setup__card">
        <div className="auth__brand">
          <GraduationCap size={20} aria-hidden="true" />
          {t('app.name')}
        </div>
        <h1>{t('setup.title')}</h1>
        <p className="form-hint">{t('setup.hint')}</p>
        <ol className="setup__list">
          <li>{t('setup.step1')}</li>
          <li>{t('setup.step2')}</li>
          <li>{t('setup.step3')}</li>
          <li>{t('setup.step4')}</li>
        </ol>
        <p className="form-hint">{t('setup.docs')}</p>
      </div>
    </div>
  );
}

const PAGE_TITLES: Record<string, TKey> = {
  '/': 'nav.dashboard',
  '/homework': 'nav.homework',
  '/calendar': 'nav.calendar',
  '/subjects': 'nav.subjects',
  '/statistics': 'nav.statistics',
  '/settings': 'nav.settings',
};

/** Каркас авторизованного приложения: sidebar + шапка + контент. */
function AppLayout({ children, titleKey }: { children: React.ReactNode; titleKey: TKey }) {
  const { t } = useI18n();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Закрываем мобильное меню при переходе.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="layout">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}
      <div className="main">
        {backendMode === 'local' && (
          <div className="preview-banner">
            <AlertTriangle size={15} aria-hidden="true" />
            {t('preview.banner')}
          </div>
        )}
        <Header title={t(titleKey)} onOpenMenu={() => setMenuOpen(true)} />
        <div className="main__inner">{children}</div>
      </div>
    </div>
  );
}

/** Приватный маршрут: без сессии — на вход. */
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuth();
  if (initializing) return <LoadingState />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Публичные страницы (вход/регистрация): при сессии — на главную. */
function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuth();
  if (initializing) return <LoadingState />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const location = useLocation();

  // Заголовок шапки по текущему пути.
  const titleKey = PAGE_TITLES[location.pathname] ?? 'nav.dashboard';

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <Dashboard />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route
        path="/homework"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <HomeworkPage />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <CalendarPage />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route
        path="/subjects"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <Subjects />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route
        path="/statistics"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <Statistics />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <DataProvider>
              <AppLayout titleKey={titleKey}>
                <Settings />
              </AppLayout>
            </DataProvider>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  const navigate = useNavigate();
  const { user, initializing } = useAuth();

  // Авто-редирект со входа после восстановления сессии (замена устаревшего state).
  useEffect(() => {
    const path = window.location.pathname;
    if (!initializing && user && (path.endsWith('/login') || path.endsWith('/register'))) {
      navigate('/', { replace: true });
    }
  }, [initializing, user, navigate]);

  // Production-сборка без Supabase — экран настройки вместо приложения.
  if (backendMode === 'unconfigured') {
    return <SetupScreen />;
  }

  return <AppRoutes />;
}
