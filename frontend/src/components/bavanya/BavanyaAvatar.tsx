import { cn } from '@/utils/cn';

interface BavanyaAvatarProps {
  size?: number;
  welcoming?: boolean;
  speaking?: boolean;
  showAvailabilityDot?: boolean;
  className?: string;
}

export function BavanyaAvatar({
  size = 54,
  welcoming = false,
  speaking = false,
  showAvailabilityDot = false,
  className,
}: BavanyaAvatarProps) {
  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center select-none',
        welcoming ? 'bavanya-welcome' : 'bavanya-idle',
        className
      )}
      style={{ width: size, height: size }}
    >
      {speaking && (
        <span
          aria-hidden="true"
          className="bavanya-speaking-ring absolute inset-0 rounded-full ring-2 ring-lime-400 bg-emerald-400/20"
        />
      )}

      <div className="relative h-full w-full overflow-hidden rounded-full bg-gradient-to-br from-lime-50 via-emerald-50 to-agri-100 shadow-md ring-2 ring-white/95">
        <img
          src="/bavanya-avatar.png"
          alt="Bavanya"
          draggable={false}
          className="h-full w-full object-cover object-top scale-105"
        />
      </div>

      {showAvailabilityDot && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-white',
            speaking ? 'bg-lime-400' : 'bg-emerald-500'
          )}
        />
      )}
    </div>
  );
}
