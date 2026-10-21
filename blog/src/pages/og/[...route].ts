import { getCollection } from 'astro:content';
import { OGImageRoute } from 'astro-og-canvas';
import { SITE_TITLE } from '../../consts';

const posts = await getCollection('blog', ({ data }) => !data.draft);

// Halloween window (Oct 15 - Nov 1), mirroring the inline script in BaseLayout.
// Evaluated at build time, so the deploy workflow also runs daily to flip it on and off.
const now = new Date();
const halloween =
  (now.getUTCMonth() === 9 && now.getUTCDate() >= 15) ||
  (now.getUTCMonth() === 10 && now.getUTCDate() === 1);

const theme = halloween
  ? {
      bgGradient: [[18, 13, 24], [42, 21, 52]] as [number, number, number][],
      accent: [255, 138, 31] as [number, number, number],
      text: [230, 220, 238] as [number, number, number],
    }
  : {
      bgGradient: [[30, 27, 24], [42, 37, 33]] as [number, number, number][],
      accent: [212, 167, 106] as [number, number, number],
      text: [227, 215, 197] as [number, number, number],
    };

// One card per post, keyed by post id, plus "default" for the rest of the site.
const pages = {
  default: {
    title: SITE_TITLE,
    description: 'Notes on software, systems, and how things actually work.',
  },
  ...Object.fromEntries(
    posts.map((post) => [post.id, { title: post.data.title, description: post.data.description }]),
  ),
};

export const { getStaticPaths, GET } = await OGImageRoute({
  param: 'route',
  pages,
  getImageOptions: (_path, page) => ({
    title: page.title,
    description: page.description,
    bgGradient: theme.bgGradient,
    border: { color: theme.accent, width: 20, side: 'inline-start' },
    padding: 60,
    logo: { path: './public/logo.png', size: [72] },
    font: {
      title: {
        size: 56,
        weight: 'Bold',
        color: theme.accent,
        families: ['Playfair Display'],
        lineHeight: 1.2,
      },
      description: {
        size: 26,
        color: theme.text,
        families: ['Lora'],
        lineHeight: 1.4,
      },
    },
    fonts: [
      './node_modules/@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff',
      './node_modules/@fontsource/lora/files/lora-latin-400-normal.woff',
    ],
  }),
});
