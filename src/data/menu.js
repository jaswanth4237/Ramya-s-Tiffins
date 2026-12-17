export const menuData = {
  morning: {
    label: 'Morning tiffins',
    timeRange: '7:00 - 11:00',
    stampPrice: 25,
    stampLabel: 'every plate',
    items: [
      { name: 'Idli', desc: 'Soft, cloud-light idlis, steamed fresh each morning.', image: '/images/idli.webp', imageWidth: 720, imageHeight: 480, price: 25, status: 'Available', tag: 'A morning favorite', galleryOrder: 0, gallerySize: 'gallery-idli' },
      { name: 'Dosa', desc: 'Golden, crisp-edged and beautifully light.', image: '/images/dosa.webp', imageWidth: 720, imageHeight: 480, price: 25, status: 'Available', tag: 'Made to order', galleryOrder: 3, gallerySize: 'gallery-dosa' },
      { name: 'Poori', desc: 'Golden, puffed pooris, made fresh and served warm.', image: '/images/poori.webp', imageWidth: 960, imageHeight: 720, price: 25, status: 'Available', tag: 'Comfort food', imageCredit: { author: 'Dr. Chinchu C.', href: 'https://commons.wikimedia.org/wiki/File:Poori_Masala_Tamil_Nadu.jpg' }, galleryOrder: 4, gallerySize: 'gallery-poori' },
      { name: 'Gare', desc: 'Traditional South Indian garelu, crisp and savory.', image: '/images/gare.webp', imageWidth: 960, imageHeight: 720, price: 25, status: 'Available', tag: 'Andhra classic', imageCredit: { author: 'JVRKPRASAD', href: 'https://commons.wikimedia.org/wiki/File:Garelu_(Urad_dal).jpg' }, galleryOrder: 5, gallerySize: 'gallery-gare' },
      { name: 'Onion Bajji', desc: 'Crispy onion fritters, seasoned and fried golden.', image: '/images/onion-bajji.webp', imageWidth: 960, imageHeight: 1280, price: 25, status: 'Available', tag: 'A little crunch', imageCredit: { author: 'Yakshitha', href: 'https://commons.wikimedia.org/wiki/File:Onion_Bajji.jpg' }, galleryOrder: 2, gallerySize: 'gallery-onion' },
      { name: 'Mysore Bajji', desc: 'Golden, fluffy Mysore bajji with a crisp outside.', image: '/images/mysore-bajji.webp', imageWidth: 440, imageHeight: 440, price: 25, status: 'Available', tag: 'Freshly fried', imageCredit: { author: 'Kavaljeet Singh', href: 'https://commons.wikimedia.org/wiki/File:Mysore_Bonda_and_Puri_Bhaji_of_Rameshwaram_Cafe.jpg' }, galleryOrder: 1, gallerySize: 'gallery-mysore' },
    ],
  },
  evening: {
    label: 'Evening items',
    timeRange: '7:00 PM - 9:30 PM',
    stampPrice: 15,
    stampLabel: 'evening batter',
    items: [
      { name: 'Idli batter', image: '/images/idli-batter-placeholder.svg', imageWidth: 512, imageHeight: 512, price: 15, status: 'Available', tag: 'Ready to steam' },
      { name: 'Dosa batter', image: '/images/dosa-batter-placeholder.svg', imageWidth: 512, imageHeight: 512, price: 15, status: 'Available', tag: 'Ready to pour' },
    ],
  },
};

export const featuredItems = menuData.morning.items;
