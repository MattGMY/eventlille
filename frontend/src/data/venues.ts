export interface Venue {
  id: string;
  name: string;
  location: string;
  pricePerNight: number;
  image: string;
  gallery: [string, string, string];
  description: string;
  featured?: boolean;
  amenities: {
    bedrooms: number;
    livingRooms: number;
    wifiMbps: number;
    acUnits: number;
  };
}

const HOME_ASSETS =
  'https://www.figma.com/api/mcp/asset/68fa1475-2e88-4acf-a0e5-5bc1d28471a7';
const DETAILS_ASSETS =
  'https://www.figma.com/api/mcp/asset/60e10b75-9682-4e8a-b806-a460ccfe8429';

export const HERO_IMAGE = `${HOME_ASSETS}/9e90b.png`;

export const STAT_ICONS = {
  travelers: `${HOME_ASSETS}/5c065.png`,
  cities: `${HOME_ASSETS}/7f9dd.png`,
  treasures: `${HOME_ASSETS}/690f8.png`,
};

export const AMENITY_ICONS = {
  bedroom: `${DETAILS_ASSETS}/da0b5.png`,
  livingroom: `${DETAILS_ASSETS}/3b395.png`,
  wifi: `${DETAILS_ASSETS}/8eb43.png`,
  ac: `${DETAILS_ASSETS}/9d809.png`,
};

export const VENUES: Venue[] = [
  {
    id: 'blue-origin-fams',
    name: 'Blue Origin Fams',
    location: 'Galle, Sri Lanka',
    pricePerNight: 50,
    image: `${HOME_ASSETS}/61009.png`,
    gallery: [
      `${DETAILS_ASSETS}/61009.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Un lieu idéal pour organiser vos événements privés ou professionnels dans un cadre lumineux et modulable, avec un accès rapide aux commodités.',
    featured: true,
    amenities: {
      bedrooms: 1,
      livingRooms: 1,
      wifiMbps: 10,
      acUnits: 2,
    },
  },
  {
    id: 'ocean-land',
    name: 'Ocean Land',
    location: 'Trincomalee, Sri Lanka',
    pricePerNight: 22,
    image: `${HOME_ASSETS}/86cad.png`,
    gallery: [
      `${HOME_ASSETS}/86cad.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Espace convivial face à l’horizon, parfait pour des rencontres, ateliers et réceptions en petit comité.',
    amenities: {
      bedrooms: 2,
      livingRooms: 1,
      wifiMbps: 25,
      acUnits: 2,
    },
  },
  {
    id: 'stark-house',
    name: 'Stark House',
    location: 'Malang, Indonesia',
    pricePerNight: 85,
    image: `${HOME_ASSETS}/93693.png`,
    gallery: [
      `${HOME_ASSETS}/93693.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Architecture contemporaine et grands volumes adaptés aux conférences, lancements et séminaires.',
    amenities: {
      bedrooms: 3,
      livingRooms: 2,
      wifiMbps: 50,
      acUnits: 4,
    },
  },
  {
    id: 'vinna-vill',
    name: 'Vinna Vill',
    location: 'Malang, Indonesia',
    pricePerNight: 62,
    image: `${HOME_ASSETS}/b6cf7.png`,
    gallery: [
      `${HOME_ASSETS}/b6cf7.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Cadre chaleureux et arboré pour des événements sur mesure, avec espaces intérieurs et extérieurs.',
    amenities: {
      bedrooms: 2,
      livingRooms: 1,
      wifiMbps: 20,
      acUnits: 3,
    },
  },
  {
    id: 'bobobox',
    name: 'Bobobox',
    location: 'Medan, Indonesia',
    pricePerNight: 72,
    image: `${HOME_ASSETS}/93e61.png`,
    gallery: [
      `${HOME_ASSETS}/93e61.png`,
      `${DETAILS_ASSETS}/ade79.png`,
      `${DETAILS_ASSETS}/5e376.png`,
    ],
    description:
      'Lieu moderne et connecté, pensé pour accueillir vos équipes et invités en toute simplicité.',
    amenities: {
      bedrooms: 2,
      livingRooms: 2,
      wifiMbps: 40,
      acUnits: 2,
    },
  },
];
