const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
    // Only files that name classes. Scanning other code and the tests turns plain words into stray utilities.
    content: ['./src/**/*.{astro,md}', './src/data/*.ts', './src/utils/code-copy.ts'],
    // JavaScript conditions and prose/CSS words that are never used as Tailwind utilities.
    blocklist: ['!page', '!featured', '!compact', 'table', 'outline', 'transition', 'transform', 'static', 'isolate'],
    // Tailwind's `filter` utility would also apply to the site's own .filter class.
    corePlugins: { filter: false },
    darkMode: ['variant', ['&:is(.dark *)', '@media (prefers-color-scheme: dark) { &:is(html:not([data-theme]) *) }']],
    theme: {
        fontFamily: {
            serif: ['Site Serif', 'Newsreader Fallback', ...defaultTheme.fontFamily.serif],
            sans: ['Site Sans', 'Karla Fallback', ...defaultTheme.fontFamily.sans],
            mono: ['Site Mono', 'Plex Mono Fallback', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
        },
        extend: {
            textColor: {
                main: 'rgb(var(--color-text-main) / <alpha-value>)',
                muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
                bg: 'rgb(var(--color-bg-main) / <alpha-value>)',
                accent: 'rgb(var(--color-accent) / <alpha-value>)'
            },
            backgroundColor: {
                main: 'rgb(var(--color-bg-main) / <alpha-value>)',
                muted: 'rgb(var(--color-bg-muted) / <alpha-value>)'
            },
            borderColor: {
                main: 'rgb(var(--color-border-main) / <alpha-value>)',
                accent: 'rgb(var(--color-accent) / <alpha-value>)'
            }
        }
    },
    plugins: []
};
