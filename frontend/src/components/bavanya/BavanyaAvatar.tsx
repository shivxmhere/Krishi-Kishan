import { useId } from 'react';
import { cn } from '@/utils/cn';

interface BavanyaAvatarProps {
  size?: number;
  welcoming?: boolean;
  showAvailabilityDot?: boolean;
  className?: string;
}

export function BavanyaAvatar({
  size = 54,
  welcoming = false,
  showAvailabilityDot = false,
  className,
}: BavanyaAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `bv-bg-${uid}`;
  const scarfGrad = `bv-scarf-${uid}`;
  const hairGrad = `bv-hair-${uid}`;

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center select-none',
        welcoming ? 'bavanya-welcome' : 'bavanya-idle',
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="rounded-full shadow-md ring-2 ring-white/90"
      >
        <defs>
          <linearGradient id={bgGrad} x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECFCCB" />
            <stop offset="55%" stopColor="#BBF7D0" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id={scarfGrad} x1="18" y1="62" x2="78" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
          <linearGradient id={hairGrad} x1="24" y1="14" x2="72" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#292524" />
            <stop offset="100%" stopColor="#1C1917" />
          </linearGradient>
        </defs>

        {/* Soft botanical circular backdrop */}
        <circle cx="48" cy="48" r="47" fill={`url(#${bgGrad})`} />

        {/* Back hair */}
        <path
          d="M24 44 C24 22 36 14 48 14 C60 14 72 22 72 44 L74 72 C68 66 64 56 62 48 L34 48 C32 56 28 66 22 72 Z"
          fill={`url(#${hairGrad})`}
        />

        {/* Shoulders & traditional green kurta/dupatta */}
        <path
          d="M16 92 C18 74 30 66 48 66 C66 66 78 74 80 92 Z"
          fill={`url(#${scarfGrad})`}
        />
        <path
          d="M26 71 C35 76 42 82 48 92 C54 82 61 76 70 71"
          stroke="#A3E635"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Neck */}
        <rect x="42" y="57" width="12" height="12" rx="5" fill="#F2B88B" />

        {/* Face */}
        <path
          d="M31 41 C31 28 38 22 48 22 C58 22 65 28 65 41 C65 54 57 62 48 62 C39 62 31 54 31 41 Z"
          fill="#F7C59F"
        />

        {/* Soft cheek blush */}
        <ellipse cx="37" cy="47" rx="3.5" ry="2" fill="#F48FB1" opacity="0.32" />
        <ellipse cx="59" cy="47" rx="3.5" ry="2" fill="#F48FB1" opacity="0.32" />

        {/* Front parted hair & subtle leaf clip */}
        <path
          d="M30 39 C31 24 39 18 48 18 C57 18 65 24 66 39 C60 31 54 27 48 26 C42 27 36 31 30 39 Z"
          fill={`url(#${hairGrad})`}
        />
        <path
          d="M61 28 C65 25 68 27 66 31 C63 32 61 30 61 28 Z"
          fill="#84CC16"
        />

        {/* Small bindi */}
        <circle cx="48" cy="35.5" r="1.4" fill="#15803D" />

        {/* Eyebrows */}
        <path
          d="M36.5 37.5 Q40 35.8 43.5 37.5"
          stroke="#292524"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M52.5 37.5 Q56 35.8 59.5 37.5"
          stroke="#292524"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Eyes with natural blinking */}
        <g className="bavanya-eyes">
          <ellipse cx="40" cy="42" rx="2.3" ry="2.6" fill="#1C1917" />
          <ellipse cx="56" cy="42" rx="2.3" ry="2.6" fill="#1C1917" />
          <circle cx="40.8" cy="41.1" r="0.8" fill="#FFFFFF" />
          <circle cx="56.8" cy="41.1" r="0.8" fill="#FFFFFF" />
        </g>

        {/* Warm gentle smile */}
        <path
          d="M42.5 51.5 Q48 56 53.5 51.5"
          stroke="#9A3412"
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {showAvailabilityDot && (
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white"
        />
      )}
    </div>
  );
}
