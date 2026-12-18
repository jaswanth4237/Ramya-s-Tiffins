export const SPLASH_BRAND = 'I C S Y';
export const SPLASH_CAPTION = 'Developed by';
export const CREDIT_PREFIX = 'Developed by';

export const site = {
  name: "Ramya's Tiffins",
  tagline: 'A taste of tradition, served fresh.',
  coordinates: {
    latitude: 17.016149,
    longitude: 81.796729,
  },
  address: {
    street: 'Gopal Nagar Puntha, Near Nagammatalli Temple Road',
    cityPinCode: 'Rajahmundry, 533101',
  },
  phoneNumber: '93934 18576',
  hours: {
    morning: '7:00 AM - 11:00 AM',
    evening: '7:00 PM - 9:30 PM',
  },
};

export const businessAddress = `${site.address.street}, ${site.address.cityPinCode}`;

const { latitude, longitude } = site.coordinates;
const mapBounds = [
  longitude - 0.005,
  latitude - 0.005,
  longitude + 0.005,
  latitude + 0.005,
].map((coordinate) => coordinate.toFixed(6)).join(',');

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${latitude}%2C${longitude}`;
export const mapsEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(mapBounds)}&layer=mapnik&marker=${latitude}%2C${longitude}`;
