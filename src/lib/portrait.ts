import { getImage } from 'astro:assets';
import portraitSrc from '../assets/portrait.jpg';

/** Must match the rendered width of .portrait in Hero.astro (15rem mobile, 26rem desktop). */
export const PORTRAIT_SIZES = '(min-width: 56rem) 26rem, 15rem';

/** One source for both the <head> preload and the hero <img>, so they always request the same file. */
export const getPortrait = () =>
  getImage({ src: portraitSrc, width: 960, height: 960, widths: [320, 480, 640, 960], format: 'webp', sizes: PORTRAIT_SIZES });
