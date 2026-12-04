export type StoreProvider = 'direct' | 'epic' | 'steam' | 'browser';
export type PcSpecTier = 'low' | 'mid' | 'high';

export interface StoreLink {
  provider: StoreProvider;
  label: string;
  url: string;
  verified: boolean;
}

export interface SystemRequirements {
  os?: string;
  processor?: string;
  memory?: string;
  graphics?: string;
  storage?: string;
}

export interface GameScreenshot {
  id: number;
  image: string;
}

export interface EnrichedGame {
  id: number;
  title: string;
  thumbnail: string;
  fallbackThumbnail?: string;
  short_description: string;
  game_url: string;
  genre: string;
  platform: string;
  publisher: string;
  developer: string;
  release_date: string;
  freetogame_profile_url: string;
  storeLinks: StoreLink[];
  editorialScore: number;
  pcTier: PcSpecTier;
  ramGb?: number;
  featured?: boolean;
  editorialNote?: string;
}

export interface GameDetail extends EnrichedGame {
  status: string;
  description: string;
  minimum_system_requirements?: SystemRequirements;
  screenshots: GameScreenshot[];
}

export interface CatalogResponse {
  games: EnrichedGame[];
  genres: string[];
  source: 'live' | 'fallback';
  totalCount: number;
}

export interface GameStatsRecord {
  gameId: number;
  ratingSum: number;
  ratingCount: number;
  averageRating: number;
}

export interface GameReviewRecord {
  id: string;
  userId: string;
  gameId: number;
  authorName: string;
  authorPhoto: string;
  rating: number;
  comment: string;
  storefront: StoreProvider;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface GameBookmarkRecord {
  userId: string;
  gameId: number;
  title: string;
  genre: string;
  thumbnail: string;
  gameUrl: string;
  savedAtMs: number;
}
