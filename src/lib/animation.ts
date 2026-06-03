// Merkezi animasyon varyantları — tasarim.md Section 4
import { type Variants } from 'framer-motion';

// Page transitions — 300-400ms, cubic-bezier(0.25, 0.1, 0.25, 1)
export const fadeIn: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.3 } },
};

export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
};

export const fadeInDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
};

export const fadeInLeft: Variants = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
};

export const fadeInRight: Variants = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
};

// Stagger — 60ms delay between children
export const staggerContainer: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

export const staggerContainerSlow: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

// Scale — Enter/Exit modals, dropdowns 200ms
export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } },
};

// Hover — Cards, buttons, links 200ms
export const hoverLift = {
  whileHover: { y: -4, transition: { duration: 0.2, ease: 'easeOut' as const } },
  whileTap: { scale: 0.98, transition: { duration: 0.1 } },
};

export const hoverScale = {
  whileHover: { scale: 1.03, transition: { duration: 0.2, ease: 'easeOut' } },
  whileTap: { scale: 0.97 },
};

// Micro-interaction — 150ms spring
export const microPop = {
  whileTap: { scale: 0.92 },
  transition: { type: 'spring', stiffness: 400, damping: 17 },
};

// Button ripple
export const buttonPress = {
  whileTap: { scale: 0.96 },
  transition: { duration: 0.1 },
};

// Slide variants for sidebar
export const slideInLeft: Variants = {
  initial: { x: '-100%', opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { x: '-100%', opacity: 0, transition: { duration: 0.25 } },
};

export const slideInRight: Variants = {
  initial: { x: '100%', opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { x: '100%', opacity: 0, transition: { duration: 0.25 } },
};

// Toast notification from top-right
export const toastSlideIn: Variants = {
  initial: { x: 100, opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 400, damping: 30 } },
  exit: { x: 100, opacity: 0, transition: { duration: 0.2 } },
};

// Loading pulse
export const pulse: Variants = {
  initial: { scale: 1 },
  animate: { scale: [1, 1.05, 1], transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' } },
};

// Float animation
export const float: Variants = {
  initial: { y: 0 },
  animate: { y: [0, -8, 0], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } },
};