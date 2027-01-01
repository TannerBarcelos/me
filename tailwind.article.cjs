// Used by src/styles/article.css. Kept apart from tailwind.config.cjs so that only article pages carry the prose styles.
module.exports = {
    presets: [require('./tailwind.config.cjs')],
    // The classes on the article wrapper in src/pages/[...slug].astro and src/pages/projects/[slug].astro.
    content: [{ raw: 'prose prose-dante sm:prose-lg' }],
    theme: {
        extend: {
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
