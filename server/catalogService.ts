import {enrichGameRecord, FLAGSHIP_CURATED_GAMES} from './storefrontRegistry.ts';
import type {CatalogResponse, EnrichedGame, GameDetail} from '../src/types/game.ts';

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

export async function getCatalogData(): Promise<{games: EnrichedGame[]; source: 'live' | 'fallback'}> {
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

export async function getCatalogResponse(): Promise<CatalogResponse> {
  const {games, source} = await getCatalogData();
  const genreSet = new Set<string>();
  for (const game of games) {
    if (game.genre) genreSet.add(game.genre);
  }
  const genres = Array.from(genreSet).sort((a, b) => a.localeCompare(b));
  return {
    games,
    genres,
    source,
    totalCount: games.length,
  };
}

export async function getGameDetailData(id: number): Promise<GameDetail | null> {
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
