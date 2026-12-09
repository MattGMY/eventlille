import { EVENTS, HERO_IMAGE, STAT_ICONS, type EventItem } from '../data/events';

interface HomePageProps {
  onSelectEvent: (event: EventItem) => void;
}

export function HomePage({ onSelectEvent }: HomePageProps) {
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
                80,409 <span>participants</span>
              </p>
            </div>
            <div className="stat-item">
              <img src={STAT_ICONS.events} alt="" className="stat-icon" />
              <p className="stat-value">
                862 <span>événements</span>
              </p>
            </div>
            <div className="stat-item">
              <img src={STAT_ICONS.venues} alt="" className="stat-icon" />
              <p className="stat-value">
                45 <span>salles à Lille</span>
              </p>
            </div>
          </div>
        </div>

        <div className="hero-image-wrap">
          <img src={HERO_IMAGE} alt="Événement à Lille mis en avant" />
        </div>
      </section>

      {/* Featured Events Section */}
      <section id="featured-events" className="section">
        <h2 className="section-title">À l’affiche à Lille</h2>
        <div className="most-picked-grid">
          {EVENTS.map((event, index) => (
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
              <img src={event.image} alt={event.title} />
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
      </section>
    </main>
  );
}
