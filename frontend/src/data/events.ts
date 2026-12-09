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
  description: string;
}

const HOME_ASSETS =
  'https://www.figma.com/api/mcp/asset/68fa1475-2e88-4acf-a0e5-5bc1d28471a7';
const DETAILS_ASSETS =
  'https://www.figma.com/api/mcp/asset/60e10b75-9682-4e8a-b806-a460ccfe8429';

export const HERO_IMAGE = `${HOME_ASSETS}/9e90b.png`;

export const STAT_ICONS = {
  participants: `${HOME_ASSETS}/5c065.png`,
  events: `${HOME_ASSETS}/690f8.png`,
  venues: `${HOME_ASSETS}/7f9dd.png`,
};

export const INFO_ICONS = {
  category: `${DETAILS_ASSETS}/da0b5.png`,
  venue: `${DETAILS_ASSETS}/3b395.png`,
  tickets: `${DETAILS_ASSETS}/8eb43.png`,
  date: `${DETAILS_ASSETS}/9d809.png`,
};

export const EVENTS: EventItem[] = [
  {
    id: 'electro-lille-night',
    title: 'Lille Électro Night',
    venue: 'Zénith de Lille',
    location: 'Lille, Hauts-de-France',
    date: '15 Mai 2026 • 20h30',
    category: 'Concert',
    pricePerTicket: 35,
    availableTickets: 120,
    image: `${HOME_ASSETS}/61009.png`,
    gallery: [
      `${DETAILS_ASSETS}/61009.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Une soirée électro exceptionnelle au Zénith de Lille réunissant des DJs de la scène européenne, avec scénographie lumineuse et son immersif.',
  },
  {
    id: 'aeronef-indie-live',
    title: 'Indie Session — L’Aéronef',
    venue: 'L’Aéronef (Euralille)',
    location: 'Lille, Hauts-de-France',
    date: '22 Mai 2026 • 20h00',
    category: 'Concert',
    pricePerTicket: 22,
    availableTickets: 64,
    image: `${HOME_ASSETS}/86cad.png`,
    gallery: [
      `${HOME_ASSETS}/86cad.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Découvrez les nouveaux talents rock et indie-pop de la métropole lilloise dans la salle mythique d’Euralille.',
  },
  {
    id: 'tech-summit-lille',
    title: 'Lille Tech & Archi Summit',
    venue: 'Lille Grand Palais',
    location: 'Lille, Hauts-de-France',
    date: '04 Juin 2026 • 09h00',
    category: 'Conférence',
    pricePerTicket: 49,
    availableTickets: 210,
    image: `${HOME_ASSETS}/93693.png`,
    gallery: [
      `${HOME_ASSETS}/93693.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Une journée de conférences, retours d’expérience et ateliers autour de l’architecture logicielle, du cloud et de l’IA à Lille Grand Palais.',
  },
  {
    id: 'festival-saint-sauveur',
    title: 'Festival Gare Saint-Sauveur',
    venue: 'Gare Saint-Sauveur',
    location: 'Lille, Hauts-de-France',
    date: '12 Juin 2026 • 18h00',
    category: 'Festival',
    pricePerTicket: 18,
    availableTickets: 180,
    image: `${HOME_ASSETS}/b6cf7.png`,
    gallery: [
      `${HOME_ASSETS}/b6cf7.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Expositions, concerts en plein air et food-trucks au cœur de la friche culturelle de la Gare Saint-Sauveur.',
  },
  {
    id: 'nuit-opera-lille',
    title: 'Nuit Symphonique à l’Opéra',
    venue: 'Opéra de Lille',
    location: 'Lille, Hauts-de-France',
    date: '20 Juin 2026 • 20h00',
    category: 'Spectacle',
    pricePerTicket: 42,
    availableTickets: 45,
    image: `${HOME_ASSETS}/93e61.png`,
    gallery: [
      `${HOME_ASSETS}/93e61.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Un programme symphonique inédit dans le cadre prestigieux de l’Opéra de Lille, accessible à tous les publics.',
  },
];
