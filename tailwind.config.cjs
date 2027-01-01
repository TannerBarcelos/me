const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
    // Loaders, WebMCP handlers and tests have no markup; scanning them would emit stray utilities.
    content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}', '!./src/{loaders,webmcp}/**', '!./src/**/*.test.*'],
    darkMode: ['variant', ['&:is(.dark *)', '@media (prefers-color-scheme: dark) { &:is(html:not([data-theme]) *) }']],
    theme: {
        fontFamily: {
            sans: ['IBM Plex Sans Variable', 'Plex Sans Fallback', ...defaultTheme.fontFamily.sans],
            mono: ['IBM Plex Mono', 'Plex Mono Fallback', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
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
    }
};
