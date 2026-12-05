import {ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Star} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent} from 'react';
import type {EnrichedGame, GameStatsRecord, PcSpecTier} from '../types/game.ts';
import {GameArtwork} from './GameArtwork.tsx';

interface TopTierCarouselProps {
  games: EnrichedGame[];
  gameStats: Record<number, GameStatsRecord>;
  onSelectGame: (game: EnrichedGame) => void;
}

const TIER_LABEL: Record<PcSpecTier, string> = {
  low: 'Low-End PC',
  mid: 'Mid-Range PC',
  high: 'High-End PC',
};

const TWO_PI = Math.PI * 2;

function normalizeAngle(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad));
}

export function TopTierCarousel({games, gameStats, onSelectGame}: TopTierCarouselProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [stageWidth, setStageWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(1280, window.innerWidth) : 1024
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isAutoSpinning, setIsAutoSpinning] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });

  const angleRef = useRef<number>(0);
  const targetAngleRef = useRef<number | null>(null);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartAngleRef = useRef<number>(0);
  const dragDistanceRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(0);
  const autoSpinRef = useRef<boolean>(isAutoSpinning);

  useEffect(() => {
    autoSpinRef.current = isAutoSpinning;
  }, [isAutoSpinning]);

  const count = games.length;
  const stepAngle = useMemo(() => (count > 0 ? TWO_PI / count : 0), [count]);

  // Measure container width once mounted so both mobile (360px+) and desktop (1280px+) render cleanly
  useEffect(() => {
    const el = stageRef.current;
    if (!el || count === 0) return;

    const updateWidth = () => {
      const next = el.clientWidth;
      if (next > 0) setStageWidth(next);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setStageWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [count]);

  const geometry = useMemo(() => {
    const isMobile = stageWidth < 640;
    const isTablet = stageWidth >= 640 && stageWidth < 960;
    const cardWidth = isMobile
      ? Math.max(204, Math.min(248, stageWidth - 88))
      : isTablet
        ? 292
        : 344;
    const footerHeight = isMobile ? 54 : 58;
    const cardHeight = Math.round((cardWidth * 9) / 16) + footerHeight;
    const radiusX = isMobile
      ? Math.max(96, stageWidth * 0.32)
      : isTablet
        ? stageWidth * 0.34
        : Math.min(410, stageWidth * 0.35);
    const stageHeight = cardHeight + (isMobile ? 34 : 46);

    return {isMobile, cardWidth, cardHeight, radiusX, stageHeight};
  }, [stageWidth]);

  // Spin directly to a specific card index along the shortest angular path
  const spinToIndex = useCallback(
    (index: number) => {
      if (count === 0) return;
      const desired = index * stepAngle;
      const delta = normalizeAngle(desired - angleRef.current);
      targetAngleRef.current = angleRef.current + delta;
    },
    [count, stepAngle]
  );

  const stepBy = useCallback(
    (direction: -1 | 1) => {
      if (count === 0) return;
      const baseIndex = activeIndexRef.current;
      const targetSlot = baseIndex + direction;
      const desired = targetSlot * stepAngle;
      const delta = normalizeAngle(desired - angleRef.current);
      targetAngleRef.current = angleRef.current + delta;
    },
    [count, stepAngle]
  );

  // Continuous 60fps orbital animation using GPU compositor transforms only
  useEffect(() => {
    if (count === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const renderCards = () => {
      const {isMobile, radiusX} = geometry;
      let bestIndex = 0;
      let bestZ = -2;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        const norm = normalizeAngle(i * stepAngle - angleRef.current);
        const sinT = Math.sin(norm);
        const cosT = Math.cos(norm);

        if (cosT > bestZ) {
          bestZ = cosT;
          bestIndex = i;
        }

        if (!el) continue;

        const x = sinT * radiusX;
        const y = (1 - cosT) * (isMobile ? -8 : -14);
        const scale = 0.56 + 0.44 * ((cosT + 1) / 2);
        const rotY = -sinT * (isMobile ? 26 : 36);
        const opacity =
          cosT < -0.55
            ? Math.max(0.14, 0.32 + cosT * 0.3)
            : 0.28 + 0.72 * Math.pow((cosT + 1) / 2, 1.25);
        const zIndex = Math.round((cosT + 1) * 100);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) perspective(1100px) rotateY(${rotY.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = cosT > -0.1 ? 'auto' : 'none';
      }

      if (bestIndex !== activeIndexRef.current) {
        activeIndexRef.current = bestIndex;
        setActiveIndex(bestIndex);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetAngleRef.current !== null) {
        const diff = targetAngleRef.current - angleRef.current;
        if (Math.abs(diff) < 0.002) {
          angleRef.current = targetAngleRef.current;
          targetAngleRef.current = null;
        } else {
          angleRef.current += diff * Math.min(1, dt * 8.5);
        }
      } else if (autoSpinRef.current && !isHoveredRef.current && !isDraggingRef.current) {
        // Gentle, readable continuous rotation (~1 full turn every 22s)
        angleRef.current += dt * 0.28;
      }

      renderCards();
      rafId = requestAnimationFrame(tick);
    };

    renderCards();
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [count, geometry, stepAngle]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    targetAngleRef.current = null;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = angleRef.current;
    dragDistanceRef.current = 0;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));
    const sensitivity = geometry.isMobile ? 0.0085 : 0.0055;
    angleRef.current = dragStartAngleRef.current - dx * sensitivity;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  if (count === 0) return null;

  const activeGame = games[activeIndex] ?? games[0];
  const activeStats = gameStats[activeGame.id];
  const hasCommunity = Boolean(activeStats && activeStats.ratingCount > 0);
  const activeScore = hasCommunity
    ? activeStats!.averageRating.toFixed(1)
    : activeGame.editorialScore.toFixed(1);
  const primaryLink = activeGame.storeLinks[0];

  return (
    <section
      aria-label="Top Tier Games Spinning Carousel"
      className="border-b border-[#262A34] bg-[#0D0F14] overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-14">
        {/* Centered Header */}
        <div className="max-w-2xl mx-auto text-center space-y-2 mb-6 sm:mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
            Top-Tier Rotation
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F4F6] text-balance">
            Spinning Top-Tier Showcase
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            Orbiting our highest-rated free PC titles. Hover, drag, or tap any title to inspect and download.
          </p>
        </div>

        {/* 3D Orbital Stage — Responsive for both Mobile and Desktop */}
        <div
          ref={stageRef}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            isDraggingRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{height: `${geometry.stageHeight}px`}}
          className="relative w-full select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          {games.map((game, idx) => {
            const isActive = idx === activeIndex;
            const stats = gameStats[game.id];
            const score =
              stats && stats.ratingCount > 0
                ? stats.averageRating.toFixed(1)
                : game.editorialScore.toFixed(1);

            return (
              <button
                key={game.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  if (dragDistanceRef.current > 8) return;
                  if (isActive) {
                    onSelectGame(game);
                  } else {
                    spinToIndex(idx);
                  }
                }}
                aria-label={
                  isActive
                    ? `Open details for ${game.title}`
                    : `Spin ${game.title} to front`
                }
                style={{
                  width: `${geometry.cardWidth}px`,
                  height: `${geometry.cardHeight}px`,
                  marginLeft: `${-geometry.cardWidth / 2}px`,
                  marginTop: `${-geometry.cardHeight / 2}px`,
                  willChange: 'transform, opacity',
                }}
                className={`absolute left-1/2 top-1/2 bg-[#13151B] border rounded-sm overflow-hidden flex flex-col text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626] ${
                  isActive
                    ? 'border-[#DC2626] shadow-2xl shadow-black/70'
                    : 'border-[#262A34] hover:border-[#3F4656]'
                }`}
              >
                <div className="w-full aspect-video bg-[#0A0B0E] border-b border-[#262A34] overflow-hidden pointer-events-none shrink-0">
                  <GameArtwork
                    src={game.thumbnail}
                    fallbackSrc={game.fallbackThumbnail}
                    alt={`${game.title} top-tier artwork`}
                    title={game.title}
                    genre={game.genre}
                    fit="contain"
                  />
                </div>

                <div className="px-3.5 py-2.5 bg-[#13151B] flex items-center justify-between gap-2 shrink-0">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-[#F3F4F6] truncate">
                      {game.title}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF] truncate">
                      {game.genre} · {TIER_LABEL[game.pcTier]}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#F3F4F6] shrink-0">
                    <Star
                      className={`w-3 h-3 ${
                        stats && stats.ratingCount > 0
                          ? 'text-[#F59E0B] fill-[#F59E0B]'
                          : 'text-[#9CA3AF]'
                      }`}
                      aria-hidden="true"
                    />
                    {score}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Game Dock + Carousel Controls */}
        <div className="max-w-3xl mx-auto mt-5 bg-[#13151B] border border-[#262A34] rounded-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9CA3AF]">
                <span className="font-mono uppercase tracking-wider text-[#DC2626]">
                  Top-Tier Pick {activeIndex + 1}/{count}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeGame.genre}</span>
                <span aria-hidden="true">·</span>
                <span>{TIER_LABEL[activeGame.pcTier]}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#F3F4F6]">
                  <Star
                    className={`w-3 h-3 ${
                      hasCommunity ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#9CA3AF]'
                    }`}
                    aria-hidden="true"
                  />
                  {activeScore}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6] truncate">
                {activeGame.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#9CA3AF] line-clamp-1">
                {activeGame.editorialNote || activeGame.short_description}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectGame(activeGame)}
                className="px-4 py-2.5 text-xs font-semibold text-[#F3F4F6] bg-[#1A1D24] border border-[#262A34] hover:border-[#DC2626] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Details
              </button>
              {primaryLink && (
                <a
                  href={primaryLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get Free</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation Controls Bar */}
          <div className="pt-3 border-t border-[#262A34] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous top-tier game"
                className="inline-flex items-center justify-center w-10 h-10 bg-[#0A0B0E] border border-[#262A34] hover:border-[#DC2626] text-[#F3F4F6] rounded-sm transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsAutoSpinning((prev) => !prev)}
                aria-label={isAutoSpinning ? 'Pause carousel spin' : 'Resume carousel spin'}
                className="inline-flex items-center gap-1.5 px-3.5 h-10 text-xs font-medium bg-[#0A0B0E] border border-[#262A34] hover:border-[#DC2626] text-[#F3F4F6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAutoSpinning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                    <span>Pause Spin</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                    <span>Auto Spin</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next top-tier game"
                className="inline-flex items-center justify-center w-10 h-10 bg-[#0A0B0E] border border-[#262A34] hover:border-[#DC2626] text-[#F3F4F6] rounded-sm transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Slot Bars */}
            <div className="flex items-center gap-1 overflow-x-auto py-1" role="tablist" aria-label="Select top-tier game">
              {games.map((game, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={game.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Select ${game.title}`}
                    onClick={() => spinToIndex(idx)}
                    className="py-3 px-0.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                  >
                    <span
                      className={`block h-1.5 rounded-sm transition-all ${
                        selected
                          ? 'w-6 sm:w-8 bg-[#DC2626]'
                          : 'w-2.5 sm:w-3.5 bg-[#262A34] group-hover:bg-[#6B7280]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
