import type {IncomingMessage, ServerResponse} from 'http';
import {getGameDetailData} from '../server/catalogService.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/', 'http://localhost');
  const idParam = Number(url.searchParams.get('id'));

  if (!Number.isInteger(idParam) || idParam <= 0) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({error: 'Invalid game ID parameter.'}));
    return;
  }

  try {
    const detail = await getGameDetailData(idParam);
    if (!detail) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({error: 'Game dossier not found.'}));
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1200');
    res.end(JSON.stringify(detail));
  } catch (error) {
    console.error('Vercel /api/game error:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({error: 'Unable to load game dossier.'}));
  }
}
