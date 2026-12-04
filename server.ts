import express, {type Request} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {enrichGameRecord, FLAGSHIP_CURATED_GAMES} from './server/storefrontRegistry.ts';
import type {CatalogResponse, EnrichedGame, GameDetail} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SHARE_BANNER_SRC = path.resolve(
  __dirname,
  'src/assets/images/libreplay_share_card_1796370809301.jpg'
);
const SHARE_BANNER_DIST = path.resolve(
  __dirname,
  'dist/src/assets/images/libreplay_share_card_1796370809301.jpg'
);

function resolveShareBannerPath(): string {
  return fs.existsSync(SHARE_BANNER_SRC) ? SHARE_BANNER_SRC : SHARE_BANNER_DIST;
}

function resolveOrigin(req: Request, port: number): string {
  const rawForwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim() || '';
  const rawHost = rawForwardedHost || req.get('host')?.split(',')[0]?.trim() || '';
  const safeHost = /^[a-z0-9.-]+(:\d+)?$/i.test(rawHost) ? rawHost : '';
  const isLocalHost = !safeHost || /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(safeHost);

  const rawEnvUrl = process.env.APP_URL?.trim() || '';
  const envUrl =
    rawEnvUrl && rawEnvUrl !== 'MY_APP_URL' && /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(rawEnvUrl.replace(/\/+$/, ''))
      ? rawEnvUrl.replace(/\/+$/, '')
      : '';

  if (!isLocalHost) {
    const rawProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase() || '';
    const proto =
      rawProto === 'https' || rawProto === 'http'
        ? rawProto
        : safeHost.endsWith('.run.app')
          ? 'https'
          : req.protocol === 'https'
            ? 'https'
            : 'http';
    return `${proto}://${safeHost}`;
  }

  if (envUrl) {
    return envUrl;
  }

  return `http://${safeHost || `localhost:${port}`}`;
}

const FREETOGAME_BASE = 'https://www.freetogame.com/api';
const CATALOG_TTL_MS = 15 * 60 * 1000;
const DETAIL_TTL_MS = 30 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

let catalogCache: CacheEntry<{games: EnrichedGame[]; source: 'live' | 'fallback'}> | null = null;
const detailCache = new Map<number, CacheEntry<GameDetail>>();

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'LibrePlayIndex/1.0',
      },
    });
    if (!response.ok) {
      throw new Error(`Upstream API responded with HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function getCatalogData(): Promise<{games: EnrichedGame[]; source: 'live' | 'fallback'}> {
  const now = Date.now();
  if (catalogCache && catalogCache.expiresAt > now) {
    return catalogCache.data;
  }

  try {
    const rawGames = await fetchJsonWithTimeout<
      Array<{
        id: number;
        title: string;
        thumbnail: string;
        short_description: string;
        game_url: string;
        genre: string;
        platform: string;
        publisher: string;
        developer: string;
        release_date: string;
        freetogame_profile_url: string;
      }>
    >(`${FREETOGAME_BASE}/games`);

    const enrichedUpstream = rawGames.map(enrichGameRecord);
    const seenTitles = new Set(enrichedUpstream.map((g) => g.title.toLowerCase().trim()));

    const missingFlagships: EnrichedGame[] = FLAGSHIP_CURATED_GAMES.filter(
      (fg) => !seenTitles.has(fg.title.toLowerCase().trim())
    ).map(({status: _s, description: _d, minimum_system_requirements: _m, screenshots: _sc, ...summary}) => summary);

    const combined = [...missingFlagships, ...enrichedUpstream];
    const result = {games: combined, source: 'live' as const};
    catalogCache = {data: result, expiresAt: now + CATALOG_TTL_MS};
    return result;
  } catch (err) {
    console.warn('FreeToGame API unavailable, serving curated flagship catalog:', err);
    const fallbackGames: EnrichedGame[] = FLAGSHIP_CURATED_GAMES.map(
      ({status: _s, description: _d, minimum_system_requirements: _m, screenshots: _sc, ...summary}) => summary
    );
    const result = {games: fallbackGames, source: 'fallback' as const};
    catalogCache = {data: result, expiresAt: now + 60 * 1000};
    return result;
  }
}

async function getGameDetailData(id: number): Promise<GameDetail | null> {
  const curatedFlagship = FLAGSHIP_CURATED_GAMES.find((g) => g.id === id);
  if (curatedFlagship) {
    return curatedFlagship;
  }

  const now = Date.now();
  const cached = detailCache.get(id);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const raw = await fetchJsonWithTimeout<{
      id: number;
      title: string;
      thumbnail: string;
      status: string;
      short_description: string;
      description: string;
      game_url: string;
      genre: string;
      platform: string;
      publisher: string;
      developer: string;
      release_date: string;
      freetogame_profile_url: string;
      minimum_system_requirements?: {
        os?: string;
        processor?: string;
        memory?: string;
        graphics?: string;
        storage?: string;
      };
      screenshots?: Array<{id: number; image: string}>;
    }>(`${FREETOGAME_BASE}/game?id=${id}`);

    const enriched = enrichGameRecord(raw);
    const detail: GameDetail = {
      ...enriched,
      status: raw.status || 'Live',
      description: raw.description || raw.short_description,
      minimum_system_requirements: raw.minimum_system_requirements,
      screenshots: Array.isArray(raw.screenshots) ? raw.screenshots : [],
    };
    detailCache.set(id, {data: detail, expiresAt: now + DETAIL_TTL_MS});
    return detail;
  } catch (err) {
    console.warn(`Failed to fetch detail for game ${id}:`, err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  app.get('/api/games', async (_req, res) => {
    try {
      const {games, source} = await getCatalogData();
      const genreSet = new Set<string>();
      for (const game of games) {
        if (game.genre) genreSet.add(game.genre);
      }
      const genres = Array.from(genreSet).sort((a, b) => a.localeCompare(b));
      const payload: CatalogResponse = {
        games,
        genres,
        source,
        totalCount: games.length,
      };
      res.json(payload);
    } catch (error) {
      console.error('Error loading games catalog:', error);
      res.status(500).json({error: 'Unable to load free games catalog.'});
    }
  });

  app.get('/api/game', async (req, res) => {
    const idParam = Number(req.query.id);
    if (!Number.isInteger(idParam) || idParam <= 0) {
      res.status(400).json({error: 'Invalid game ID parameter.'});
      return;
    }

    const detail = await getGameDetailData(idParam);
    if (!detail) {
      res.status(404).json({error: 'Game dossier not found.'});
      return;
    }
    res.json(detail);
  });

  app.get('/og-banner.jpg', (_req, res) => {
    const bannerPath = resolveShareBannerPath();
    if (!fs.existsSync(bannerPath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(bannerPath);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/') || (path.extname(req.path) && req.path !== '/index.html')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawHtml = await fs.promises.readFile(indexPath, 'utf-8');
        const origin = resolveOrigin(req, PORT);
        const withOrigin = rawHtml.replace(/__APP_URL__/g, origin);
        const transformed = await vite.transformIndexHtml(req.originalUrl, withOrigin);
        res.status(200).set({'Content-Type': 'text/html; charset=utf-8'}).end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, {index: false}));
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/') || (path.extname(req.path) && req.path !== '/index.html')) {
        next();
        return;
      }
      try {
        const rawHtml = await fs.promises.readFile(path.join(distPath, 'index.html'), 'utf-8');
        const origin = resolveOrigin(req, PORT);
        const withOrigin = rawHtml.replace(/__APP_URL__/g, origin);
        res.status(200).set({'Content-Type': 'text/html; charset=utf-8'}).end(withOrigin);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LibrePlay Index server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
