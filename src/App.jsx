import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';
import Splash from './components/splash/Splash.jsx';
import FooterCredit from './components/layout/FooterCredit.jsx';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight,
  Clock3, MapPin, Menu as MenuIcon, Phone, ShoppingBag, X,
} from 'lucide-react';

const BUSINESS_DETAILS = {
  address: 'Gopal Nagar Puntha, Near Nagammatalli Temple Road',
  cityPinCode: 'Rajahmundry, 533101',
  phoneNumber: '93934 18576',
  morningHours: '7:00 AM - 11:00 AM',
  eveningHours: '7:00 PM - 9:30 PM',
};
const BUSINESS_COORDINATES = {
  latitude: 17.016149,
  longitude: 81.796729,
};
const businessAddress = `${BUSINESS_DETAILS.address}, ${BUSINESS_DETAILS.cityPinCode}`;
const mapsLink = `https://www.google.com/maps/search/?api=1&query=${BUSINESS_COORDINATES.latitude}%2C${BUSINESS_COORDINATES.longitude}`;
const mapBounds = [
  BUSINESS_COORDINATES.longitude - 0.005,
  BUSINESS_COORDINATES.latitude - 0.005,
  BUSINESS_COORDINATES.longitude + 0.005,
  BUSINESS_COORDINATES.latitude + 0.005,
].map((coordinate) => coordinate.toFixed(6)).join(',');
const mapsEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(mapBounds)}&layer=mapnik&marker=${BUSINESS_COORDINATES.latitude}%2C${BUSINESS_COORDINATES.longitude}`;

// TODO: Replace the batter illustrations with real photos in /public/images.
const menuData = {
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
const featuredItems = menuData.morning.items;
const gallery = [...menuData.morning.items]
  .sort((first, second) => first.galleryOrder - second.galleryOrder)
  .map((item) => ({
  name: item.name,
  image: item.image,
  imageWidth: item.imageWidth,
  imageHeight: item.imageHeight,
  size: item.gallerySize,
}));

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

function SectionHeading({ eyebrow, title, copy, light = false }) {
  return (
    <motion.div className={`section-heading${light ? ' section-heading-light' : ''}`} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </motion.div>
  );
}

function useScrollReveal(dependency, threshold = 0.18) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const targets = [...container.querySelectorAll('[data-scroll-reveal]:not(.in)')];
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('in'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold });

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [dependency, threshold]);

  return containerRef;
}

function revealElementsInViewport() {
  const targets = document.querySelectorAll(
    '.rv:not(.in), .card:not(.in), .t:not(.in), .menu-card:not(.in), .step-card:not(.in), .gallery-item:not(.in), [data-scroll-reveal]:not(.in), .hero-headline .ln:not(.in), .menu-heading .ln:not(.in)',
  );
  const revealThreshold = window.innerHeight * 0.9;

  targets.forEach((target) => {
    const rect = target.getBoundingClientRect();
    if (rect.top < revealThreshold && rect.bottom > 0) target.classList.add('in');
  });
}

function usePageScrollEffects() {
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    const stage = page?.querySelector('.stage');
    const processSection = document.querySelector('.process-section');
    const stepsGrid = processSection?.querySelector('.steps-grid');
    const stepCards = stepsGrid?.querySelectorAll('.step-card') ?? [];
    const galleryTiles = document.querySelectorAll('.gallery-item');
    if (!page) return undefined;

    let frame = 0;
    const updateScrollEffects = () => {
      frame = 0;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const viewportHeight = window.innerHeight;
      const progress = reduceMotion ? 1 : Math.min(1, window.scrollY / (window.innerHeight * 1.1));
      page.style.setProperty('--w', progress.toFixed(3));
      page.style.setProperty('--hero-wedge-shift', `${progress * 14}%`);
      page.style.setProperty('--menu-wedge-shift', `${progress * 30}%`);
      stage?.style.setProperty('--parallax-y', `${reduceMotion ? 0 : window.scrollY * 0.1}px`);
      revealElementsInViewport();

      if (processSection && stepsGrid) {
        const stepsTop = stepsGrid.getBoundingClientRect().top;
        const stepProgress = reduceMotion
          ? 1
          : Math.max(0, Math.min(1, (viewportHeight * 0.82 - stepsTop) / (viewportHeight * 0.5)));
        const isMobile = window.matchMedia('(max-width: 900px)').matches;
        stepsGrid.style.setProperty('--sp', stepProgress.toFixed(3));
        stepCards.forEach((card, index) => {
          const isOn = reduceMotion || (isMobile
            ? card.getBoundingClientRect().top < viewportHeight * 0.88
            : stepProgress >= index * 0.25 + 0.04);
          card.classList.toggle('on', isOn);
        });
        processSection.style.setProperty('--by', `${processSection.getBoundingClientRect().top * 0.12}px`);
      }

      galleryTiles.forEach((tile) => {
        if (reduceMotion) {
          tile.style.setProperty('--py', '0px');
          return;
        }
        const rect = tile.getBoundingClientRect();
        if (rect.bottom < -viewportHeight || rect.top > viewportHeight * 2) return;
        const center = rect.top + rect.height / 2;
        const offset = ((center - viewportHeight / 2) / viewportHeight) * -22;
        tile.style.setProperty('--py', `${offset.toFixed(2)}px`);
      });
    };
    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollEffects);
    };
    const handleResize = () => {
      revealElementsInViewport();
      handleScroll();
    };
    const revealTimer = window.setTimeout(revealElementsInViewport, 700);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(revealTimer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return pageRef;
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const links = [['Home', '#home'], ['Our Menu', '#menu'], ['Morning Tiffins', '#morning'], ['Evening Tiffins', '#evening'], ['About Us', '#about'], ['Contact', '#contact']];
  const closeMenu = () => setOpen(false);
  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Main navigation">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Ramya's Tiffins home">
          <img className="brand-icon" src="/images/ramyas-logo-badge-character.png" alt="Ramya's Tiffins character badge logo" width="48" height="48" />
          <span className="brand-name">Ramya's <b>Tiffins</b></span>
        </a>
        <div className={`nav-links${open ? ' nav-open' : ''}`}>
          {links.map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}
          <a className="nav-cta" href="#menu" onClick={closeMenu}>View menu <ArrowUpRight size={15} /></a>
        </div>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open}>
          {open ? <X size={23} /> : <MenuIcon size={23} />}
        </button>
      </nav>
    </header>
  );
}

function DishCarousel() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const item = featuredItems[activeIndex];
  const nextItem = featuredItems[(activeIndex + 1) % featuredItems.length];
  const secondNextItem = featuredItems[(activeIndex + 2) % featuredItems.length];

  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % featuredItems.length);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [activeIndex, shouldReduceMotion]);

  const selectItem = (index) => {
    setActiveIndex((index + featuredItems.length) % featuredItems.length);
  };

  return (
    <div
      className="stage hero-reveal"
      style={{ '--reveal-delay': '.3s' }}
      aria-label={`Featured ${item.name}, ₹${item.price}`}
      role="group"
    >
      <div className="ring" aria-hidden="true" />
      <div className="mini m1">
        <img src={nextItem.image} alt={`Next dish: ${nextItem.name}`} width="160" height="160" loading="eager" decoding="async" />
      </div>
      <div className="mini m2">
        <img src={secondNextItem.image} alt={`Then: ${secondNextItem.name}`} width="160" height="160" loading="eager" decoding="async" />
      </div>
      <div className="plate">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={item.name}
            src={item.image}
            alt={item.name}
            width={item.imageWidth}
            height={item.imageHeight}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, rotate: -6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          />
        </AnimatePresence>
      </div>
      <div className="tag">
        <strong>{item.name}</strong><span>₹{item.price} / plate</span>
      </div>
      <div className="ctl">
        <button type="button" onClick={() => selectItem(activeIndex - 1)} aria-label="Previous dish">
          <ChevronLeft size={17} />
        </button>
        <span className="showcase-count">{String(activeIndex + 1).padStart(2, '0')} <i>/</i> {String(featuredItems.length).padStart(2, '0')}</span>
        <button type="button" onClick={() => selectItem(activeIndex + 1)} aria-label="Next dish">
          <ChevronRight size={17} />
        </button>
        <div className="dots" role="group" aria-label="Choose a featured dish">
          {featuredItems.map((food, index) => (
            <button
              type="button"
              key={food.name}
              className={index === activeIndex ? 'on' : ''}
              aria-label={`Show ${food.name}`}
              aria-pressed={index === activeIndex}
              onClick={() => selectItem(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero({ isReady }) {
  return (
    <section className={`hero${isReady ? ' hero-ready' : ''}`} id="home">
      <div className="wedge hero-wedge" aria-hidden="true" />
      <div className="wedge-line hero-wedge-line" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy">
          <h1 className="hero-headline">
            <span className="ln a"><span>Start your day</span></span>
            <span className="ln m"><span>with something</span></span>
            <span className="ln c"><span>Delicious</span></span>
          </h1>
          <p className="hero-subtext hero-reveal" style={{ '--reveal-delay': '.3s' }}>Freshly prepared South Indian tiffins, authentic flavors, and the taste of home.</p>
          <div className="hero-actions hero-reveal" style={{ '--reveal-delay': '.65s' }}>
            <a className="button button-orange" href="#menu">Explore our menu <ArrowRight size={17} /></a>
            <a className="button button-quiet" href="#how-it-works"><span className="play-icon">↗</span> How it works</a>
          </div>
        </div>
        <DishCarousel />
      </div>
      <div className="hero-footer">
        <div><b>Prepared fresh.</b> Served with warmth.</div>
        <a className="scroll-cue" href="#menu">Scroll to savor <ArrowDown size={15} /></a>
      </div>
    </section>
  );
}

function AvailabilityBadge({ status }) {
  return <span className={`availability status-${status.toLowerCase().replace(' ', '-')}`}><span className="status-dot" />{status}</span>;
}

function FoodCard({ item, index }) {
  return (
    <article
      className="menu-card"
      data-scroll-reveal
      style={{ '--reveal-delay': `${index * 120}ms` }}
    >
      <div className="frame">
        <span className="note">{item.tag}</span>
        <img src={item.image} alt={item.name} width={item.imageWidth} height={item.imageHeight} loading="lazy" decoding="async" />
      </div>
      <div className="row">
        <h3 className="name">{item.name}</h3>
        <span className="price" aria-label={`₹${item.price}`}>₹{item.price}</span>
      </div>
      <div className="ok">
        <AvailabilityBadge status={item.status} />
      </div>
      {item.imageCredit && <a className="image-credit" href={item.imageCredit.href} target="_blank" rel="noreferrer">Photo by {item.imageCredit.author} · CC BY-SA 4.0</a>}
    </article>
  );
}

function MenuSection() {
  const [category, setCategory] = useState('morning');
  const activeMenu = menuData[category];
  const menuRef = useScrollReveal(category);

  return (
    <section className="menu-section section-pad" id="menu" ref={menuRef}>
      <div className="wedge menu-wedge" aria-hidden="true" />
      <div className="wedge-line menu-wedge-line" aria-hidden="true" />
      <div className="menu-top">
        <div className="menu-heading" data-scroll-reveal>
          <h2>
            <span className="ln"><span>A little something</span></span>
            <span className="ln m"><span>for every appetite.</span></span>
          </h2>
          <p className="menu-lede">The comforting classics you love, made fresh and served just the way they should be.</p>
        </div>
        <div className="menu-stamp" data-scroll-reveal style={{ '--reveal-delay': '.25s' }}>
          <strong>₹{activeMenu.stampPrice}</strong><span>{activeMenu.stampLabel}</span>
        </div>
      </div>
      <div className="menu-tabs" role="tablist" aria-label="Choose a tiffin menu" data-scroll-reveal style={{ '--reveal-delay': '.35s' }}>
        {Object.entries(menuData).map(([key, menu]) => (
          <button
            type="button"
            key={key}
            id={`${key}-tab`}
            role="tab"
            aria-controls="menu-items"
            aria-selected={category === key}
            className="menu-tab"
            onClick={() => setCategory(key)}
          >
            {menu.label} <span>{menu.timeRange}</span>
          </button>
        ))}
      </div>
      <div className="menu-grid" id="menu-items" role="tabpanel" aria-labelledby={`${category}-tab`}>
        {activeMenu.items.map((item, index) => <FoodCard key={`${category}-${item.name}`} item={item} index={index} />)}
      </div>
    </section>
  );
}

function HowItWorks() {
  const sectionRef = useScrollReveal();
  const steps = [
    { n: '01', title: 'Explore the menu', copy: 'Find your morning or evening favorites, all in one place.', icon: <ShoppingBag /> },
    { n: '02', title: 'Pre-order ahead', copy: 'Place your order at least 24 hours in advance. Tomorrow’s orders open after 1 PM.', icon: <Clock3 /> },
    { n: '03', title: 'Visit us to collect', copy: 'Come by the restaurant when your fresh tiffins are ready. We don’t offer home delivery.', icon: <MapPin /> },
    { n: '04', title: 'Verify & enjoy', copy: 'Show the OTP sent to your registered mobile to collect. Payment is made at the restaurant.', icon: <Check /> },
  ];
  return (
    <section className="process-section section-pad" id="how-it-works" ref={sectionRef}>
      <div className="process-blob process-blob-orange" aria-hidden="true" />
      <div className="process-blob process-blob-green" aria-hidden="true" />
      <div className="process-top">
        <div className="process-heading menu-heading" data-scroll-reveal>
          <h2>
            <span className="ln"><span>A few simple steps.</span></span>
            <span className="ln m"><span>Then, tiffin time.</span></span>
          </h2>
          <p className="process-lede">A little planning means your favorites will be freshly prepared and waiting for you.</p>
        </div>
        <div className="process-badge-wrap" data-scroll-reveal style={{ '--reveal-delay': '.25s' }}>
          <img className="process-badge" src="/images/ramyas-logo-badge-character.png" alt="Ramya's Tiffins badge featuring a woman and the words A Little Taste of Home" width="160" height="160" decoding="async" />
        </div>
      </div>
      <div className="steps-grid">
        <div className="steps-track" aria-hidden="true"><span /></div>
        {steps.map((step) => (
          <article className="step-card" key={step.n}>
            <div className="step-top"><span className="step-number">{step.n}</span><span className="step-icon">{step.icon}</span></div>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
          </article>
        ))}
      </div>
      <div className="order-rules">
        <span className="rules-icon"><Clock3 size={26} /></span>
        <p><b>A note on advance orders.</b> &nbsp;Orders need 24 hours’ notice and open for the following day after 1:00 PM. Same-day morning orders close at 7:00 AM; the same advance-order rule applies to evening tiffins.</p>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="about-image"><img src="/images/idli.webp" alt="Freshly steamed South Indian idlis" width="720" height="480" loading="lazy" decoding="async" /><div className="image-caption"><img className="caption-icon" src="/images/ramyas-logo-badge-character.png" alt="Ramya's Tiffins character badge logo" width="52" height="52" /><span>GOOD FOOD,<br /><b>GOOD FEELINGS.</b></span></div></div>
      <motion.div className="about-copy" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
        <span className="eyebrow">A WARM WELCOME, ALWAYS</span>
        <h2>Tradition at the table.<br /><em>Love in every bite.</em></h2>
        <p>At Ramya’s Tiffins, we believe the best mornings begin with food that feels familiar. We bring authentic South Indian flavors to the table with freshly prepared favorites, time-honored recipes, and a little extra care in every serving.</p>
        <p>Come as you are. There’s always room at the table.</p>
        <a href="#contact" className="text-link">A little more about us <ArrowRight size={16} /></a>
      </motion.div>
    </section>
  );
}

function GalleryRibbon() {
  return (
    <div className="gallery-ribbon" aria-hidden="true">
      <div className="gallery-ribbon-track">
        {[0, 1].map((half) => (
          <div className="gallery-ribbon-sequence" key={half}>
            {gallery.map((item) => <span className="gallery-ribbon-dish" key={item.name}>{item.name}</span>)}
            <span className="gallery-ribbon-star">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryTile({ item, index, onOpen }) {
  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onOpen(item, event.currentTarget);
  };

  return (
    <figure
      className={`gallery-item ${item.size}`}
      data-scroll-reveal
      style={{ '--reveal-delay': `${(index % 3) * 140}ms` }}
      role="button"
      tabIndex={0}
      aria-label={`View ${item.name}`}
      onClick={(event) => onOpen(item, event.currentTarget)}
      onKeyDown={handleKeyDown}
    >
      <img src={item.image} alt={item.name} width={item.imageWidth} height={item.imageHeight} loading="lazy" decoding="async" />
      <figcaption className="gallery-label">{item.name}</figcaption>
      <span className="gallery-arrow" aria-hidden="true">→</span>
    </figure>
  );
}

function GalleryLightbox({ item, dialogRef, onClose }) {
  if (!item) return null;
  return (
    <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={`${item.name} image preview`} tabIndex={-1} ref={dialogRef} onClick={onClose}>
      <img src={item.image} alt={item.name} width={item.imageWidth} height={item.imageHeight} />
      <p>{item.name}</p>
    </div>
  );
}

function GallerySection() {
  const galleryRef = useScrollReveal(undefined, 0.15);
  const [selectedItem, setSelectedItem] = useState(null);
  const activeTileRef = useRef(null);
  const lightboxRef = useRef(null);

  const openLightbox = (item, tile) => {
    activeTileRef.current = tile;
    setSelectedItem(item);
  };
  const closeLightbox = () => {
    setSelectedItem(null);
    activeTileRef.current?.focus();
  };

  useEffect(() => {
    if (!selectedItem) return undefined;
    lightboxRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setSelectedItem(null);
      activeTileRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  return (
    <>
      <section className="gallery-section" id="gallery" ref={galleryRef}>
        <div className="gallery-top">
          <div className="gallery-heading menu-heading" data-scroll-reveal>
            <p className="gallery-eyebrow">A FEAST FOR THE EYES</p>
            <h2>
              <span className="ln"><span>Made to be savored.</span></span>
              <span className="ln m"><span>And remembered.</span></span>
            </h2>
            <p className="gallery-lede">A peek at the fresh, feel-good moments waiting at the table.</p>
          </div>
          <div className="gallery-stamp" data-scroll-reveal style={{ '--reveal-delay': '.25s' }}>
            <b>06</b><span>fresh favorites</span>
          </div>
        </div>
        <GalleryRibbon />
        <div className="gallery-grid">
          {gallery.map((item, index) => <GalleryTile item={item} index={index} key={item.name} onOpen={openLightbox} />)}
        </div>
      </section>
      {selectedItem && createPortal(
        <GalleryLightbox item={selectedItem} dialogRef={lightboxRef} onClose={closeLightbox} />,
        document.body,
      )}
    </>
  );
}

function ContactSection() {
  return (
    <section className="contact-section section-pad" id="contact">
      <div className="contact-intro"><span className="eyebrow">COME ON IN</span><h2>Your table<br />is <em>waiting.</em></h2><p>We’d love to welcome you. Find us, give us a call, or come by for your next favorite tiffin.</p>      <a className="button button-orange" href="#contact">Get in touch <ArrowRight size={17} /></a></div>
      <div className="contact-details">
        <div className="contact-detail"><span className="contact-icon"><MapPin size={19} /></span><div><span className="detail-label">FIND US</span><p>{BUSINESS_DETAILS.address}<br />{BUSINESS_DETAILS.cityPinCode}</p><a href={mapsLink} target="_blank" rel="noreferrer">Open in Maps <ArrowUpRight size={14} /></a></div></div>
        <div className="contact-detail"><span className="contact-icon"><Phone size={19} /></span><div><span className="detail-label">SAY HELLO</span><p>{BUSINESS_DETAILS.phoneNumber}</p><a href="#contact">Contact details coming soon <ArrowUpRight size={14} /></a></div></div>
        <div className="contact-detail"><span className="contact-icon"><Clock3 size={19} /></span><div><span className="detail-label">WHEN TO VISIT</span><p>Morning tiffins · {BUSINESS_DETAILS.morningHours}<br />Evening tiffins · {BUSINESS_DETAILS.eveningHours}</p></div></div>
        <div className="map-placeholder">
          <iframe
            title={`Map to Ramya's Tiffins at ${businessAddress}`}
            src={mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand"><a className="brand brand-footer" href="#home"><img className="brand-icon" src="/images/ramyas-logo-badge-character.png" alt="Ramya's Tiffins character badge logo" width="37" height="37" /><span className="brand-name">Ramya's <b>Tiffins</b></span></a><p>A taste of tradition,<br />served fresh.</p></div>
        <div className="footer-links"><span className="detail-label">TAKE A LOOK AROUND</span><a href="#menu">Our Menu</a><a href="#morning">Morning Tiffins</a><a href="#evening">Evening Tiffins</a><a href="#about">Our Story</a><a href="#contact">Contact</a></div>
        <div className="footer-contact"><span className="detail-label">COME SAY HELLO</span><p>{BUSINESS_DETAILS.address}<br />{BUSINESS_DETAILS.cityPinCode}</p><a href="#contact">{BUSINESS_DETAILS.phoneNumber}</a><span>{BUSINESS_DETAILS.socialHandle}</span></div>
        <a className="back-top" href="#home" aria-label="Back to top"><ArrowUpRight size={21} /></a>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Ramya's Tiffins. Made with care.</span>
        <FooterCredit />
        <span>Freshly prepared. Always welcoming.</span>
      </div>
    </footer>
  );
}

export default function App() {
  const pageRef = usePageScrollEffects();
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <>
      <Splash onDone={handleSplashDone} />
      <Navbar />
      <main>
        <div className="page" id="page" ref={pageRef}>
          <Hero isReady={splashDone} />
          <MenuSection />
          <div className="edge" aria-hidden="true" />
        </div>
        <HowItWorks />
        <div className="edge2" aria-hidden="true" />
        <AboutSection />
        <div className="edge edge-gallery" aria-hidden="true" />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
