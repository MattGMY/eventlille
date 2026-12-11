import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { RegisterDialog } from './components/RegisterDialog';
import { HomePage } from './pages/HomePage';
import { DetailsPage } from './pages/DetailsPage';
import { fetchEvents, fetchEventStats, type EventStats } from './api/events';
import type { EventItem } from './data/events';

function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);

  const handleOpenRegisterDialog = () => setIsRegisterDialogOpen(true);
  const handleCloseRegisterDialog = useCallback(() => setIsRegisterDialogOpen(false), []);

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
        onNavigateHome={handleNavigateHome}
        onRegister={handleOpenRegisterDialog}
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
      {isRegisterDialogOpen && (
        <RegisterDialog onClose={handleCloseRegisterDialog} />
      )}
      <Footer />
    </>
  );
}

export default App;
