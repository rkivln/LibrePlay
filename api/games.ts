import type {IncomingMessage, ServerResponse} from 'http';
import {getCatalogResponse} from '../server/catalogService.ts';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  try {
    const payload = await getCatalogResponse();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.end(JSON.stringify(payload));
  } catch (error) {
    console.error('Vercel /api/games error:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({error: 'Unable to load free games catalog.'}));
  }
}
