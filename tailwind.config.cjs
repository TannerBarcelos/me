const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
    // Build-time loader code has no markup; scanning it would emit stray utilities.
    content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}', '!./src/loaders/**'],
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
            },
            typography: (theme) => ({
                dante: {
                    css: {
                        '--tw-prose-body': theme('textColor.main / 100%'),
                        '--tw-prose-headings': theme('textColor.main / 100%'),
                        '--tw-prose-lead': theme('textColor.main / 100%'),
                        '--tw-prose-links': theme('textColor.main / 100%'),
                        '--tw-prose-bold': theme('textColor.main / 100%'),
                        '--tw-prose-counters': theme('textColor.main / 100%'),
                        '--tw-prose-bullets': theme('textColor.main / 100%'),
                        '--tw-prose-hr': theme('borderColor.main / 100%'),
                        '--tw-prose-quotes': theme('textColor.main / 100%'),
                        '--tw-prose-quote-borders': theme('borderColor.main / 100%'),
                        '--tw-prose-captions': theme('textColor.main / 100%'),
                        '--tw-prose-code': theme('textColor.main / 100%'),
                        '--tw-prose-pre-code': theme('colors.zinc.100'),
                        '--tw-prose-pre-bg': theme('colors.zinc.900'),
                        '--tw-prose-th-borders': theme('borderColor.main / 100%'),
                        '--tw-prose-td-borders': theme('borderColor.main / 100%')
                    }
                },
                DEFAULT: {
                    css: {
                        maxWidth: 'none',
                        a: {
                            fontWeight: 'normal',
                            textDecoration: 'underline',
                            textDecorationColor: 'rgb(var(--color-accent) / 0.35)',
                            textDecorationStyle: 'dashed',
                            textDecorationThickness: '1px',
                            textUnderlineOffset: '3px',
                            '&:hover': {
                                textDecorationStyle: 'solid',
                                textDecorationColor: 'rgb(var(--color-accent) / 0.65)'
                            }
                        },
                        'h1,h2,h3,h4,h5,h6': {
                            fontFamily: theme('fontFamily.sans').join(', '),
                            fontWeight: '500',
                            letterSpacing: '-0.01em'
                        },
                        blockquote: {
                            border: 0,
                            fontFamily: theme('fontFamily.sans').join(', '),
                            fontSize: '1.3125em',
                            fontStyle: 'italic',
                            fontWeight: 'normal',
                            lineHeight: 1.4,
                            paddingLeft: 0,
                            '@media (min-width: theme("screens.sm"))': {
                                fontSize: '1.66667em',
                                lineHeight: 1.3
                            }
                        },
                        code: {
                            fontFamily: theme('fontFamily.mono').join(', '),
                            fontSize: '0.875em',
                            backgroundColor: 'rgb(var(--color-bg-muted))',
                            padding: '0.15em 0.35em',
                            borderRadius: '0',
                            fontWeight: '400',
                            boxShadow: 'inset 0 0 0 1px rgb(var(--color-border-main) / 0.35)'
                        },
                        'code::before': { content: '""' },
                        'code::after': { content: '""' }
                    }
                },
                lg: {
                    css: {
                        blockquote: {
                            paddingLeft: 0
                        }
                    }
                }
            })
        }
    },
    plugins: [require('@tailwindcss/typography')]
};
