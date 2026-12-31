import { describe, expect, it } from 'vitest';
import { externalLinkSiteLabel } from './read-external-label';

describe('externalLinkSiteLabel', () => {
    it("formats O'Reilly domains properly", () => {
        expect(externalLinkSiteLabel('https://www.oreilly.com/library/view/ai-engineering/9781098166298/')).toBe("O'Reilly");
        expect(externalLinkSiteLabel('https://oreilly.com/library/view/foo/')).toBe("O'Reilly");
        expect(externalLinkSiteLabel('https://learning.oreilly.com/library/view/foo/')).toBe("O'Reilly");
    });

    it('formats known and fallback domains', () => {
        expect(externalLinkSiteLabel('https://www.amazon.com/dp/123')).toBe('Amazon');
        expect(externalLinkSiteLabel('https://github.com/user/repo')).toBe('GitHub');
        expect(externalLinkSiteLabel('https://example.org/post')).toBe('Example');
    });
});
