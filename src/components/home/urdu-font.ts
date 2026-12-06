import { Noto_Nastaliq_Urdu } from 'next/font/google';

/**
 * Nastaliq for the Urdu/Arabic lines printed on the hoodies. Defined in its
 * own module so only the homepage sections that import it pull the font in.
 */
export const urduFont = Noto_Nastaliq_Urdu({
  weight: ['400', '700'],
  subsets: ['arabic'],
  display: 'swap',
});
