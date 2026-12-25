import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';

interface FarmerAvatarProps {
  fullName: string;
  photoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function getFarmerInitials(fullName: string): string {
  return (
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'F'
  );
}

export function FarmerAvatar({
  fullName,
  photoUrl,
  size = 'md',
  className,
}: FarmerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  const sizes: Record<NonNullable<FarmerAvatarProps['size']>, string> = {
    sm: 'h-7 w-7 text-xs rounded-lg',
    md: 'h-10 w-10 text-sm rounded-xl',
    lg: 'h-20 w-20 text-xl rounded-2xl',
  };

  if (photoUrl && !imgFailed) {
    return (
      <img
        src={photoUrl}
        alt={`${fullName} profile photo`}
        onError={() => setImgFailed(true)}
        className={cn(
          'object-cover border border-border-subtle shrink-0 bg-surface-muted',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={fullName}
      className={cn(
        'inline-flex items-center justify-center bg-forest-800 font-bold text-white shrink-0',
        sizes[size],
        className
      )}
    >
      {getFarmerInitials(fullName)}
    </span>
  );
}
