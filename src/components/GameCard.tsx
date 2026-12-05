import {Bookmark, ExternalLink, Star} from 'lucide-react';
import type {EnrichedGame, GameStatsRecord, StoreProvider} from '../types/game.ts';
import {GameArtwork} from './GameArtwork.tsx';

interface GameCardProps {
  game: EnrichedGame;
  stats?: GameStatsRecord;
  isSaved: boolean;
  onOpenDossier: (game: EnrichedGame) => void;
  onToggleSave: (game: EnrichedGame) => void;
}

const PROVIDER_SHORT_LABELS: Record<StoreProvider, string> = {
  direct: 'Direct',
  epic: 'Epic Games',
  steam: 'Steam',
  browser: 'Browser',
};

const PC_TIER_LABELS = {
  low: 'Low-End PC',
  mid: 'Mid-Range PC',
  high: 'High-End PC',
} as const;

export function GameCard({
  game,
  stats,
  isSaved,
  onOpenDossier,
  onToggleSave,
}: GameCardProps) {
  const releaseYear = game.release_date ? game.release_date.slice(0, 4) : 'PC';
  const hasCommunityRating = Boolean(stats && stats.ratingCount > 0);
  const displayScore = hasCommunityRating ? stats!.averageRating.toFixed(1) : game.editorialScore.toFixed(1);

  return (
    <article className="group bg-[#13151B] border border-[#262A34] rounded-sm flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:border-[#DC2626] hover:bg-[#1A1D24]">
      <button
        type="button"
        onClick={() => onOpenDossier(game)}
        className="block relative aspect-video w-full overflow-hidden bg-[#1A1D24] border-b border-[#262A34] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#DC2626]"
      >
        <GameArtwork
          src={game.thumbnail}
          fallbackSrc={game.fallbackThumbnail}
          alt={`${game.title} official banner`}
          title={game.title}
          genre={game.genre}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col">
        {/* Zero-pill unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF] mb-2">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="truncate">{game.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums shrink-0">{releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`truncate font-medium ${
                game.pcTier === 'low'
                  ? 'text-[#34D399]'
                  : game.pcTier === 'high'
                    ? 'text-[#F87171]'
                    : 'text-[#D1D5DB]'
              }`}
            >
              {PC_TIER_LABELS[game.pcTier]}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(game)}
            aria-label={isSaved ? `Remove ${game.title} from saved` : `Save ${game.title}`}
            className={`p-1.5 -m-1.5 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#DC2626] ${
              isSaved ? 'text-[#DC2626]' : 'text-[#6B7280] hover:text-[#F3F4F6]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title + Rating */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <button
            type="button"
            onClick={() => onOpenDossier(game)}
            className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
          >
            <h3 className="font-display text-lg font-semibold text-[#F3F4F6] leading-snug group-hover:text-white transition-colors">
              {game.title}
            </h3>
          </button>

          <div
            className="flex items-center gap-1 shrink-0 pt-0.5 text-xs font-mono tabular-nums"
            title={
              hasCommunityRating
                ? `Community average across ${stats!.ratingCount} user ratings`
                : 'Editorial baseline score — no user ratings yet'
            }
          >
            <Star
              className={`w-3.5 h-3.5 ${
                hasCommunityRating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#6B7280]'
              }`}
              aria-hidden="true"
            />
            <span className="font-medium text-[#F3F4F6]">{displayScore}</span>
            <span className="text-[#9CA3AF]">
              {hasCommunityRating ? `(${stats!.ratingCount})` : '· Ed.'}
            </span>
          </div>
        </div>

        {/* Synopsis */}
        <p className="text-sm text-[#9CA3AF] leading-relaxed line-clamp-2 mb-5">
          {game.short_description}
        </p>

        {/* Outbound Storefront Links & Dossier Trigger */}
        <div className="mt-auto pt-3.5 border-t border-[#262A34] flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
            {game.storeLinks.map((link) => (
              <a
                key={`${link.provider}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#F3F4F6] hover:text-[#DC2626] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{PROVIDER_SHORT_LABELS[link.provider]}</span>
                <ExternalLink className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenDossier(game)}
            className="text-xs font-semibold text-[#9CA3AF] hover:text-[#F3F4F6] uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
