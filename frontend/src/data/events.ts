export interface EventItem {
  id: string;
  title: string;
  venue: string;
  location: string;
  date: string;
  category: string;
  pricePerTicket: number;
  availableTickets: number;
  image: string;
  gallery: [string, string, string];
  description?: string;
  ticketCategoryId: number | null;
}

export const DEFAULT_EVENT_IMAGES = {
  concert: '/images/event-concert.jpg',
  venue: '/images/event-venue.jpg',
  stage: '/images/event-stage.jpg',
} as const;

const svgIcon = (content: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`,
  )}`;

const LOCATION_PIN_ICON = svgIcon(
  '<path d="M16 29s9-8.2 9-15a9 9 0 1 0-18 0c0 6.8 9 15 9 15z" fill="#eef2ff" stroke="#152c5b"/><circle cx="16" cy="14" r="3.2" fill="#ffffff" stroke="#3252df"/>',
);

export const STAT_ICONS = {
  participants: svgIcon(
    '<circle cx="13" cy="10" r="4" fill="#eef2ff" stroke="#152c5b"/><path d="M5 26v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" fill="#eef2ff" stroke="#152c5b"/><path d="M21 7.2a3.5 3.5 0 0 1 0 6.6" stroke="#3252df"/><path d="M23 18.5a5 5 0 0 1 4 4.9V26" stroke="#3252df"/>',
  ),
  events: svgIcon(
    '<rect x="4" y="6" width="24" height="22" rx="3" fill="#eef2ff" stroke="#152c5b"/><path d="M4 12h24M10 3v5M22 3v5" stroke="#152c5b"/><path d="M16 15.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#ffffff" stroke="#3252df"/>',
  ),
  venues: LOCATION_PIN_ICON,
};

export const INFO_ICONS = {
  category: svgIcon(
    '<path d="M4 15.2V6a2 2 0 0 1 2-2h9.2a2 2 0 0 1 1.4.6l11.2 11.2a2 2 0 0 1 0 2.8l-9.2 9.2a2 2 0 0 1-2.8 0L4.6 16.6a2 2 0 0 1-.6-1.4z" fill="#eef2ff" stroke="#152c5b"/><circle cx="10.5" cy="10.5" r="2.2" fill="#3252df"/>',
  ),
  venue: LOCATION_PIN_ICON,
  tickets: svgIcon(
    '<path d="M4 10a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v3.5a2.5 2.5 0 0 0 0 5V22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3.5a2.5 2.5 0 0 0 0-5V10z" fill="#eef2ff" stroke="#152c5b"/><path d="M20 9v2.5M20 14.8v2.4M20 20.5V23M9 14h6M9 18h4" stroke="#3252df"/>',
  ),
  date: svgIcon(
    '<rect x="4" y="6" width="24" height="22" rx="3" fill="#eef2ff" stroke="#152c5b"/><path d="M4 12h24M10 3v5M22 3v5M18 17.5h5M18 21.5h3" stroke="#152c5b"/><rect x="9" y="16" width="5" height="5" rx="1" fill="#ffffff" stroke="#3252df"/>',
  ),
};
