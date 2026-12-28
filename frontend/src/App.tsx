import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthDialog } from './components/AuthDialog';
import { HomePage } from './pages/HomePage';
import { DetailsPage } from './pages/DetailsPage';
import { fetchEvents, fetchEventStats, type EventStats } from './api/events';
import {
  AuthApiError,
  clearAccessToken,
  fetchCurrentUser,
  getAccessToken,
  type AuthMode,
  type AuthenticatedUser,
} from './api/auth';
import type { EventItem } from './data/events';

function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(getAccessToken()));
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const controller = new AbortController();
    fetchCurrentUser(token, controller.signal)
      .then(setAuthUser)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        if (cause instanceof AuthApiError && [401, 403].includes(cause.status)) {
          clearAccessToken();
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsAuthLoading(false);
      });

    return () => controller.abort();
  }, []);

  const handleOpenAuth = (mode: AuthMode) => setAuthMode(mode);
  const handleCloseAuth = useCallback(() => setAuthMode(null), []);
  const handleAuthenticated = useCallback((user: AuthenticatedUser) => {
    setAuthUser(user);
    setAuthMode(null);
  }, []);
  const handleLogout = useCallback(() => {
    clearAccessToken();
    setAuthUser(null);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchEvents(controller.signal)
      .then(setEvents)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(
          cause instanceof Error
            ? cause.message
            : 'Une erreur inattendue empêche le chargement des événements.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    fetchEventStats(controller.signal)
      .then(setStats)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setStatsError(
          cause instanceof Error
            ? cause.message
            : 'Une erreur inattendue empêche le chargement des statistiques.',
        );
      });

    return () => controller.abort();
  }, [reloadKey]);

  const handleSelectEvent = (event: EventItem) => {
    setSelectedEvent(event);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setSelectedEvent(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setStats(null);
    setStatsError(null);
    setReloadKey((key) => key + 1);
  };

  return (
    <>
      <Navbar
        currentPage={selectedEvent ? 'details' : 'home'}
        user={authUser}
        isAuthLoading={isAuthLoading}
        onNavigateHome={handleNavigateHome}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />
      {selectedEvent ? (
        <DetailsPage
          event={selectedEvent}
          onBackHome={handleNavigateHome}
        />
      ) : (
        <HomePage
          events={events}
          stats={stats}
          isLoading={isLoading}
          error={error}
          statsError={statsError}
          onRetry={handleRetry}
          onSelectEvent={handleSelectEvent}
        />
      )}
      {authMode && (
        <AuthDialog
          key={authMode}
          initialMode={authMode}
          onClose={handleCloseAuth}
          onAuthenticated={handleAuthenticated}
        />
      )}
      <Footer />
    </>
  );
}

export default App;
