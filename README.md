# Ramya's Tiffins

A polished, responsive restaurant website for Ramya's Tiffins in Rajahmundry, Andhra Pradesh. The site presents the morning and evening menu, restaurant story, location, opening hours, contact details, and a visual food gallery.

## Features

- Responsive navigation for desktop and mobile
- Morning and evening tiffin menus
- Animated menu cards and page sections
- Food image gallery
- Opening hours and contact information
- Google Maps location link and OpenStreetMap embed
- Reduced-motion support
- Mobile-friendly layout
- Accessible navigation and image labels

## Tech Stack

- [React 19](https://react.dev/)
- [Vite 6](https://vite.dev/)
- [Framer Motion](https://motion.dev/)
- [Lucide React](https://lucide.dev/)
- Vanilla CSS

## Project Structure

```text
Ramya's Tiffens/
├── public/
│   └── images/              # Logos, food images, and SVG placeholders
├── src/
│   ├── App.jsx              # Page content, menu data, and components
│   ├── main.jsx             # React application entry point
│   └── styles.css           # Global and responsive styles
├── index.html               # HTML entry point and page metadata
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Vite will print the local URL, usually `http://localhost:5173`.

### Build for production

```bash
npm run build
```

The optimized production output is written to `dist/`.

### Preview the production build

```bash
npm run preview
```

## Content and Customization

Most restaurant-specific content is located near the top of `src/App.jsx`.

### Business details

Update `BUSINESS_DETAILS` to change the address, phone number, and opening hours:

```jsx
const BUSINESS_DETAILS = {
  address: 'Gopal Nagar Puntha, Near Nagammatalli Temple Road',
  cityPinCode: 'Rajahmundry, 533101',
  phoneNumber: '93934 18576',
  morningHours: '7:00 AM - 11:00 AM',
  eveningHours: '7:00 PM - 9:30 PM',
};
```

Update `BUSINESS_COORDINATES` to change the map position:

```jsx
const BUSINESS_COORDINATES = {
  latitude: 17.016149,
  longitude: 81.796729,
};
```

### Menu items

The `menuData` object in `src/App.jsx` contains:

- `morning.items` for morning tiffins
- `evening.items` for evening batter products

Each item supports fields such as `name`, `desc`, `image`, `price`, `status`, `tag`, and gallery layout options.

### Images

Place menu and branding images in `public/images/`. The image paths used by the app start with `/images/`, for example:

```text
/images/idli.webp
/images/dosa.webp
/images/ramyas-logo-badge-character.png
```

For optimized loading, use appropriately sized WebP or AVIF images for menu photography.

### Styles

Global styles and responsive breakpoints are maintained in `src/styles.css`.

## Deployment

Build the site, then publish the generated `dist/` directory to a static hosting provider.

Example platforms include:

- Netlify
- Vercel
- GitHub Pages
- Cloudflare Pages
- Firebase Hosting

Because this is a Vite single-page application, configure the host to serve `index.html` as the application entry point.

## Browser Support

The site targets current versions of Chrome, Edge, Firefox, and Safari.

## License

All rights reserved unless a project license is added.
