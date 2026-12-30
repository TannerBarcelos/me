import { software, harnessRankings, modelRankings } from '../data/stack';

export function GET() {
    const symbols = new Map<string, string>();
    const items = [
        ...harnessRankings,
        ...modelRankings,
        ...software.flatMap((section) => section.rows.flatMap((row) => row.icon.map((icon) => ({ icon, viewBox: undefined }))))
    ];
    for (const { icon, viewBox } of items) {
        symbols.set(icon.slug, `<symbol id="${icon.slug}" viewBox="${viewBox ?? '0 0 24 24'}"><path fill="currentColor" d="${icon.path}"/></symbol>`);
    }
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${[...symbols.values()].join('')}</svg>`, {
        headers: { 'Content-Type': 'image/svg+xml' }
    });
}
