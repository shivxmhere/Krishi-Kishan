import { useState } from 'react';
import {
  Calendar,
  Edit3,
  Eye,
  MapPin,
  Power,
  Sprout,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/i18n/LanguageContext';
import type { ProduceListing } from '@/types/marketplace';
import { formatInr } from '@/utils/marketInsights';

interface ListingCardProps {
  listing: ProduceListing;
  isOwnerMode: boolean;
  onViewDetails: (listing: ProduceListing) => void;
  onEdit?: (listing: ProduceListing) => void;
  onToggleStatus?: (listing: ProduceListing) => Promise<void>;
  onDelete?: (listing: ProduceListing) => Promise<void>;
}

export function ListingCard({
  listing,
  isOwnerMode,
  onViewDetails,
  onEdit,
  onToggleStatus,
  onDelete,
}: ListingCardProps) {
  const { language, t } = useLanguage();
  const isHi = language === 'hi';
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  const handleToggle = async () => {
    if (!onToggleStatus || isMutating) return;
    setIsMutating(true);
    try {
      await onToggleStatus(listing);
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!onDelete || isMutating) return;
    setIsMutating(true);
    try {
      await onDelete(listing);
    } finally {
      setIsMutating(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <Card interactive className="flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-agri-50 text-forest-800">
              <Sprout className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-ink-primary truncate">
                {listing.crop_name}
              </h3>
              <p className="text-xs text-ink-muted truncate capitalize">
                {listing.category}
                {listing.variety ? ` · ${listing.variety}` : ''}
                {listing.quality_grade ? ` · ${listing.quality_grade}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge tone={listing.status === 'available' ? 'success' : 'neutral'}>
              {listing.status === 'available'
                ? isHi ? 'उपलब्ध' : 'Available'
                : isHi ? 'अनुपलब्ध' : 'Unavailable'}
            </Badge>
            {listing.is_demo && <Badge tone="warning">DEMO DATA</Badge>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-muted/60 p-3 border border-border-subtle/80">
          <div>
            <p className="text-[11px] text-ink-muted">{isHi ? 'मात्रा' : 'Quantity'}</p>
            <p className="font-display text-sm font-semibold text-ink-primary">
              {listing.quantity} {listing.quantity_unit}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-ink-muted">{isHi ? 'अपेक्षित मूल्य' : 'Expected Price'}</p>
            <p className="font-display text-sm font-bold text-forest-900">
              {formatInr(listing.expected_price)}{' '}
              <span className="text-[11px] font-normal text-ink-secondary">
                {listing.price_unit}
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-1 text-xs text-ink-secondary">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-agri-600" />
            <span className="truncate">
              {listing.village}, {listing.district}, {listing.state}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            <span>
              {isHi ? 'उपलब्ध:' : 'Available:'} {listing.availability_date} ·{' '}
              {new Date(listing.created_at).toLocaleDateString()}
            </span>
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-border-subtle space-y-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onViewDetails(listing)}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>
            {isOwnerMode
              ? isHi
                ? `विवरण देखें (${listing.enquiry_count} पूछताछ)`
                : `View Details (${listing.enquiry_count} enquiries)`
              : t('marketplace.viewEnquire')}
          </span>
        </Button>

        {isOwnerMode && (
          <>
            {confirmingDelete ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 space-y-2">
                <p className="text-xs font-medium text-red-900">
                  {isHi ? 'क्या यह लिस्टिंग स्थायी रूप से हटाएं?' : 'Delete this listing permanently?'}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={isMutating}
                    onClick={() => setConfirmingDelete(false)}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isMutating}
                    className="flex-1 bg-red-700 hover:bg-red-800"
                    onClick={() => void handleConfirmDelete()}
                  >
                    {t('common.delete')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit?.(listing)}
                  disabled={isMutating}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{t('common.edit')}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleToggle()}
                  disabled={isMutating}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>
                    {listing.status === 'available'
                      ? isHi ? 'रोकें' : 'Pause'
                      : isHi ? 'सक्रिय करें' : 'Activate'}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingDelete(true)}
                  disabled={isMutating}
                  className="text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t('common.delete')}</span>
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
