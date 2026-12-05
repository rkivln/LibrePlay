import {useEffect, useState} from 'react';
import {Gamepad2} from 'lucide-react';

interface GameArtworkProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  title: string;
  genre: string;
  fit?: 'cover' | 'contain';
  className?: string;
}

export function GameArtwork({
  src,
  fallbackSrc,
  alt,
  title,
  genre,
  fit = 'cover',
  className = '',
}: GameArtworkProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setFailed(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
    } else {
      setFailed(true);
    }
  };

  if (!activeSrc || failed) {
    return (
      <div
        className={`relative w-full h-full bg-[#1A1D24] flex flex-col justify-between p-5 border-b border-[#262A34] select-none overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between text-[#9CA3AF]">
          <span className="text-[11px] font-mono uppercase tracking-widest">{genre || 'PC Title'}</span>
          <Gamepad2 className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-[#F3F4F6] leading-snug line-clamp-2">
            {title}
          </p>
          <p className="text-xs text-[#9CA3AF] mt-1">PC Library Record</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={handleError}
      className={`w-full h-full ${fit === 'contain' ? 'object-contain' : 'object-cover object-center'} ${className}`}
    />
  );
}
