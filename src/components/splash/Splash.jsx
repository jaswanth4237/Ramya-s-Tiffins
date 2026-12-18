import { useLayoutEffect, useRef, useState } from 'react';
import { SPLASH_BRAND, SPLASH_CAPTION } from '../../data/site.js';
import './Splash.css';

const ENTRY_DURATION = 900;
const EXIT_DURATION = 850;
const EXIT_START_AFTER = 2350;
const MIN_SPLASH_DURATION = 3100;
const LOAD_TIMEOUT = 6000;
const REDUCED_DURATION = 900;
const BLOB_OFFSETS = [
  { size: 96, along: 300, across: -140 },
  { size: 58, along: 225, across: 185 },
  { size: 132, along: 155, across: -220 },
  { size: 76, along: 95, across: 80 },
  { size: 112, along: 60, across: 220 },
];
const DROPLET_SIZES = [18, 32, 12, 42, 24, 10, 36, 16, 44, 28, 8, 34, 20, 40];
const DROPLET_ANGLES = [0, 27, 52, 78, 105, 131, 157, 184, 209, 235, 260, 286, 311, 337];

function getLiquidNodes() {
  const start = [];
  const resting = [];

  [0, 1].forEach((massIndex) => {
    const direction = massIndex === 0 ? -1 : 1;
    start.push(`translate(${direction * 420}vmax, ${direction * 420}vmax)`);
    resting.push(`translate(${direction * 204}vmax, ${direction * 204}vmax)`);
  });

  return { start, resting };
}

function getSatelliteTransform(index, position) {
  const massIndex = index < BLOB_OFFSETS.length ? 0 : 1;
  const direction = massIndex === 0 ? -1 : 1;
  const offset = BLOB_OFFSETS[index % BLOB_OFFSETS.length];
  const sign = massIndex === 0 ? 1 : -1;
  const along = offset.along * Math.SQRT1_2;
  const across = offset.across * Math.SQRT1_2;
  const distance = position === 'start' ? 420 : position === 'resting' ? 204 : 0;
  const x = position === 'center' ? 0 : direction * distance;
  const y = position === 'center' ? 0 : direction * distance;

  return `translate(${x}vmax, ${y}vmax) translate(${sign * along + across}px, ${sign * along - across}px)`;
}

export default function Splash({ onDone }) {
  const [phase, setPhase] = useState('waiting');
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef(null);
  const massRefs = useRef([]);
  const satelliteRefs = useRef([]);
  const dropletRefs = useRef([]);
  const ringRefs = useRef([]);
  const wordRef = useRef(null);
  const brandLetterRefs = useRef([]);
  const captionRef = useRef(null);
  const captionTextRef = useRef(null);
  const captionLineRefs = useRef([]);
  const displacementRef = useRef(null);
  const animationsRef = useRef([]);
  const timerRefs = useRef([]);
  const displacementFrameRef = useRef(null);
  const skipRef = useRef(null);
  const phaseRef = useRef(phase);
  const doneRef = useRef(false);

  phaseRef.current = phase;

  useLayoutEffect(() => {
    const root = rootRef.current;
    const previousOverflow = document.body.style.overflow;
    let cancelled = false;
    let fontTimeout;
    let loadTimeout;
    let loadSettled = false;
    let resolveLoad;
    const nodes = getLiquidNodes();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loadReady = new Promise((resolve) => {
      resolveLoad = resolve;
    });
    const handleKeyDown = () => skipRef.current?.();
    const handleLoad = () => settleLoad();

    document.documentElement.classList.add('splash-active');
    document.body.style.overflow = 'hidden';
    document.getElementById('splash-boot')?.remove();
    const trackAnimation = (animation) => {
      animationsRef.current.push(animation);
      return animation;
    };
    const schedule = (callback, delay) => {
      const timer = window.setTimeout(callback, delay);
      timerRefs.current.push(timer);
      return timer;
    };
    const clearTimers = () => {
      timerRefs.current.forEach((timer) => window.clearTimeout(timer));
      timerRefs.current = [];
    };
    const settleLoad = () => {
      if (loadSettled) return;
      loadSettled = true;
      window.clearTimeout(loadTimeout);
      window.removeEventListener('load', handleLoad);
      resolveLoad();
    };
    const cancelDisplacement = () => {
      if (displacementFrameRef.current === null) return;
      window.cancelAnimationFrame(displacementFrameRef.current);
      displacementFrameRef.current = null;
    };
    const animateDisplacement = (from, to, duration, delay = 0) => {
      cancelDisplacement();
      const start = () => {
        if (doneRef.current || !displacementRef.current) return;
        const startTime = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = progress * progress * (3 - 2 * progress);
          displacementRef.current.setAttribute('scale', String(from + (to - from) * eased));
          if (progress < 1) {
            displacementFrameRef.current = window.requestAnimationFrame(tick);
          } else {
            displacementFrameRef.current = null;
          }
        };
        displacementFrameRef.current = window.requestAnimationFrame(tick);
      };

      if (delay > 0) schedule(start, delay);
      else start();
    };
    const cleanupAnimations = () => {
      animationsRef.current.forEach((animation) => animation.cancel());
      animationsRef.current = [];
      cancelDisplacement();
    };
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      window.clearTimeout(fontTimeout);
      window.clearTimeout(window.__splashBootTimer);
      cleanupAnimations();
      clearTimers();
      settleLoad();
      window.removeEventListener('keydown', handleKeyDown);
      skipRef.current = null;
      document.documentElement.classList.remove('splash-active');
      document.getElementById('splash-boot')?.remove();
      document.body.style.overflow = previousOverflow;
      document.documentElement.classList.add('is-ready');
      setPhase('finished');
      onDone();
    };
    const revealSiteBehindSplash = () => {
      document.documentElement.classList.remove('splash-active');
      if (root) root.style.backgroundColor = 'transparent';
    };
    const animateMasses = (from, to, duration) => {
      massRefs.current.forEach((mass, index) => {
        if (!mass) return;
        trackAnimation(mass.animate(
          [{ transform: from[index] }, { transform: to[index] }],
          { duration, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' },
        ));
      });
    };
    const animateCaptionEntry = (delay, duration) => {
      [captionRef.current, captionTextRef.current].forEach((node) => {
        if (!node) return;
        trackAnimation(node.animate(
          [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration, delay, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
        ));
      });
      captionLineRefs.current.forEach((line) => {
        if (!line) return;
        trackAnimation(line.animate(
          [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }],
          { duration, delay, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
        ));
      });
    };
    const startExit = (duration = EXIT_DURATION) => {
      if (doneRef.current || phaseRef.current === 'exiting') return;

      if (reduced) {
        phaseRef.current = 'exiting';
        setPhase('exiting');
        [wordRef.current, captionRef.current].forEach((node) => {
          if (!node) return;
          const opacity = getComputedStyle(node).opacity;
          trackAnimation(node.animate([{ opacity }, { opacity: 0 }], { duration: 200, fill: 'forwards' }));
        });
        schedule(finish, 200);
        return;
      }

      revealSiteBehindSplash();
      phaseRef.current = 'exiting';
      setPhase('exiting');
      const currentTransforms = massRefs.current.map((mass) => (
        mass ? getComputedStyle(mass).transform : 'none'
      ));
      const currentDisplacement = Number(displacementRef.current?.getAttribute('scale') ?? 0);
      const captionNodes = [captionRef.current, captionTextRef.current, ...captionLineRefs.current];
      const captionStyles = captionNodes.map((node) => (
        node ? {
          opacity: getComputedStyle(node).opacity,
          transform: getComputedStyle(node).transform,
        } : null
      ));
      const brandLetterTransforms = brandLetterRefs.current.map((letter) => (
        letter ? getComputedStyle(letter).transform : null
      ));
      const brandStyles = wordRef.current ? {
        opacity: getComputedStyle(wordRef.current).opacity,
        transform: getComputedStyle(wordRef.current).transform,
      } : null;
      cleanupAnimations();
      if (wordRef.current && brandStyles) {
        wordRef.current.style.opacity = brandStyles.opacity;
        wordRef.current.style.transform = brandStyles.transform;
      }
      brandLetterRefs.current.forEach((letter, index) => {
        if (letter && brandLetterTransforms[index]) {
          letter.style.transform = brandLetterTransforms[index];
        }
      });
      captionNodes.forEach((node, index) => {
        const style = captionStyles[index];
        if (!node || !style) return;
        node.style.opacity = style.opacity;
        node.style.transform = style.transform;
      });
      animateMasses(currentTransforms, nodes.start, duration);
      satelliteRefs.current.forEach((satellite, index) => {
        if (!satellite) return;
        const from = getComputedStyle(satellite).transform;
        trackAnimation(satellite.animate(
          [{ transform: from }, { transform: getSatelliteTransform(index, 'start') }],
          { duration, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' },
        ));
      });
      [wordRef.current, captionRef.current].forEach((node) => {
        if (node) {
          const opacity = getComputedStyle(node).opacity;
          trackAnimation(node.animate([{ opacity }, { opacity: 0 }], { duration: 220, fill: 'forwards' }));
        }
      });
      animateDisplacement(currentDisplacement, 0, duration);
      schedule(finish, duration);
    };
    const runSplash = () => {
      if (cancelled) return;
      setReducedMotion(reduced);
      setPhase(reduced ? 'reduced' : 'playing');
      phaseRef.current = reduced ? 'reduced' : 'playing';

      if (reduced) {
        brandLetterRefs.current.forEach((letter) => {
          if (letter) letter.style.transform = 'translateY(0)';
        });
        [wordRef.current, captionRef.current].forEach((node) => {
          if (node) trackAnimation(node.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 250, easing: 'ease-out', fill: 'forwards' },
          ));
        });
        [captionTextRef.current, ...captionLineRefs.current].forEach((node) => {
          if (!node) return;
          trackAnimation(node.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 250, easing: 'ease-out', fill: 'forwards' },
          ));
        });
        schedule(() => {
          [wordRef.current, captionRef.current].forEach((node) => {
            if (node) trackAnimation(node.animate(
              [{ opacity: 1 }, { opacity: 0 }],
              { duration: 200, easing: 'ease-in', fill: 'forwards' },
            ));
          });
          schedule(finish, 200);
        }, REDUCED_DURATION - 200);
        return;
      }

      const startedAt = performance.now();
      animateMasses(nodes.start, nodes.resting, ENTRY_DURATION);

      satelliteRefs.current.forEach((satellite, index) => {
        if (!satellite) return;
        trackAnimation(satellite.animate(
          [
            { transform: getSatelliteTransform(index, 'start') },
            { transform: getSatelliteTransform(index, 'resting') },
          ],
          { duration: ENTRY_DURATION + 80, delay: -80, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' },
        ));
      });

      ringRefs.current.forEach((ring, index) => {
        if (!ring) return;
        trackAnimation(ring.animate(
          [
            { transform: 'translate(-50%, -50%) scale(.12)', opacity: 0 },
            { transform: 'translate(-50%, -50%) scale(.3)', opacity: .9, offset: .12 },
            { transform: 'translate(-50%, -50%) scale(1.7)', opacity: 0 },
          ],
          { duration: 650, delay: 760 + index * 100, easing: 'ease-out', fill: 'both' },
        ));
      });

      dropletRefs.current.forEach((droplet, index) => {
        if (!droplet) return;
        const angle = DROPLET_ANGLES[index] * Math.PI / 180;
        const distance = 90 + (index % 4) * 28;
        const endX = Math.cos(angle) * distance;
        const endY = Math.sin(angle) * distance;
        trackAnimation(droplet.animate(
          [
            { transform: 'translate(-50%, -50%) scale(.2)', opacity: 0 },
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: .18 },
            { transform: `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(.35)`, opacity: 0 },
          ],
          { duration: 720, delay: 780, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
        ));
      });

      animateDisplacement(0, 18, 360, 700);
      schedule(() => animateDisplacement(18, 0, 1140), 1060);

      if (wordRef.current) trackAnimation(wordRef.current.animate(
        [{ opacity: 0, transform: 'translateY(18px) scale(.96)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 480, delay: 1050, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
      ));
      brandLetterRefs.current.forEach((letter, index) => {
        if (!letter) return;
        trackAnimation(letter.animate(
          [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          { duration: 350, delay: 1050 + index * 55, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
        ));
      });
      animateCaptionEntry(1050, 500);

      schedule(async () => {
        await loadReady;
        if (cancelled || doneRef.current) return;
        const remaining = Math.max(0, MIN_SPLASH_DURATION - EXIT_DURATION - (performance.now() - startedAt));
        if (remaining > 0) schedule(startExit, remaining);
        else startExit();
      }, EXIT_START_AFTER);
    };
    const skip = () => {
      if (doneRef.current || phaseRef.current === 'exiting' || phaseRef.current === 'covering') return;
      cancelled = true;
      window.clearTimeout(fontTimeout);
      clearTimers();
      settleLoad();

      if (reduced) {
        phaseRef.current = 'exiting';
        setPhase('exiting');
        [wordRef.current, captionRef.current, captionTextRef.current, ...captionLineRefs.current].forEach((node) => {
          if (!node) return;
          trackAnimation(node.animate(
            [{ opacity: getComputedStyle(node).opacity }, { opacity: 0 }],
            { duration: 180, fill: 'forwards' },
          ));
        });
        schedule(finish, 180);
        return;
      }

      phaseRef.current = 'covering';
      setPhase('covering');
      const currentTransforms = massRefs.current.map((mass) => (
        mass ? getComputedStyle(mass).transform : 'none'
      ));
      const currentSatellites = satelliteRefs.current.map((satellite) => (
        satellite ? getComputedStyle(satellite).transform : 'none'
      ));
      cleanupAnimations();
      animateMasses(currentTransforms, nodes.resting, 280);
      satelliteRefs.current.forEach((satellite, index) => {
        if (!satellite) return;
        trackAnimation(satellite.animate(
          [{ transform: currentSatellites[index] }, { transform: getSatelliteTransform(index, 'resting') }],
          { duration: 280, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' },
        ));
      });
      schedule(() => startExit(500), 300);
    };

    const fontsReady = Promise.all([
      document.fonts.load('400 100px "Abril Fatface"'),
      document.fonts.load('500 20px "DM Sans"'),
    ]);
    let timelineStarted = false;
    const startAfterFonts = () => {
      if (cancelled || timelineStarted) return;
      timelineStarted = true;
      window.clearTimeout(fontTimeout);
      runSplash();
    };

    if (document.readyState === 'complete') settleLoad();
    else {
      window.addEventListener('load', handleLoad);
      loadTimeout = window.setTimeout(settleLoad, LOAD_TIMEOUT);
    }

    skipRef.current = skip;
    window.addEventListener('keydown', handleKeyDown);
    fontsReady
      .then(() => {
        startAfterFonts();
      })
      .catch((error) => {
        window.clearTimeout(fontTimeout);
        console.error('Unable to load splash fonts.', error);
        finish();
      });
    fontTimeout = window.setTimeout(() => {
      if (
        document.fonts.check('400 100px "Abril Fatface"')
        && document.fonts.check('500 20px "DM Sans"')
      ) {
        startAfterFonts();
      }
    }, 1000);

    return () => {
      cancelled = true;
      window.clearTimeout(fontTimeout);
      window.clearTimeout(loadTimeout);
      clearTimers();
      cleanupAnimations();
      window.removeEventListener('load', handleLoad);
      window.removeEventListener('keydown', handleKeyDown);
      skipRef.current = null;
      document.body.style.overflow = previousOverflow;
    };
  }, [onDone]);

  if (phase === 'finished') return null;

  const blobs = [...BLOB_OFFSETS, ...BLOB_OFFSETS];
  return (
    <div
      className={`splash-root splash-${phase}${reducedMotion ? ' splash-reduced-motion' : ''}`}
      aria-hidden="true"
      ref={rootRef}
      onClick={() => skipRef.current?.()}
    >
      <svg className="splash-filter-defs" width="0" height="0" aria-hidden="true">
        <filter
          id="splash-goo"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="22" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13"
            result="goo"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            id="splash-displacement"
            ref={displacementRef}
            in="goo"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <div className="splash-liquid">
        {['green', 'orange'].map((color, massIndex) => (
          <div
            className={`splash-mass splash-mass-${color}`}
            key={color}
            ref={(node) => { massRefs.current[massIndex] = node; }}
          />
        ))}
        {blobs.map((offset, index) => {
          const color = index < BLOB_OFFSETS.length ? 'green' : 'orange';
          return (
            <span
              className={`splash-satellite splash-satellite-${color}`}
              key={`satellite-${index}`}
              ref={(node) => { satelliteRefs.current[index] = node; }}
              style={{ '--blob-size': `${offset.size}px` }}
            />
          );
        })}
        <div className="splash-droplets">
          {DROPLET_SIZES.map((size, index) => (
            <span
              className={`splash-droplet splash-droplet-${index % 2 === 0 ? 'green' : 'orange'}`}
              key={`droplet-${index}`}
              ref={(node) => { dropletRefs.current[index] = node; }}
              style={{ '--droplet-size': `${size}px` }}
            />
          ))}
        </div>
      </div>
      <div className="splash-rings" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span
            className="splash-ring"
            key={`ring-${index}`}
            ref={(node) => { ringRefs.current[index] = node; }}
          />
        ))}
      </div>
      <div className="splash-lockup">
        <h1 className="splash-brand" ref={wordRef}>
          {Array.from(SPLASH_BRAND).map((letter, index) => (
            <span className="splash-brand-letter-mask" key={`${letter}-${index}`}>
              <span
                className="splash-brand-letter"
                ref={(node) => { brandLetterRefs.current[index] = node; }}
              >
                {letter}
              </span>
            </span>
          ))}
        </h1>
        <div className="splash-caption" ref={captionRef}>
          <span
            className="splash-caption-line splash-caption-line--left"
            ref={(node) => { captionLineRefs.current[0] = node; }}
          />
          <span className="splash-caption-text" ref={captionTextRef}>{SPLASH_CAPTION}</span>
          <span
            className="splash-caption-line splash-caption-line--right"
            ref={(node) => { captionLineRefs.current[1] = node; }}
          />
        </div>
      </div>
    </div>
  );
}
