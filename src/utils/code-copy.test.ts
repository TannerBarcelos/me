import { describe, expect, it } from 'vitest';
import { buildCopyLabel, extractCodeText } from './code-copy';

describe('code copy helpers', () => {
    it('returns code text without a trailing newline or button label', () => {
        const pre = {
            querySelector: () => ({ textContent: 'bun install\n' }),
            textContent: 'Copy\nbun install\n'
        };
        expect(extractCodeText(pre)).toBe('bun install');
    });

    it('names the button after the command and shortens long ones', () => {
        expect(buildCopyLabel('bun install')).toBe('Copy code: bun install');
        const label = buildCopyLabel('bunx wrangler kv namespace create OAUTH_KV --binding OAUTH_KV');
        expect(label.startsWith('Copy code: bunx wrangler')).toBe(true);
        expect(label.endsWith('…')).toBe(true);
        expect(label.length).toBeLessThanOrEqual('Copy code: '.length + 43);
    });
});
