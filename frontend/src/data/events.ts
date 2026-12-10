export interface EventItem {
  id: string;
  title: string;
  venue: string;
  location: string;
  date: string;
  category: string;
  pricePerTicket: number;
  availableTickets: number;
  image: string | null;
  gallery: [string | null, string | null, string | null];
  description?: string;
}

const HOME_ASSETS =
  'https://www.figma.com/api/mcp/asset/68fa1475-2e88-4acf-a0e5-5bc1d28471a7';

export const STAT_ICONS = {
  participants: `https://t3.ftcdn.net/jpg/20/64/17/06/360_F_2064170622_2QZ9VHhm7KIecFv5tOe0dCVe3ptvH9Up.jpg`,
  events: `${HOME_ASSETS}/690f8.png`,
  venues: `${HOME_ASSETS}/7f9dd.png`,
};

export const INFO_ICONS = {
  category: `https://static.thenounproject.com/png/1041139-200.png`,
  venue: `https://static.thenounproject.com/png/79187-200.png`,
  tickets: `https://as1.ftcdn.net/jpg/00/45/23/02/1000_F_45230209_CtHys0f0kR1QJslwR5b9s4LExqIO2nf4.jpghttps://t4.ftcdn.net/jpg/21/03/43/25/360_F_2103432502_u1bjVQfearyTLpqUwu3Mvkmj6CGXJIz7.jpg`,
  date: `https://png.pngtree.com/png-vector/20210402/ourmid/pngtree-simple-line-date-black-and-white-calendar-icon-png-image_3189627.jpg`,
};
