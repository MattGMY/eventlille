import { DEFAULT_EVENT_IMAGES, STAT_ICONS, type EventItem } from '../data/events';
import type { EventStats } from '../api/events';

interface HomePageProps {
  events: EventItem[];
  stats: EventStats | null;
  isLoading: boolean;
  error: string | null;
  statsError: string | null;
  onRetry: () => void;
  onSelectEvent: (event: EventItem) => void;
}

export function HomePage({
  events,
  stats,
  isLoading,
  error,
  statsError,
  onRetry,
  onSelectEvent,
}: HomePageProps) {
  const heroImage = events[0]?.image ?? DEFAULT_EVENT_IMAGES.concert;
  const scrollToEvents = () => {
    document.getElementById('featured-events')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="container">
      {/* Hero Section */}
      <section className="hero">
        <div>
          <h1 className="hero-title">
            Vivez les meilleurs
            <br />
            événements à Lille
          </h1>
          <p className="hero-subtitle">
            Réservez vos billets en quelques clics pour les concerts, festivals,
            conférences et spectacles de la métropole lilloise.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={scrollToEvents}
          >
            Voir la billetterie
          </button>

          <div className="hero-stats">
            <div className="stat-item">
              <img src={STAT_ICONS.participants} alt="" className="stat-icon" />
              <p className="stat-value">
                {stats ? stats.participants.toLocaleString('fr-FR') : '—'}{' '}
                <span>participants</span>
              </p>
            </div>
            <div className="stat-item">
              <img src={STAT_ICONS.events} alt="" className="stat-icon" />
              <p className="stat-value">
                {stats ? stats.events.toLocaleString('fr-FR') : '—'}{' '}
                <span>événements</span>
              </p>
            </div>
            <div className="stat-item">
              <img src={STAT_ICONS.venues} alt="" className="stat-icon" />
              <p className="stat-value">
                {stats ? stats.venues.toLocaleString('fr-FR') : '—'}{' '}
                <span>salles à Lille</span>
              </p>
            </div>
          </div>
          {statsError && (
            <div className="events-error" role="alert">
              <p>{statsError}</p>
              <button type="button" className="btn-primary" onClick={onRetry}>
                Réessayer
              </button>
            </div>
          )}
        </div>

        <div className="hero-image-wrap">
          <img
            src={heroImage}
            alt="Événement à Lille mis en avant"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_EVENT_IMAGES.concert;
            }}
          />
        </div>
      </section>

      {/* Featured Events Section */}
      <section id="featured-events" className="section">
        <h2 className="section-title">À l’affiche à Lille</h2>
        {isLoading && <p className="events-status" role="status">Chargement des événements…</p>}
        {error && (
          <div className="events-status events-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-primary" onClick={onRetry}>
              Réessayer
            </button>
          </div>
        )}
        {!isLoading && !error && events.length === 0 && (
          <p className="events-status">Aucun événement n’est disponible pour le moment.</p>
        )}
        {!isLoading && !error && events.length > 0 && (
          <div className="most-picked-grid">
            {events.map((event, index) => (
              <article
                key={event.id}
                className={`card-featured ${index === 0 ? 'tall' : ''}`}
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
                <div className={`card-badge ${index === 0 ? 'blue' : ''}`}>
                  Dès {event.pricePerTicket}€
                </div>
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
