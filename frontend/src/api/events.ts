import { DEFAULT_EVENT_IMAGES, type EventItem } from '../data/events';

interface ApiTicketCategory {
  cat_name: string;
  price: number;
  available_quantity: number;
  id: number;
}

interface ApiEvent {
  id: number;
  title: string;
  date: string;
  image: string | null;
  venue: { name: string; image: string | null } | null;
  categories: ApiTicketCategory[];
}

export interface EventStats {
  participants: number;
  events: number;
  venues: number;
}

function formatEventDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Paris',
  })
    .format(date)
    .replace(' à ', ' • ');
}

function isValidImageUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

function toEventItem(event: ApiEvent): EventItem {
  const categories = [...event.categories].sort((a, b) => a.price - b.price);
  const eventImage = isValidImageUrl(event.image) ? event.image.trim() : null;
  const venueImage = isValidImageUrl(event.venue?.image) ? event.venue!.image!.trim() : null;

  const mainImage = eventImage ?? venueImage ?? DEFAULT_EVENT_IMAGES.concert;
  const secondImage =
    venueImage && venueImage !== mainImage ? venueImage : DEFAULT_EVENT_IMAGES.venue;
  const thirdImage =
    mainImage === DEFAULT_EVENT_IMAGES.stage
      ? DEFAULT_EVENT_IMAGES.concert
      : DEFAULT_EVENT_IMAGES.stage;

  return {
    id: String(event.id),
    title: event.title,
    venue: event.venue?.name ?? 'Lieu à confirmer',
    location: 'Lille, Hauts-de-France',
    date: formatEventDate(event.date),
    category: categories[0]?.cat_name ?? 'Événement',
    pricePerTicket: categories[0]?.price ?? 0,
    availableTickets: categories.reduce(
      (total, category) => total + category.available_quantity,
      0,
    ),
    image: mainImage,
    gallery: [mainImage, secondImage, thirdImage],
    ticketCategoryId: categories[0]?.id ?? null,
  };
}

function getApiUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  return apiUrl.replace(/\/$/, '');
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${getApiUrl()}${path}`, { signal });

  if (!response.ok) {
    throw new Error(`Erreur lors du chargement des données (HTTP ${response.status}).`);
  }

  return response.json() as Promise<T>;
}

export async function fetchEvents(signal?: AbortSignal): Promise<EventItem[]> {
  const events = await getJson<ApiEvent[]>('/events', signal);
  return events.map(toEventItem);
}

export function fetchEventStats(signal?: AbortSignal): Promise<EventStats> {
  return getJson<EventStats>('/events/stats', signal);
}
