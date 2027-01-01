export type SiteSection = 'work' | 'life';

export type Link = {
    text: string;
    href: string;
    newTab?: boolean;
};

type SiteConfig = {
    title: string;
    description: string;
    headerNavLinks: Link[];
    lifeHeaderNavLinks: Link[];
    footerNavLinks: Link[];
    lifeFooterNavLinks: Link[];
    socialLinks: Link[];
    /** Buttons under the Work homepage headline. The first one is the primary action. */
    heroActions: Link[];
    /** Buttons under the Life homepage headline. The first one is the primary action. */
    lifeHeroActions: Link[];
    projectsPerPage: number;
};

const siteConfig: SiteConfig = {
    title: 'Tanner Barcelos',
    description: 'Senior software engineer in San Jose — work, projects, coffee, camping, training, and books.',
    headerNavLinks: [
        {
            text: 'Projects',
            href: '/projects/'
        },
        {
            text: 'Stack',
            href: '/stack/'
        },
        {
            text: 'Bookshelf',
            href: '/reads/shelf/technical/'
        },
        {
            text: 'About',
            href: '/about/'
        },
        {
            text: 'Contact',
            href: '/contact/'
        },
        {
            text: 'Blog',
            href: 'https://blog.tannerbarcelos.com',
            newTab: true
        }
    ],
    lifeHeaderNavLinks: [
        {
            text: 'Coffee',
            href: '/life/coffee/'
        },
        {
            text: 'Camping',
            href: '/life/camping/'
        },
        {
            text: 'Health',
            href: '/life/health/'
        },
        {
            text: 'Books',
            href: '/life/books/'
        },
        {
            text: 'Listening',
            href: '/life/listening/'
        }
    ],
    footerNavLinks: [
        {
            text: 'About',
            href: '/about/'
        },
        {
            text: 'Stack',
            href: '/stack/'
        },
        {
            text: 'Contact',
            href: '/contact/'
        },
        {
            text: 'Resume',
            href: '/resume.pdf'
        },
        {
            text: 'Life',
            href: '/life/'
        }
    ],
    lifeFooterNavLinks: [
        {
            text: 'Coffee',
            href: '/life/coffee/'
        },
        {
            text: 'Camping',
            href: '/life/camping/'
        },
        {
            text: 'Health',
            href: '/life/health/'
        },
        {
            text: 'Books',
            href: '/life/books/'
        },
        {
            text: 'Listening',
            href: '/life/listening/'
        },
        {
            text: 'Work',
            href: '/work/'
        }
    ],
    socialLinks: [
        {
            text: 'LinkedIn',
            href: 'https://www.linkedin.com/in/tanner-barcelos-695619a1/'
        },
        {
            text: 'GitHub',
            href: 'https://www.github.com/tannerbarcelos'
        }
    ],
    heroActions: [
        {
            text: 'Get in touch',
            href: '/contact/'
        },
        {
            text: 'Blog',
            href: 'https://blog.tannerbarcelos.com',
            newTab: true
        }
    ],
    lifeHeroActions: [
        {
            text: 'Coffee bar',
            href: '/life/coffee/'
        },
        {
            text: 'Personal books',
            href: '/life/books/'
        }
    ],
    projectsPerPage: 8
};

export default siteConfig;
