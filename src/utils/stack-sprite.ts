import { createHash } from 'node:crypto';
import { optimize } from 'svgo';
import { software, adeTool, harnessRankings, modelRankings, personalAgentRankings } from '../data/stack';

const icons = [
    adeTool,
    ...harnessRankings,
    ...modelRankings,
    ...personalAgentRankings,
    ...software.flatMap((section) => section.rows.flatMap((row) => row.icon.map((icon) => ({ icon, viewBox: undefined }))))
];
const symbols = new Map(
    icons.map(({ icon, viewBox = '0 0 24 24' }) => [
        icon.slug,
        `<symbol id="${icon.slug}" viewBox="${viewBox}"><path fill="currentColor" d="${icon.path}"/></symbol>`
    ])
);

/** Every icon on the Stack page in one file. Two decimals look the same as the originals, but arcs rounded that far bend. */
export const stackSprite = optimize(`<svg xmlns="http://www.w3.org/2000/svg">${[...symbols.values()].join('')}</svg>`, {
    plugins: [{ name: 'convertPathData', params: { floatPrecision: 2, makeArcs: { threshold: 0, tolerance: 0 } } }]
}).data;

const version = createHash('sha256').update(stackSprite).digest('hex').slice(0, 8);

/** Changes with the icons, so browsers can keep the file for good (see public/_headers). */
export const stackSpriteUrl = `/stack-icons.svg?v=${version}`;
