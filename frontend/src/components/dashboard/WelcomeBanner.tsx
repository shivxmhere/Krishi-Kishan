import { LogIn, MapPin, Sun, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import type { RouteId } from '@/types/navigation';

interface WelcomeBannerProps {
  onNavigate: (route: RouteId) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function WelcomeBanner({ onNavigate }: WelcomeBannerProps) {
  const { farmer } = useAuth();
  const greeting = getGreeting();

  const locationText = farmer
    ? [farmer.village, farmer.district, farmer.state, farmer.country]
        .filter(Boolean)
        .join(', ') || 'Location not set'
    : 'Smart Farming Companion';

  return (
    <section
      aria-label="Farmer welcome"
      className="relative overflow-hidden rounded-2xl border border-forest-800/20 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 sm:p-7 text-white shadow-sm"
    >
      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/12 text-agri-100 border-white/15">
              <Sun className="h-3 w-3 text-amber-300" />
              <span>{farmer ? 'Authenticated Account' : 'Krishi-Kishan'}</span>
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs text-agri-100/90">
              <MapPin className="h-3.5 w-3.5 text-agri-400" />
              <span>{locationText}</span>
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white">
            {farmer ? `${greeting}, ${farmer.full_name}` : `${greeting}, Farmer`}
          </h2>

          <p className="text-sm text-agri-100/90 leading-relaxed">
            {farmer
              ? 'Manage your farm plots, track your crops, check live weather, and publish produce listings from your dashboard.'
              : 'Sign in or create a farmer account to save your farms, crop records, and marketplace listings—or explore Weather, Crop Doctor, and Krishi AI right away.'}
          </p>

          {!farmer && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('login')}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigate('register')}
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Create Account</span>
              </Button>
            </div>
          )}
        </div>

        {/* Clean Agricultural Field Illustration */}
        <div className="hidden sm:flex shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 220 130"
            className="h-28 w-48"
            role="img"
            aria-label="Illustration of green terraced farm fields under morning sun"
          >
            <defs>
              <linearGradient id="fieldSun" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id="hillBack" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#16a34a" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#14532d" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="hillFront" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4ade80" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#15803d" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            <rect
              x="4"
              y="4"
              width="212"
              height="122"
              rx="18"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.14)"
            />
            <circle cx="172" cy="34" r="15" fill="url(#fieldSun)" opacity="0.92" />
            <circle cx="172" cy="34" r="22" fill="#fde68a" opacity="0.16" />

            <path
              d="M8 92 Q62 56 124 78 T212 72 L212 122 L8 122 Z"
              fill="url(#hillBack)"
            />
            <path
              d="M8 104 Q76 74 142 96 T212 90 L212 122 L8 122 Z"
              fill="url(#hillFront)"
            />

            <g stroke="#dcfce7" strokeWidth="1.8" strokeLinecap="round" fill="none">
              <path d="M46 106 L46 78" />
              <path d="M46 92 Q39 86 38 80" />
              <path d="M46 86 Q53 80 54 74" />

              <path d="M72 108 L72 74" />
              <path d="M72 90 Q65 84 64 78" />
              <path d="M72 84 Q79 78 80 72" />

              <path d="M98 110 L98 82" />
              <path d="M98 94 Q92 88 91 83" />
              <path d="M98 89 Q104 83 105 78" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
