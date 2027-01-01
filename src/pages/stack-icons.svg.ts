import { stackSprite } from '../utils/stack-sprite';

export function GET() {
    return new Response(stackSprite, {
        headers: { 'Content-Type': 'image/svg+xml' }
    });
}
