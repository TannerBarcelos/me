import { defineConfig } from 'astro/config';
import responsiveImages from './integrations/images.mjs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
    site: 'https://tannerbarcelos.com',
    trailingSlash: 'always',
    build: { inlineStylesheets: 'always' },
    markdown: {
        shikiConfig: {
            themes: {
                light: 'github-light-high-contrast',
                dark: 'github-dark-default'
            },
            defaultColor: 'light',
            colorReplacements: {
                'github-light-high-contrast': {
                    '#66707b': '#5d5a52'
                }
            }
        }
    },
    // ClientRouter already enables Astro's intent-based (hover/focus/tap) prefetch.
    vite: {
        build: {
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (id.includes('ClientRouter.astro?astro&type=script') || id.includes('/astro/dist/transitions/router.js')) return 'navigation';
                    }
                }
            }
        }
    },
    redirects: {
        '/projects/control-plane': '/projects/aios-console/'
    },
    integrations: [
        responsiveImages(),
        mdx(),
        sitemap(),
        tailwind({
            applyBaseStyles: false
        })
    ]
});
