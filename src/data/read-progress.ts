export const READ_PROGRESS_IDS = ['reading', 'finished', 'queued'] as const;

export type ReadProgress = (typeof READ_PROGRESS_IDS)[number];

/** Muted supporting text next to the format badge on the bookshelf. */
export const readProgressLabel: Record<ReadProgress, string> = {
    reading: 'Reading',
    finished: 'Finished',
    queued: 'Up next'
};
