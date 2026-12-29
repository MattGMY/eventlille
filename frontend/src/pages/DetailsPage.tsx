import { useState } from 'react';
import { DEFAULT_EVENT_IMAGES, INFO_ICONS, type EventItem } from '../data/events';
import {
  createReservation,
  payReservation,
  type PaymentResponse,
  type ReservationResponse,
} from '../api/reservations';

interface DetailsPageProps {
  event: EventItem;
  onBackHome: () => void;
  onBackEvents: () => void;
  isAuthenticated: boolean;
  onRequireLogin: () => void;
  onReservationChanged: () => void;
}

export function DetailsPage({
  event,
  onBackHome,
  onBackEvents,
  isAuthenticated,
  onRequireLogin,
  onReservationChanged,
}: DetailsPageProps) {
  const [tickets, setTickets] = useState(2);
  const [reservation, setReservation] = useState<ReservationResponse | null>(null);
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = tickets * event.pricePerTicket;

  async function handleReserve() {
    if (!isAuthenticated) {
      onRequireLogin();
      return;
    }
    if (event.ticketCategoryId === null) {
      setError('Aucune catégorie de billet disponible.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setPayment(null);
    try {
      const res = await createReservation(event.ticketCategoryId, tickets);
      setReservation(res);
      onReservationChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de la réservation.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePay(statusName: 'SUCCES' | 'REFUSE') {
    if (!reservation) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await payReservation(reservation.id, statusName);
      setPayment(res);
      onReservationChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors du paiement.');
    } finally {
      setIsSubmitting(false);
    }
  }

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
              disabled={isSubmitting || Boolean(reservation)}
              onClick={() => setTickets((n) => Math.max(1, n - 1))}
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
              disabled={isSubmitting || Boolean(reservation)}
              onClick={() => setTickets((n) => Math.min(event.availableTickets, n + 1))}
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

          {error && (
            <p className="registration-error" role="alert" style={{ marginBottom: 12 }}>
              {error}
            </p>
          )}

          {!reservation && (
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={isSubmitting || event.availableTickets === 0}
              onClick={handleReserve}
            >
              {isSubmitting ? 'Réservation…' : 'Continuer la réservation'}
            </button>
          )}

          {reservation && payment?.payment_status !== 'SUCCES' && (
            <div style={{ display: 'grid', gap: 10 }}>
              <div className="booking-confirm" role="status" style={{ marginTop: 0 }}>
                Réservation #{reservation.id} créée (<strong>{reservation.status}</strong>).
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={isSubmitting}
                onClick={() => handlePay('SUCCES')}
              >
                {isSubmitting ? 'Paiement…' : `Payer ${total}€ (Succès)`}
              </button>
              <button
                type="button"
                className="nav-link"
                disabled={isSubmitting}
                onClick={() => handlePay('REFUSE')}
              >
                Simuler un refus
              </button>
            </div>
          )}

          {payment && (
            <div
              className={payment.payment_status === 'SUCCES' ? 'booking-confirm' : 'registration-error'}
              role="status"
              style={{ marginTop: 12 }}
            >
              Paiement <strong>{payment.payment_status}</strong> ({payment.amount}€) — Réservation :{' '}
              <strong>{payment.reservation_status}</strong>.
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
