import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthDialog } from './components/AuthDialog';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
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

type Route =
  | { page: 'home' }
  | { page: 'events' }
  | { page: 'details'; eventId: string };

function parseRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/events') return { page: 'events' };
  const eventId = clean.slice(1);
  return { page: 'details', eventId };
}

function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(getAccessToken()));
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const handleSelectEvent = (event: EventItem) => navigate(`/${event.id}`);
  const handleNavigateHome = () => navigate('/');
  const handleNavigateEvents = () => navigate('/events');

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setStats(null);
    setStatsError(null);
    setReloadKey((key) => key + 1);
  };

  const selectedEvent =
    route.page === 'details'
      ? events.find((e) => e.id === route.eventId) ?? null
      : null;

  return (
    <>
      <Navbar
        currentPage={route.page}
        user={authUser}
        isAuthLoading={isAuthLoading}
        onNavigateHome={handleNavigateHome}
        onNavigateEvents={handleNavigateEvents}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />
      {route.page === 'details' ? (
        selectedEvent ? (
          <DetailsPage
            event={selectedEvent}
            onBackHome={handleNavigateHome}
            onBackEvents={handleNavigateEvents}
            isAuthenticated={Boolean(authUser)}
            onRequireLogin={() => handleOpenAuth('login')}
            onReservationChanged={handleRetry}
          />
        ) : (
          <main className="container section">
            {isLoading ? (
              <p className="events-status" role="status">Chargement de l’événement…</p>
            ) : (
              <div className="events-status events-error">
                <p>Événement introuvable.</p>
                <button type="button" className="btn-primary" onClick={handleNavigateEvents}>
                  Voir tous les événements
                </button>
              </div>
            )}
          </main>
        )
      ) : route.page === 'events' ? (
        <EventsPage
          events={events}
          isLoading={isLoading}
          error={error}
          onRetry={handleRetry}
          onSelectEvent={handleSelectEvent}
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
