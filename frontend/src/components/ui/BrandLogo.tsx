import { useId } from 'react';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
  flying?: boolean;
  variant?: 'full' | 'pinOnly' | 'birdOnly';
}

export function BrandLogo({
  className,
  size = 52,
  animated = true,
  flying = false,
  variant = 'full',
}: BrandLogoProps) {
  const showPin = variant !== 'birdOnly';
  const showBird = variant !== 'pinOnly';
  const uid = useId().replace(/:/g, '');
  const gradRibbon = `kk-ribbon-${uid}`;
  const gradLime = `kk-lime-${uid}`;
  const gradEmerald = `kk-emerald-${uid}`;
  const gradDeep = `kk-deep-${uid}`;
  const gradHill = `kk-hill-${uid}`;
  const gradShine = `kk-shine-${uid}`;
  const clipLogo = `kk-clip-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Krishi-Kishan Logo"
      className={cn(
        'shrink-0 select-none overflow-visible',
        flying && 'krishi-bird-flying drop-shadow-[0_12px_24px_rgba(22,163,74,0.35)]',
        className
      )}
    >
      <defs>
        <linearGradient id={gradRibbon} x1="25" y1="70" x2="215" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A3E635" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        <linearGradient id={gradLime} x1="40" y1="20" x2="170" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BEF264" />
          <stop offset="55%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>

        <linearGradient id={gradEmerald} x1="90" y1="10" x2="180" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        <linearGradient id={gradDeep} x1="50" y1="140" x2="150" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <linearGradient id={gradHill} x1="70" y1="175" x2="195" y2="245" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="55%" stopColor="#65A30D" />
          <stop offset="100%" stopColor="#A3E635" />
        </linearGradient>

        <linearGradient id={gradShine} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#ECFCCB" stopOpacity="0.68" />
          <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <clipPath id={clipLogo}>
          <path d="M96 10 L132 54 C166 56 196 76 206 112 C216 146 200 186 168 224 L120 264 L72 224 C36 186 24 140 38 96 C44 76 54 62 66 50 L40 24 L94 42 Z" />
        </clipPath>
      </defs>

      {/* Outer Pin Frame & Terraced Fields (Stationary when variant="pinOnly") */}
      {showPin && (
        <>
          <g>
            {/* Left outer crescent */}
            <path
              d="M66 50 C36 80 28 134 52 178 C60 194 72 208 82 218 L70 202 C46 164 46 114 66 74 Z"
              fill={`url(#${gradLime})`}
            />
            <path
              d="M66 74 C48 112 50 158 72 194 L82 212 C62 172 60 120 78 86 Z"
              fill={`url(#${gradDeep})`}
              opacity="0.85"
            />

            {/* Right outer crescent */}
            <path
              d="M142 36 C188 52 214 98 206 148 C198 190 166 226 122 262 L116 254 C156 218 184 182 188 142 C192 102 172 64 136 46 Z"
              fill={`url(#${gradRibbon})`}
            />
            <path
              d="M188 106 C198 138 186 178 156 212 C176 180 182 146 174 114 Z"
              fill="#BEF264"
              opacity="0.8"
            />
          </g>

          {/* Terraced Agricultural Fields at Bottom */}
          <g>
            <path
              d="M84 166 C108 166 130 174 148 188 C126 184 104 184 82 190 Z"
              fill={`url(#${gradDeep})`}
            />
            <path
              d="M80 194 C106 186 134 188 156 200 C130 198 104 202 82 212 Z"
              fill={`url(#${gradEmerald})`}
            />
            <path
              d="M86 222 C112 196 148 180 184 180 L176 196 C146 198 116 214 96 236 Z"
              fill={`url(#${gradHill})`}
            />
            <path
              d="M100 242 C122 218 150 204 176 202 L162 222 C140 226 122 238 110 252 Z"
              fill={`url(#${gradEmerald})`}
            />
            <path
              d="M114 256 C128 240 144 230 160 228 L122 262 Z"
              fill="#064E3B"
            />
          </g>
        </>
      )}

      {/* Bird (Back Wing + Body/Head/Beak/Tail + Front Leaf-Wing) */}
      {showBird && (
        <>
          <g className={animated ? 'krishi-wing-back' : undefined}>
            <polygon points="96,10 132,56 112,78 92,46" fill={`url(#${gradEmerald})`} />
            <polygon points="96,10 112,78 94,70" fill="#34D399" opacity="0.85" />
            <polygon points="112,78 132,56 138,82" fill="#047857" />
          </g>

          <g>
            <polygon points="92,136 116,144 52,198 76,162" fill={`url(#${gradEmerald})`} />
            <polygon points="76,162 92,136 52,198" fill="#4ADE80" opacity="0.7" />
            <path d="M52 198 C66 192 80 198 74 220 C66 206 58 202 52 198 Z" fill="#059669" />

            <polygon points="92,136 126,112 142,146 116,144" fill="#10B981" />
            <polygon points="126,112 154,104 142,146" fill="#059669" />
            <polygon points="126,112 146,82 154,104" fill="#34D399" />
            <polygon points="142,146 154,104 170,118" fill="#047857" />

            <polygon points="146,82 162,64 178,76 154,104" fill={`url(#${gradLime})`} />
            <polygon points="162,64 178,64 184,74 178,76" fill="#BEF264" />
            <polygon points="154,104 178,76 176,94" fill="#10B981" />

            <polygon points="184,72 204,78 182,82" fill="#A3E635" />
            <polygon points="182,82 204,78 180,86" fill="#15803D" />
          </g>

          <g className={animated ? 'krishi-wing-front' : undefined}>
            <polygon points="40,24 102,52 126,112 72,88" fill={`url(#${gradLime})`} />
            <polygon points="40,24 72,88 60,58" fill="#A3E635" opacity="0.85" />
            <polygon points="102,52 134,88 126,112" fill="#34D399" />
            <polygon points="72,88 126,112 92,114" fill="#059669" />
            <polygon points="102,52 126,112 142,102" fill="#BEF264" opacity="0.7" />

            <path
              d="M44 27 L122 108 M70 54 L94 52 M84 68 L108 66 M96 82 L118 82 M74 58 L70 80 M88 72 L86 94"
              stroke="#064E3B"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        </>
      )}

      {/* Continuous Shining Sweep Every Second */}
      {animated && (
        <g clipPath={`url(#${clipLogo})`} pointerEvents="none">
          <rect
            x="-140"
            y="-40"
            width="120"
            height="360"
            transform="rotate(24 120 135)"
            fill={`url(#${gradShine})`}
            className="krishi-logo-shine"
          />
        </g>
      )}
    </svg>
  );
}
