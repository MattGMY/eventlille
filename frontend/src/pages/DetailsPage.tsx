import { useState } from 'react';
import { DEFAULT_EVENT_IMAGES, INFO_ICONS, type EventItem } from '../data/events';

interface DetailsPageProps {
  event: EventItem;
  onBackHome: () => void;
  onBackEvents: () => void;
}

export function DetailsPage({ event, onBackHome, onBackEvents }: DetailsPageProps) {
  const [tickets, setTickets] = useState(2);
  const [booked, setBooked] = useState(false);

  const total = tickets * event.pricePerTicket;

  return (
    <main className="container">
      {/* Header & Breadcrumb */}
      <section className="details-header">
        <div className="breadcrumb">
          <button type="button" onClick={onBackHome}>
            Accueil
          </button>
          {' / '}
          <button type="button" onClick={onBackEvents}>
            Événements
          </button>
          {' / '}
          <strong>{event.title}</strong>
        </div>

        <div className="details-title-block">
          <h1>{event.title}</h1>
          <p>
            {event.venue} — {event.location}
          </p>
        </div>

        <div />
      </section>

      {/* Gallery + Booking side by side */}
      <section className="details-main">
        <div>
          <div className="gallery-grid" aria-label="Galerie photos">
            <div className="gallery-main">
              <img
                src={event.gallery[0]}
                alt={`${event.title} vue principale`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_EVENT_IMAGES.concert;
                }}
              />
            </div>
            <div className="gallery-sub">
              <img
                src={event.gallery[1]}
                alt={`${event.title} vue 2`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_EVENT_IMAGES.venue;
                }}
              />
            </div>
            <div className="gallery-sub">
              <img
                src={event.gallery[2]}
                alt={`${event.title} vue 3`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_EVENT_IMAGES.stage;
                }}
              />
            </div>
          </div>

          {event.description && (
            <>
              <h2 className="about-title">À propos de l’événement</h2>
              <p className="about-text">{event.description}</p>
            </>
          )}

          <div className="amenities-grid">
            <div className="amenity-item">
              <img src={INFO_ICONS.category} alt="" />
              <p>
                <strong>{event.category}</strong>
              </p>
            </div>
            <div className="amenity-item">
              <img src={INFO_ICONS.venue} alt="" />
              <p>
                <strong>{event.venue}</strong>
              </p>
            </div>
            <div className="amenity-item">
              <img src={INFO_ICONS.tickets} alt="" />
              <p>
                <strong>{event.availableTickets}</strong> places dispo
              </p>
            </div>
            <div className="amenity-item">
              <img src={INFO_ICONS.date} alt="" />
              <p>
                <strong>{event.date}</strong>
              </p>
            </div>
          </div>
        </div>

        <aside className="booking-card">
          <h2>Réserver des billets</h2>
          <p className="booking-price">
            {event.pricePerTicket}€ <span>/ billet</span>
          </p>

          <label className="booking-label" htmlFor="tickets-stepper">
            Nombre de billets
          </label>
          <div id="tickets-stepper" className="stepper">
            <button
              type="button"
              className="btn-minus"
              aria-label="Diminuer le nombre de billets"
              onClick={() => {
                setBooked(false);
                setTickets((n) => Math.max(1, n - 1));
              }}
            >
              -
            </button>
            <span>
              {tickets} {tickets > 1 ? 'billets' : 'billet'}
            </span>
            <button
              type="button"
              className="btn-plus"
              aria-label="Augmenter le nombre de billets"
              onClick={() => {
                setBooked(false);
                setTickets((n) => Math.min(event.availableTickets, n + 1));
              }}
            >
              +
            </button>
          </div>

          <p className="booking-total">
            Total à payer : <strong>{total}€</strong> pour{' '}
            <strong>
              {tickets} {tickets > 1 ? 'billets' : 'billet'}
            </strong>
          </p>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => setBooked(true)}
          >
            Continuer la réservation
          </button>

          {booked && (
            <div className="booking-confirm" role="status">
              Réservation pré-enregistrée pour <strong>{event.title}</strong> ({tickets}{' '}
              {tickets > 1 ? 'billets' : 'billet'} — {total}€).
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
