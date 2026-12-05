import type {User} from 'firebase/auth';
import {Bookmark, ExternalLink, Loader2, Star, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  deleteGameReview,
  submitGameReview,
  subscribeGameReviews,
} from '../lib/communityStore.ts';
import type {
  EnrichedGame,
  GameDetail,
  GameReviewRecord,
  GameStatsRecord,
  StoreProvider,
} from '../types/game.ts';
import {GameArtwork} from './GameArtwork.tsx';
import {FLAGSHIP_CURATED_GAMES} from '../../server/storefrontRegistry.ts';

interface GameDossierModalProps {
  game: EnrichedGame;
  stats?: GameStatsRecord;
  user: User | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (game: EnrichedGame) => void;
  onSignIn: () => void;
  onNotify: (message: string) => void;
}

const STOREFRONT_LABELS: Record<StoreProvider, string> = {
  direct: 'Direct Download',
  epic: 'Epic Games Store',
  steam: 'Steam Store',
  browser: 'Web Browser',
};

export function GameDossierModal({
  game,
  stats,
  user,
  isSaved,
  onClose,
  onToggleSave,
  onSignIn,
  onNotify,
}: GameDossierModalProps) {
  const [detail, setDetail] = useState<GameDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [detailError, setDetailError] = useState(false);

  const [reviews, setReviews] = useState<GameReviewRecord[]>([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [storefrontInput, setStorefrontInput] = useState<StoreProvider>(
    game.storeLinks[0]?.provider ?? 'direct'
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const existingUserReview = user ? reviews.find((r) => r.userId === user.uid) : undefined;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setLoadingDetail(true);
    setDetailError(false);

    fetch(`/api/game?id=${game.id}`)
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Failed to load dossier');
        }
        return res.json() as Promise<GameDetail>;
      })
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoadingDetail(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          const flagship = FLAGSHIP_CURATED_GAMES.find((fg) => fg.id === game.id);
          if (flagship) {
            setDetail(flagship);
          } else {
            setDetail({
              ...game,
              status: 'Live',
              description: game.editorialNote || game.short_description,
              screenshots: [],
            });
          }
          setDetailError(false);
          setLoadingDetail(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [game.id]);

  useEffect(() => {
    const unsub = subscribeGameReviews(
      game.id,
      (list) => {
        setReviews(list);
      },
      (err) => {
        console.warn('Unable to load reviews:', err);
      }
    );
    return () => unsub();
  }, [game.id]);

  useEffect(() => {
    if (existingUserReview) {
      setRatingInput(existingUserReview.rating);
      setCommentInput(existingUserReview.comment);
      setStorefrontInput(existingUserReview.storefront);
    } else {
      setRatingInput(5);
      setCommentInput('');
      setStorefrontInput(game.storeLinks[0]?.provider ?? 'direct');
    }
  }, [existingUserReview?.id, game.id, game.storeLinks]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await submitGameReview(user, game.id, {
        rating: ratingInput,
        comment: commentInput,
        storefront: storefrontInput,
      });
      onNotify(existingUserReview ? 'Your review was updated.' : 'Your rating was published.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not publish rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewDelete = async () => {
    if (!user || !existingUserReview) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await deleteGameReview(user, game.id);
      setCommentInput('');
      setRatingInput(5);
      onNotify('Your review was removed.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not delete review.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeGame = detail ?? game;
  const sysReq = detail?.minimum_system_requirements;
  const hasCommunityRating = Boolean(stats && stats.ratingCount > 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-[2px] flex items-start sm:items-center justify-center p-0 sm:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#13151B] sm:border border-[#262A34] sm:rounded-sm w-full max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Fixed Dossier Top Bar (always visible on mobile and desktop) */}
        <div className="shrink-0 bg-[#13151B] border-b border-[#262A34] px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-[#9CA3AF] truncate">
              Game Dossier · #{game.id} · {game.genre}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(game)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                isSaved
                  ? 'bg-[#1A1D24] border-[#DC2626] text-[#DC2626]'
                  : 'bg-[#1A1D24] border-[#262A34] text-[#F3F4F6] hover:border-[#3F4656]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save Game'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="p-2 text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1A1D24] rounded-sm transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-8 space-y-6 sm:space-y-8">
          {/* Two-Column Header Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <div className="aspect-video w-full bg-[#0A0B0E] border border-[#262A34] rounded-sm overflow-hidden">
                <GameArtwork
                  src={activeGame.thumbnail}
                  fallbackSrc={activeGame.fallbackThumbnail}
                  alt={`${activeGame.title} artwork`}
                  title={activeGame.title}
                  genre={activeGame.genre}
                  fit="contain"
                />
              </div>

              {detail && detail.screenshots.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
                  {detail.screenshots.slice(0, 3).map((shot) => (
                    <div
                      key={shot.id}
                      className="w-[72%] shrink-0 sm:w-auto aspect-video bg-[#0A0B0E] border border-[#262A34] rounded-sm overflow-hidden"
                    >
                      <GameArtwork
                        src={shot.image}
                        alt={`${activeGame.title} screenshot`}
                        title={activeGame.title}
                        genre={activeGame.genre}
                        fit="contain"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-5 min-w-0">
              <div>
                <h2
                  id="dossier-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#F3F4F6] leading-tight text-balance break-words mb-2.5"
                >
                  {activeGame.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9CA3AF]">
                  <span>{activeGame.developer}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGame.publisher}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeGame.release_date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F3F4F6] font-medium">
                    {activeGame.pcTier === 'low'
                      ? 'Low-End PC'
                      : activeGame.pcTier === 'high'
                        ? 'High-End PC'
                        : 'Mid-Range PC'}
                    {activeGame.ramGb ? ` (${activeGame.ramGb} GB RAM)` : ''}
                  </span>
                </div>
              </div>

              {/* Community Score Summary */}
              <div className="p-4 bg-[#0A0B0E] border border-[#262A34] rounded-sm flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                    Community Rating
                  </p>
                  <div className="flex flex-wrap items-baseline gap-2 mt-1">
                    <span className="font-mono text-2xl font-semibold tabular-nums text-[#F3F4F6]">
                      {hasCommunityRating ? stats!.averageRating.toFixed(1) : '—'}
                    </span>
                    <span className="text-xs text-[#9CA3AF]">
                      {hasCommunityRating
                        ? `/ 5.0 (${stats!.ratingCount} ${stats!.ratingCount === 1 ? 'review' : 'reviews'})`
                        : 'No community ratings yet'}
                    </span>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                    Editorial Ref.
                  </p>
                  <p className="font-mono text-sm font-medium tabular-nums text-[#F3F4F6] mt-1">
                    {activeGame.editorialScore.toFixed(1)} / 5.0
                  </p>
                </div>
              </div>

              {/* Verified Storefront Links */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                  Free PC Download & Play Links
                </h3>
                <div className="space-y-2.5">
                  {activeGame.storeLinks.map((link, idx) => (
                    <a
                      key={`${link.provider}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold border rounded-sm transition-colors ${
                        idx === 0
                          ? 'bg-[#DC2626] text-white border-[#DC2626] hover:bg-[#B91C1C]'
                          : 'bg-[#1A1D24] text-[#F3F4F6] border-[#262A34] hover:border-[#DC2626]'
                      }`}
                    >
                      <span className="truncate">{link.label}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Links open official publisher installers or verified PC storefronts.
                </p>
              </div>
            </div>
          </div>

          <hr className="border-[#262A34]" />

          {/* Description & System Requirements */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#F3F4F6]">
                Game Overview
              </h3>
              {loadingDetail ? (
                <div className="flex items-center gap-2 text-sm text-[#9CA3AF] py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-[#DC2626]" />
                  <span>Loading full catalog notes...</span>
                </div>
              ) : (
                <p className="text-[15px] text-[#D1D5DB] leading-relaxed max-w-prose whitespace-pre-line break-words">
                  {detail?.description || game.short_description}
                </p>
              )}
              {detailError && (
                <p className="text-xs text-[#DC2626]">
                  Extended upstream notes were unavailable; showing cached catalog summary.
                </p>
              )}
            </div>

            <div className="lg:col-span-5 space-y-3 min-w-0">
              <h3 className="font-display text-xl font-semibold text-[#F3F4F6]">
                Minimum PC Specifications
              </h3>
              {sysReq && (sysReq.os || sysReq.processor || sysReq.memory || sysReq.graphics) ? (
                <dl className="divide-y divide-[#262A34] border-t border-b border-[#262A34] text-xs">
                  {sysReq.os && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-mono uppercase text-[#9CA3AF] shrink-0">OS</dt>
                      <dd className="text-right text-[#F3F4F6] min-w-0 break-words">{sysReq.os}</dd>
                    </div>
                  )}
                  {sysReq.processor && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-mono uppercase text-[#9CA3AF] shrink-0">CPU</dt>
                      <dd className="text-right text-[#F3F4F6] min-w-0 break-words">{sysReq.processor}</dd>
                    </div>
                  )}
                  {sysReq.memory && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-mono uppercase text-[#9CA3AF] shrink-0">Memory</dt>
                      <dd className="text-right font-mono tabular-nums text-[#F3F4F6] min-w-0 break-words">{sysReq.memory}</dd>
                    </div>
                  )}
                  {sysReq.graphics && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-mono uppercase text-[#9CA3AF] shrink-0">GPU</dt>
                      <dd className="text-right text-[#F3F4F6] min-w-0 break-words">{sysReq.graphics}</dd>
                    </div>
                  )}
                  {sysReq.storage && (
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="font-mono uppercase text-[#9CA3AF] shrink-0">Storage</dt>
                      <dd className="text-right font-mono tabular-nums text-[#F3F4F6] min-w-0 break-words">{sysReq.storage}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-sm text-[#9CA3AF] border border-[#262A34] bg-[#0A0B0E] p-4 rounded-sm">
                  Platform: {activeGame.platform}. Check the official storefront page for hardware details.
                </p>
              )}
            </div>
          </div>

          <hr className="border-[#262A34]" />

          {/* Community Ratings & Reviews */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-[#0A0B0E] border border-[#262A34] rounded-sm p-5 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#F3F4F6]">
                {existingUserReview ? 'Update Your Rating' : 'Rate & Review'}
              </h3>

              {!user ? (
                <div className="space-y-3">
                  <p className="text-sm text-[#9CA3AF] leading-relaxed">
                    Sign in with Google to publish a verified community rating, recommend a storefront, and save games to your library.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors rounded-sm cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#9CA3AF] mb-2">
                      Your Score ({ratingInput} / 5)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRatingInput(num)}
                          aria-label={`Rate ${num} out of 5 stars`}
                          className="p-1.5 hover:bg-[#1A1D24] rounded-sm transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              num <= ratingInput
                                ? 'text-[#F59E0B] fill-[#F59E0B]'
                                : 'text-[#3F4656]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="storefront-select"
                      className="block text-xs font-mono uppercase tracking-wider text-[#9CA3AF] mb-1.5"
                    >
                      Storefront Used
                    </label>
                    <select
                      id="storefront-select"
                      value={storefrontInput}
                      onChange={(e) => setStorefrontInput(e.target.value as StoreProvider)}
                      className="w-full px-3 py-2 text-sm bg-[#13151B] border border-[#262A34] rounded-sm text-[#F3F4F6] focus:outline-none focus:border-[#DC2626]"
                    >
                      <option value="direct">Direct Official Download</option>
                      <option value="steam">Steam Store</option>
                      <option value="epic">Epic Games Store</option>
                      <option value="browser">Web Browser</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="review-comment"
                        className="block text-xs font-mono uppercase tracking-wider text-[#9CA3AF]"
                      >
                        Player Note (Optional)
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-[#9CA3AF]">
                        {commentInput.length}/600
                      </span>
                    </div>
                    <textarea
                      id="review-comment"
                      rows={3}
                      maxLength={600}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Share performance notes, monetization fairness, or storefront tips..."
                      className="w-full px-3 py-2 text-sm bg-[#13151B] border border-[#262A34] rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-[#DC2626]" role="alert">
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 transition-colors rounded-sm cursor-pointer"
                    >
                      {submitting
                        ? 'Saving...'
                        : existingUserReview
                          ? 'Update Rating'
                          : 'Publish Rating'}
                    </button>

                    {existingUserReview && (
                      <button
                        type="button"
                        onClick={handleReviewDelete}
                        disabled={submitting}
                        aria-label="Delete your review"
                        className="p-2.5 border border-[#262A34] text-[#DC2626] bg-[#13151B] hover:bg-[#1A1D24] rounded-sm transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold text-[#F3F4F6]">
                  Community Reviews ({reviews.length})
                </h3>
              </div>

              {reviews.length === 0 ? (
                <div className="border border-[#262A34] bg-[#0A0B0E] rounded-sm p-6 text-sm text-[#9CA3AF]">
                  No community reviews published yet for {game.title}. Be the first player to score it.
                </div>
              ) : (
                <div className="divide-y divide-[#262A34] border-t border-b border-[#262A34]">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="py-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9CA3AF] min-w-0">
                          <span className="font-medium text-[#F3F4F6]">{rev.authorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{STOREFRONT_LABELS[rev.storefront] || 'Direct Download'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {new Date(rev.updatedAtMs).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 font-mono text-xs tabular-nums text-[#F3F4F6] shrink-0">
                          <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                          <span>{rev.rating}.0</span>
                        </div>
                      </div>
                      {rev.comment && (
                        <p className="text-sm text-[#D1D5DB] leading-relaxed break-words">{rev.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
