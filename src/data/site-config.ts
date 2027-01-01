export type Link = {
    text: string;
    href: string;
    newTab?: boolean;
};

type SiteConfig = {
    title: string;
    description: string;
    headerNavLinks: Link[];
    footerNavLinks: Link[];
    socialLinks: Link[];
    /** Buttons under the homepage headline. The first one is the primary action. */
    heroActions: Link[];
    projectsPerPage: number;
};

const siteConfig: SiteConfig = {
    title: 'Tanner Barcelos',
    description: 'My personal website and blog',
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
            href: 'https://drive.google.com/file/d/1_boaCqTE2CgyBFrr7qtSEl6dvAHLKtaO/view?usp=sharing',
            newTab: true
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
    projectsPerPage: 8
};

export default siteConfig;
