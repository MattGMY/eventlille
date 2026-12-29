import { useState } from 'react';
import { DEFAULT_EVENT_IMAGES, type EventItem } from '../data/events';

interface EventsPageProps {
  events: EventItem[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectEvent: (event: EventItem) => void;
}

export function EventsPage({
  events,
  isLoading,
  error,
  onRetry,
  onSelectEvent,
}: EventsPageProps) {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const filteredEvents = query
    ? events.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.venue.toLowerCase().includes(query) ||
          event.category.toLowerCase().includes(query),
      )
    : events;

  return (
    <main className="container">
      <section className="events-header">
        <div>
          <h1 className="events-title">Tous les événements</h1>
          <p className="events-subtitle">
            Découvrez et réservez vos places pour les prochains événements à Lille.
          </p>
        </div>

        <input
          type="search"
          className="events-search"
          placeholder="Rechercher un événement, une salle…"
          aria-label="Rechercher un événement"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        {isLoading && <p className="events-status" role="status">Chargement des événements…</p>}
        {error && (
          <div className="events-status events-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-primary" onClick={onRetry}>
              Réessayer
            </button>
          </div>
        )}
        {!isLoading && !error && filteredEvents.length === 0 && (
          <p className="events-status">Aucun événement trouvé.</p>
        )}
        {!isLoading && !error && filteredEvents.length > 0 && (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <article
                key={event.id}
                className="card-featured"
                onClick={() => onSelectEvent(event)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEvent(event);
                  }
                }}
              >
                <img
                  src={event.image}
                  alt={event.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_EVENT_IMAGES.concert;
                  }}
                />
                <div className="card-overlay" />
                <div className="card-badge blue">Dès {event.pricePerTicket}€</div>
                <div className="card-info">
                  <h3>{event.title}</h3>
                  <p>
                    {event.venue} • {event.date}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
