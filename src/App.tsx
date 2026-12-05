import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowRight,
  ArrowUp,
  Bookmark,
  ExternalLink,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {GameArtwork} from './components/GameArtwork.tsx';
import {GameCard} from './components/GameCard.tsx';
import {GameDossierModal} from './components/GameDossierModal.tsx';
import {TopBar, type NavSection} from './components/TopBar.tsx';
import {TopTierCarousel} from './components/TopTierCarousel.tsx';
import {FLAGSHIP_CURATED_GAMES} from '../server/storefrontRegistry.ts';
import {
  subscribeAllGameStats,
  subscribeUserBookmarks,
  syncUserProfile,
  toggleUserBookmark,
} from './lib/communityStore.ts';
import {auth, googleProvider} from './lib/firebase.ts';
import type {
  CatalogResponse,
  EnrichedGame,
  GameBookmarkRecord,
  GameStatsRecord,
  PcSpecTier,
  StoreProvider,
} from './types/game.ts';

type StoreFilter = 'all' | 'epic-steam' | StoreProvider;
type TierFilter = 'all' | PcSpecTier;
type SortOption = 'rating' | 'low-end' | 'high-end' | 'editorial' | 'newest' | 'alphabetical';

const PAGE_SIZE = 24;

const GENRE_DEPARTMENTS = [
  {
    id: 'Shooter',
    title: 'Tactical & Arena Shooters',
    subtitle: 'Competitive 5v5, hero shooters, and sci-fi looter-shooters across Steam, Epic, and Direct Clients.',
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg',
    bannerLabel: 'Counter-Strike 2',
  },
  {
    id: 'MMORPG',
    title: 'MMORPG & Action RPGs',
    subtitle: 'Persistent online realms, dark fantasy loot crawls, and expansive open-world action RPGs.',
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/238960/capsule_616x353.jpg',
    bannerLabel: 'Path of Exile',
  },
  {
    id: 'Strategy',
    title: 'Strategy, MOBA & Cards',
    subtitle: 'Competitive team arenas, grand tactical boards, and digital collectible card libraries.',
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570/capsule_616x353.jpg',
    bannerLabel: 'Dota 2',
  },
];

export default function App() {
  const [catalog, setCatalog] = useState<EnrichedGame[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [catalogSource, setCatalogSource] = useState<'live' | 'fallback'>('live');
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [gameStats, setGameStats] = useState<Record<number, GameStatsRecord>>({});
  const [bookmarks, setBookmarks] = useState<GameBookmarkRecord[]>([]);

  const [activeNav, setActiveNav] = useState<NavSection>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [storeFilter, setStoreFilter] = useState<StoreFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [selectedGame, setSelectedGame] = useState<EnrichedGame | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const genresRef = useRef<HTMLElement | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void syncUserProfile(currentUser).catch((err) => {
          console.warn('Profile sync skipped:', err);
        });
      }
    });
    return () => unsub();
  }, []);

  // Public community ratings listener
  useEffect(() => {
    const unsub = subscribeAllGameStats(
      (statsMap) => setGameStats(statsMap),
      (err) => console.warn('Community ratings listener error:', err)
    );
    return () => unsub();
  }, []);

  // Private bookmarks listener (strictly when authenticated)
  useEffect(() => {
    if (!authReady || !user) {
      setBookmarks([]);
      return;
    }
    const unsub = subscribeUserBookmarks(
      user.uid,
      (list) => setBookmarks(list),
      (err) => console.warn('Bookmarks listener error:', err)
    );
    return () => unsub();
  }, [authReady, user]);

  // Fetch catalog from server proxy (with curated flagship fallback if /api/games is unavailable)
  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const res = await fetch('/api/games');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Unable to reach catalog server');
      }
      const data = (await res.json()) as CatalogResponse;
      if (!Array.isArray(data.games) || data.games.length === 0) {
        throw new Error('Empty catalog response');
      }
      setCatalog(data.games);
      setGenres(data.genres);
      setCatalogSource(data.source);
    } catch (err) {
      console.warn('Primary /api/games fetch failed, using bundled flagship catalog:', err);
      const fallbackGames: EnrichedGame[] = FLAGSHIP_CURATED_GAMES.map(
        ({status: _s, description: _d, minimum_system_requirements: _m, screenshots: _sc, ...summary}) =>
          summary
      );
      const genreSet = new Set<string>();
      for (const g of fallbackGames) {
        if (g.genre) genreSet.add(g.genre);
      }
      setCatalog(fallbackGames);
      setGenres(Array.from(genreSet).sort((a, b) => a.localeCompare(b)));
      setCatalogSource('fallback');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const savedGameIds = useMemo(() => new Set(bookmarks.map((b) => b.gameId)), [bookmarks]);

  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await syncUserProfile(result.user);
        notify(`Signed in as ${result.user.displayName || 'Player'}.`);
      }
    } catch (err) {
      console.error('Google sign-in failed:', err);
      notify('Sign-in was cancelled or blocked by the browser.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setShowSavedOnly(false);
      notify('Signed out.');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleToggleSave = async (game: EnrichedGame) => {
    if (!user) {
      notify('Sign in with Google to save games to your personal library.');
      await handleSignIn();
      return;
    }
    const currentlySaved = savedGameIds.has(game.id);
    try {
      const nowSaved = await toggleUserBookmark(user, game, currentlySaved);
      notify(nowSaved ? `Saved "${game.title}" to your library.` : `Removed "${game.title}" from saved.`);
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
      notify('Could not update saved library.');
    }
  };

  const jumpToCatalog = useCallback(
    (options?: {store?: StoreFilter; genre?: string; tier?: TierFilter; sort?: SortOption}) => {
      setShowSavedOnly(false);
      if (options?.store !== undefined) setStoreFilter(options.store);
      if (options?.genre !== undefined) setSelectedGenre(options.genre);
      if (options?.tier !== undefined) setTierFilter(options.tier);
      if (options?.sort !== undefined) setSortBy(options.sort);
      setVisibleCount(PAGE_SIZE);
      catalogRef.current?.scrollIntoView({behavior: 'smooth'});
    },
    []
  );

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    if (section === 'saved') {
      setShowSavedOnly(true);
      catalogRef.current?.scrollIntoView({behavior: 'smooth'});
      return;
    }

    setShowSavedOnly(false);

    if (section === 'genres') {
      genresRef.current?.scrollIntoView({behavior: 'smooth'});
    } else if (section === 'direct') {
      jumpToCatalog({store: 'direct'});
    } else if (section === 'epic-steam') {
      jumpToCatalog({store: 'epic-steam'});
    } else {
      jumpToCatalog({store: 'all', genre: 'All'});
    }
  };

  // 3-Card Spotlight Strip picking real flagship titles from the loaded catalog
  const spotlightGames = useMemo(() => {
    const targetTitles = ['counter-strike 2', 'path of exile', 'marvel rivals', 'valorant', 'apex legends'];
    const picks: EnrichedGame[] = [];
    for (const target of targetTitles) {
      const match = catalog.find((g) => g.title.toLowerCase() === target);
      if (match && picks.length < 3) picks.push(match);
    }
    if (picks.length < 3) {
      for (const g of catalog) {
        if (!picks.some((p) => p.id === g.id)) {
          picks.push(g);
        }
        if (picks.length >= 3) break;
      }
    }
    return picks;
  }, [catalog]);

  // 8-Game Top-Tier Lineup for the Spinning Middle Carousel
  const topTierCarouselGames = useMemo(() => {
    const marqueeTitles = [
      'warframe',
      'valorant',
      'apex legends',
      'rocket league',
      'genshin impact',
      'the finals',
      'destiny 2',
      'dota 2',
      'counter-strike 2',
      'path of exile',
    ];
    const picks: EnrichedGame[] = [];
    for (const target of marqueeTitles) {
      const match = catalog.find((g) => g.title.toLowerCase() === target);
      if (match && !picks.some((p) => p.id === match.id)) {
        picks.push(match);
      }
      if (picks.length >= 8) break;
    }
    if (picks.length < 8) {
      const remaining = [...catalog].sort((a, b) => b.editorialScore - a.editorialScore);
      for (const g of remaining) {
        if (!picks.some((p) => p.id === g.id)) {
          picks.push(g);
        }
        if (picks.length >= 8) break;
      }
    }
    return picks;
  }, [catalog]);

  // Derived metrics for the 4-column archive strip
  const archiveStats = useMemo(() => {
    let directCount = 0;
    let storefrontCount = 0;
    let communityReviewTotal = 0;

    for (const g of catalog) {
      if (g.storeLinks.some((l) => l.provider === 'direct')) directCount++;
      if (g.storeLinks.some((l) => l.provider === 'steam' || l.provider === 'epic')) {
        storefrontCount++;
      }
    }

    for (const s of Object.values(gameStats)) {
      communityReviewTotal += s.ratingCount;
    }

    return {
      totalGames: catalog.length,
      directCount,
      storefrontCount,
      communityReviewTotal,
    };
  }, [catalog, gameStats]);

  // Filter & Sort catalog
  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = catalog.filter((game) => {
      if (showSavedOnly && !savedGameIds.has(game.id)) {
        return false;
      }

      if (selectedGenre !== 'All') {
        if (selectedGenre === 'MMORPG & RPG') {
          const gLower = game.genre.toLowerCase();
          if (!gLower.includes('rpg') && !gLower.includes('mmorpg') && !gLower.includes('fantasy')) {
            return false;
          }
        } else if (selectedGenre === 'Strategy & MOBA') {
          const gLower = game.genre.toLowerCase();
          if (!gLower.includes('strategy') && !gLower.includes('moba') && !gLower.includes('card')) {
            return false;
          }
        } else if (game.genre.toLowerCase() !== selectedGenre.toLowerCase()) {
          return false;
        }
      }

      if (storeFilter === 'epic-steam') {
        if (!game.storeLinks.some((l) => l.provider === 'epic' || l.provider === 'steam')) {
          return false;
        }
      } else if (storeFilter !== 'all') {
        if (!game.storeLinks.some((l) => l.provider === storeFilter)) {
          return false;
        }
      }

      if (tierFilter !== 'all' && game.pcTier !== tierFilter) {
        return false;
      }

      if (q) {
        const haystack = `${game.title} ${game.genre} ${game.developer} ${game.publisher} ${game.short_description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const getEffectiveScore = (game: EnrichedGame) => {
      const s = gameStats[game.id];
      if (s && s.ratingCount > 0) return s.averageRating;
      return game.editorialScore;
    };

    const tierRankLowFirst: Record<PcSpecTier, number> = {low: 0, mid: 1, high: 2};
    const tierRankHighFirst: Record<PcSpecTier, number> = {high: 0, mid: 1, low: 2};

    const sorted = [...matches];
    if (sortBy === 'low-end') {
      sorted.sort((a, b) => {
        const tierDiff = tierRankLowFirst[a.pcTier] - tierRankLowFirst[b.pcTier];
        if (tierDiff !== 0) return tierDiff;
        return getEffectiveScore(b) - getEffectiveScore(a);
      });
    } else if (sortBy === 'high-end') {
      sorted.sort((a, b) => {
        const tierDiff = tierRankHighFirst[a.pcTier] - tierRankHighFirst[b.pcTier];
        if (tierDiff !== 0) return tierDiff;
        return getEffectiveScore(b) - getEffectiveScore(a);
      });
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => {
        const aHasCommunity = (gameStats[a.id]?.ratingCount ?? 0) > 0 ? 1 : 0;
        const bHasCommunity = (gameStats[b.id]?.ratingCount ?? 0) > 0 ? 1 : 0;
        if (aHasCommunity !== bHasCommunity) return bHasCommunity - aHasCommunity;
        const diff = getEffectiveScore(b) - getEffectiveScore(a);
        if (Math.abs(diff) > 0.01) return diff;
        return (gameStats[b.id]?.ratingCount ?? 0) - (gameStats[a.id]?.ratingCount ?? 0);
      });
    } else if (sortBy === 'editorial') {
      sorted.sort((a, b) => {
        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
        return b.editorialScore - a.editorialScore;
      });
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
    } else if (sortBy === 'alphabetical') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sorted;
  }, [catalog, gameStats, searchQuery, selectedGenre, storeFilter, tierFilter, sortBy, showSavedOnly, savedGameIds]);

  const visibleGames = useMemo(
    () => filteredGames.slice(0, visibleCount),
    [filteredGames, visibleCount]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGenre !== 'All' ||
    storeFilter !== 'all' ||
    tierFilter !== 'all' ||
    showSavedOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
    setStoreFilter('all');
    setTierFilter('all');
    setShowSavedOnly(false);
    setActiveNav('catalog');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div id="top" className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex flex-col">
      <TopBar
        activeSection={activeNav}
        onNavigate={handleNavigate}
        user={user}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        savedCount={bookmarks.length}
      />

      <main className="flex-1">
        {/* Centered LibrePlay Command Header + Quick-Launch Bar + Spotlight Strip */}
        <section className="border-b border-[#262A34] bg-[#0A0B0E]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
            <div className="max-w-3xl mx-auto text-center space-y-5">
              <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                Open Source Game Downloading Platform · Developed by GOKULAN ·{' '}
                <a
                  href="https://github.com/rkivln"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F3F4F6] hover:text-[#DC2626] underline underline-offset-4 transition-colors"
                >
                  GitHub @rkivln
                </a>
              </p>

              <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-bold tracking-tight text-[#F3F4F6] leading-[1.06] text-balance">
                LibrePlay
              </h1>

              <p className="text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-2xl mx-auto">
                An open source free PC game downloading platform built for every rig—organized by genre, Low-End to High-End PC specs, community ratings, and direct installers across Epic, Steam, and official publishers.
              </p>

              {/* Quick-Launch Storefront Bar */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => jumpToCatalog({store: 'all', genre: 'All'})}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  <span>Browse Full Library</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => jumpToCatalog({store: 'direct'})}
                  className="px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  Direct Downloads
                </button>

                <button
                  type="button"
                  onClick={() => jumpToCatalog({store: 'epic'})}
                  className="px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  Epic Games
                </button>

                <button
                  type="button"
                  onClick={() => jumpToCatalog({store: 'steam'})}
                  className="px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  Steam
                </button>

                <button
                  type="button"
                  onClick={() => jumpToCatalog({tier: 'low', sort: 'low-end'})}
                  className="px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  Low-End PC
                </button>

                <button
                  type="button"
                  onClick={() => jumpToCatalog({tier: 'high', sort: 'high-end'})}
                  className="px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                >
                  High-End PC
                </button>
              </div>
            </div>

            {/* 3-Card Featured Spotlight Strip with Real Game Banners */}
            {spotlightGames.length > 0 && (
              <div className="mt-12">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                    Featured Spotlight
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToCatalog({sort: 'editorial'})}
                    className="text-xs font-medium text-[#9CA3AF] hover:text-[#DC2626] transition-colors cursor-pointer"
                  >
                    View all picks
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {spotlightGames.map((game) => {
                    const stats = gameStats[game.id];
                    const hasCommunity = Boolean(stats && stats.ratingCount > 0);
                    const score = hasCommunity
                      ? stats!.averageRating.toFixed(1)
                      : game.editorialScore.toFixed(1);
                    const primaryLink = game.storeLinks[0];

                    return (
                      <div
                        key={game.id}
                        className="group bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] rounded-sm overflow-hidden flex flex-col transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedGame(game)}
                          className="block aspect-video w-full bg-[#1A1D24] border-b border-[#262A34] overflow-hidden cursor-pointer"
                        >
                          <GameArtwork
                            src={game.thumbnail}
                            fallbackSrc={game.fallbackThumbnail}
                            alt={`${game.title} banner`}
                            title={game.title}
                            genre={game.genre}
                            className="transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedGame(game)}
                              className="text-left cursor-pointer"
                            >
                              <h2 className="font-display text-base font-semibold text-[#F3F4F6] truncate group-hover:text-white">
                                {game.title}
                              </h2>
                            </button>
                            <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] mt-0.5">
                              <span>{game.genre}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#F3F4F6]">
                                <Star
                                  className={`w-3 h-3 ${
                                    hasCommunity ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#9CA3AF]'
                                  }`}
                                  aria-hidden="true"
                                />
                                {score}
                              </span>
                            </div>
                          </div>

                          {primaryLink && (
                            <a
                              href={primaryLink.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-sm whitespace-nowrap shrink-0 transition-colors"
                            >
                              <span>Get Free</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4-Column Tabular Library Metrics Strip */}
            <div className="mt-10 pt-8 border-t border-[#262A34] grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                  Indexed Titles
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                  {loadingCatalog ? '—' : archiveStats.totalGames}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                  Direct Installers
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                  {loadingCatalog ? '—' : archiveStats.directCount}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                  Steam & Epic Links
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                  {loadingCatalog ? '—' : archiveStats.storefrontCount}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                  Community Ratings
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#F3F4F6] mt-1">
                  {archiveStats.communityReviewTotal}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Spinning Top-Tier Games Carousel (Middle of Webpage — Desktop & Mobile) */}
        <TopTierCarousel
          games={topTierCarouselGames}
          gameStats={gameStats}
          onSelectGame={(game) => setSelectedGame(game)}
        />

        {/* Genre Departments with Real High-Quality Game Banners */}
        <section ref={genresRef} className="border-b border-[#262A34] bg-[#13151B]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] mb-1">
                  Browse by Genre
                </p>
                <h2 className="font-display text-2xl font-bold text-[#F3F4F6]">
                  Core PC Departments
                </h2>
              </div>
              <p className="text-sm text-[#9CA3AF]">
                Select any department to filter the library instantly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {GENRE_DEPARTMENTS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    const target =
                      col.id === 'MMORPG'
                        ? 'MMORPG & RPG'
                        : col.id === 'Strategy'
                          ? 'Strategy & MOBA'
                          : 'Shooter';
                    setActiveNav('genres');
                    jumpToCatalog({genre: target, store: 'all'});
                  }}
                  className="group text-left bg-[#0A0B0E] border border-[#262A34] hover:border-[#DC2626] rounded-sm transition-colors flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                >
                  <div className="aspect-video w-full overflow-hidden bg-[#1A1D24] border-b border-[#262A34]">
                    <img
                      src={col.image}
                      alt={col.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-mono text-[#9CA3AF] mb-1.5">{col.bannerLabel}</p>
                      <h3 className="font-display text-lg font-semibold text-[#F3F4F6] group-hover:text-white transition-colors">
                        {col.title}
                      </h3>
                      <p className="text-sm text-[#9CA3AF] leading-relaxed mt-1.5">
                        {col.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] pt-3">
                      <span>Filter {col.id} Games</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main Interactive Catalog Directory */}
        <section ref={catalogRef} className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] mb-1">
                {showSavedOnly ? 'Personal Library' : 'Free-to-Play Catalog'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F4F6]">
                {showSavedOnly ? 'Saved Games Library' : 'PC Games & Storefront Links'}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3.5 py-2 text-xs font-medium bg-[#13151B] text-[#F3F4F6] border border-[#262A34] hover:border-[#DC2626] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Clear All Filters
                </button>
              )}
              <span className="text-xs font-mono tabular-nums text-[#9CA3AF]">
                {filteredGames.length} {filteredGames.length === 1 ? 'title' : 'titles'}
                {catalogSource === 'fallback' ? ' · Curated Set' : ''}
              </span>
            </div>
          </div>

          {/* Saved-Only Sign In Prompt */}
          {showSavedOnly && !user ? (
            <div className="bg-[#13151B] border border-[#262A34] rounded-sm p-8 sm:p-12 text-center max-w-xl mx-auto my-8 space-y-4">
              <Bookmark className="w-6 h-6 text-[#DC2626] mx-auto" />
              <h3 className="font-display text-xl font-semibold text-[#F3F4F6]">
                Sign in to access your saved library
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Your bookmarked free PC games sync across sessions and devices using your Google account.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-sm transition-colors cursor-pointer"
                >
                  Sign In with Google
                </button>
                <button
                  type="button"
                  onClick={() => setShowSavedOnly(false)}
                  className="px-5 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#1A1D24] border border-[#262A34] hover:border-[#3F4656] rounded-sm transition-colors cursor-pointer"
                >
                  Browse Catalog
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Matte Obsidian Filter & Search Console */}
              <div className="bg-[#13151B] border border-[#262A34] rounded-sm p-4 sm:p-5 mb-8 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Search Input */}
                  <div className="lg:col-span-4 relative">
                    <Search
                      className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      placeholder="Search games, studios, or genres..."
                      aria-label="Search free PC games"
                      className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#0A0B0E] border border-[#262A34] rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DC2626]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Storefront Channel Segmented Buttons */}
                  <div className="lg:col-span-6 flex items-center gap-1 p-1 bg-[#0A0B0E] border border-[#262A34] rounded-sm overflow-x-auto">
                    {(
                      [
                        {id: 'all', label: 'All Links'},
                        {id: 'direct', label: 'Direct Download'},
                        {id: 'epic', label: 'Epic Games'},
                        {id: 'steam', label: 'Steam'},
                        {id: 'epic-steam', label: 'Epic & Steam'},
                        {id: 'browser', label: 'Browser'},
                      ] as const
                    ).map((tab) => {
                      const active = storeFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setStoreFilter(tab.id);
                            setVisibleCount(PAGE_SIZE);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#DC2626] text-white'
                              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Sort Select */}
                  <div className="lg:col-span-2 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#9CA3AF] shrink-0" aria-hidden="true" />
                    <select
                      aria-label="Sort catalog"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="w-full py-2.5 px-3 text-xs font-medium bg-[#0A0B0E] border border-[#262A34] rounded-sm text-[#F3F4F6] focus:outline-none focus:border-[#DC2626]"
                    >
                      <option value="rating">Highest Rated</option>
                      <option value="low-end">Low-End PC First</option>
                      <option value="high-end">High-End PC First</option>
                      <option value="editorial">Editorial Pick</option>
                      <option value="newest">Newest Release</option>
                      <option value="alphabetical">A – Z</option>
                    </select>
                  </div>
                </div>

                {/* PC Spec Tier + Genre Filter Tabs */}
                <div className="pt-3 border-t border-[#262A34] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF] shrink-0 mr-1">
                      PC Spec:
                    </span>
                    {(
                      [
                        {id: 'all', label: 'All PCs'},
                        {id: 'low', label: 'Low-End PC'},
                        {id: 'mid', label: 'Mid-Range PC'},
                        {id: 'high', label: 'High-End PC'},
                      ] as const
                    ).map((tier) => {
                      const active = tierFilter === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => {
                            setTierFilter(tier.id);
                            if (tier.id === 'low') setSortBy('low-end');
                            if (tier.id === 'high') setSortBy('high-end');
                            setVisibleCount(PAGE_SIZE);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border rounded-sm transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#DC2626] text-white border-[#DC2626]'
                              : 'bg-[#0A0B0E] text-[#9CA3AF] border-[#262A34] hover:text-[#F3F4F6] hover:border-[#3F4656]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Genre Filter Tabs */}
                <div className="pt-3 border-t border-[#262A34] flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF] shrink-0 mr-1">
                    Genre:
                  </span>
                  {['All', ...genres].map((genreName) => {
                    const active = selectedGenre === genreName;
                    return (
                      <button
                        key={genreName}
                        type="button"
                        onClick={() => {
                          setSelectedGenre(genreName);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border rounded-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#DC2626] text-white border-[#DC2626]'
                            : 'bg-[#0A0B0E] text-[#9CA3AF] border-[#262A34] hover:text-[#F3F4F6] hover:border-[#3F4656]'
                        }`}
                      >
                        {genreName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Loading / Error / Empty / Grid States */}
              {loadingCatalog ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({length: 6}).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-[#13151B] border border-[#262A34] rounded-sm h-80 animate-pulse flex flex-col"
                    >
                      <div className="aspect-video bg-[#1A1D24]" />
                      <div className="p-5 space-y-3">
                        <div className="h-3 bg-[#1A1D24] w-1/2" />
                        <div className="h-5 bg-[#1A1D24] w-3/4" />
                        <div className="h-3 bg-[#1A1D24] w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : catalogError ? (
                <div className="bg-[#13151B] border border-[#262A34] rounded-sm p-8 text-center space-y-4">
                  <p className="font-display text-lg font-semibold text-[#F3F4F6]">
                    Catalog could not be loaded
                  </p>
                  <p className="text-sm text-[#9CA3AF]">{catalogError}</p>
                  <button
                    type="button"
                    onClick={() => void loadCatalog()}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-sm cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredGames.length === 0 ? (
                <div className="bg-[#13151B] border border-[#262A34] rounded-sm p-10 text-center space-y-4">
                  <p className="font-display text-xl font-semibold text-[#F3F4F6]">
                    No free PC titles match your current filters
                  </p>
                  <p className="text-sm text-[#9CA3AF]">
                    Try clearing your search query or switching to All Links and All Genres.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-sm cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleGames.map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        stats={gameStats[game.id]}
                        isSaved={savedGameIds.has(game.id)}
                        onOpenDossier={(g) => setSelectedGame(g)}
                        onToggleSave={(g) => void handleToggleSave(g)}
                      />
                    ))}
                  </div>

                  {visibleCount < filteredGames.length && (
                    <div className="mt-10 flex flex-col items-center gap-3">
                      <p className="text-xs font-mono tabular-nums text-[#9CA3AF]">
                        Showing {visibleGames.length} of {filteredGames.length} titles
                      </p>
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="px-6 py-2.5 text-sm font-semibold text-[#F3F4F6] bg-[#13151B] border border-[#262A34] hover:border-[#DC2626] rounded-sm transition-colors cursor-pointer"
                      >
                        Load More Titles
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </main>

      {/* Quiet Matte Obsidian Footer */}
      <footer className="border-t border-[#262A34] bg-[#13151B] mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <div className="space-y-1">
            <div>
              <span className="font-display font-bold text-sm text-[#F3F4F6]">LibrePlay</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Open Source Game Downloading Platform</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                Developed by <strong className="font-semibold text-[#F3F4F6]">GOKULAN</strong> (
                <a
                  href="https://github.com/rkivln"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F3F4F6] hover:text-[#DC2626] underline underline-offset-4 inline-flex items-center gap-1"
                >
                  GitHub @rkivln <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                )
              </span>
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Live catalog powered by{' '}
              <a
                href="https://www.freetogame.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#9CA3AF]"
              >
                FreeToGame
              </a>{' '}
              & verified official publisher links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://github.com/rkivln"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F3F4F6] hover:text-[#DC2626] underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>@rkivln</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => jumpToCatalog({store: 'direct'})}
              className="hover:text-[#F3F4F6] underline underline-offset-4 cursor-pointer"
            >
              Direct Downloads
            </button>
            <button
              type="button"
              onClick={() => jumpToCatalog({store: 'epic'})}
              className="hover:text-[#F3F4F6] underline underline-offset-4 cursor-pointer"
            >
              Epic Games
            </button>
            <button
              type="button"
              onClick={() => jumpToCatalog({store: 'steam'})}
              className="hover:text-[#F3F4F6] underline underline-offset-4 cursor-pointer"
            >
              Steam
            </button>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold bg-[#13151B] text-[#F3F4F6] border border-[#262A34] rounded-sm shadow-lg hover:border-[#DC2626] transition-colors cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
          <span>Top</span>
        </button>
      )}

      {/* Dossier Modal */}
      {selectedGame && (
        <GameDossierModal
          game={selectedGame}
          stats={gameStats[selectedGame.id]}
          user={user}
          isSaved={savedGameIds.has(selectedGame.id)}
          onClose={() => setSelectedGame(null)}
          onToggleSave={(g) => void handleToggleSave(g)}
          onSignIn={() => void handleSignIn()}
          onNotify={notify}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 z-50 bg-[#1A1D24] text-[#F3F4F6] px-4 py-3 text-xs font-medium shadow-xl border border-[#DC2626] rounded-sm ${
            showBackToTop ? 'bottom-16' : 'bottom-5'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
