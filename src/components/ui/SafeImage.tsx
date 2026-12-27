import { useState } from 'react';
import { Utensils, Dumbbell } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackType?: 'food' | 'fitness';
  accentColor?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackType = 'food',
  accentColor = '#C8102E',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#1B1B1B] text-white ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, ${accentColor}38, transparent 58%), radial-gradient(circle at 85% 85%, #C8102E22, transparent 52%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85">
            {fallbackType === 'fitness' ? (
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Utensils className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          {fallbackTitle && (
            <span className="max-w-[200px] text-xs font-medium tracking-wide text-white/85">
              {fallbackTitle}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
