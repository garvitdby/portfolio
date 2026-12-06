import { getImage } from 'astro:assets';
import portraitSrc from '../assets/portrait-cutout.png';

/** Matches the rendered width of .portrait in Hero.astro. On short screens the portrait is narrower (40svh), so this is an upper bound. */
export const PORTRAIT_SIZES = '(min-width: 48rem) 24rem, 72vw';

/** One source for both the <head> preload and the hero <img>, so they always request the same file. */
export const getPortrait = () =>
  getImage({ src: portraitSrc, width: 920, height: 930, widths: [320, 480, 640, 920], format: 'webp', sizes: PORTRAIT_SIZES });
