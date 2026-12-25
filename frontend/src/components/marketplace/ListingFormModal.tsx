import React, { useEffect, useId, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  PRICE_UNITS,
  PRODUCE_CATEGORY_OPTIONS,
  QUANTITY_UNITS,
  type ListingCreatePayload,
  type ListingUpdatePayload,
  type ProduceCategory,
  type ProduceListing,
} from '@/types/marketplace';

interface ListingFormModalProps {
  mode: 'create' | 'edit';
  initialListing?: ProduceListing | null;
  onClose: () => void;
  onSubmitCreate: (payload: ListingCreatePayload) => Promise<void>;
  onSubmitEdit: (listingId: number, payload: ListingUpdatePayload) => Promise<void>;
}

interface FieldErrors {
  cropName?: string;
  quantity?: string;
  expectedPrice?: string;
  village?: string;
  district?: string;
  state?: string;
  availabilityDate?: string;
}

export function ListingFormModal({
  mode,
  initialListing,
  onClose,
  onSubmitCreate,
  onSubmitEdit,
}: ListingFormModalProps) {
  const titleId = useId();
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const isHi = language === 'hi';
  const [cropName, setCropName] = useState(initialListing?.crop_name ?? '');
  const [category, setCategory] = useState<ProduceCategory>(
    initialListing?.category ?? 'cereals'
  );
  const [variety, setVariety] = useState(initialListing?.variety ?? '');
  const [quantity, setQuantity] = useState(
    initialListing ? String(initialListing.quantity) : ''
  );
  const [quantityUnit, setQuantityUnit] = useState(
    initialListing?.quantity_unit ?? 'quintal'
  );
  const [expectedPrice, setExpectedPrice] = useState(
    initialListing ? String(initialListing.expected_price) : ''
  );
  const [priceUnit, setPriceUnit] = useState(
    initialListing?.price_unit ?? '₹/quintal'
  );
  const [qualityGrade, setQualityGrade] = useState(
    initialListing?.quality_grade ?? ''
  );
  const [village, setVillage] = useState(
    initialListing?.village ?? (mode === 'create' ? (farmer?.village ?? '') : '')
  );
  const [district, setDistrict] = useState(
    initialListing?.district ?? (mode === 'create' ? (farmer?.district ?? '') : '')
  );
  const [stateName, setStateName] = useState(
    initialListing?.state ?? (mode === 'create' ? (farmer?.state ?? '') : '')
  );
  const [availabilityDate, setAvailabilityDate] = useState(
    initialListing?.availability_date ?? new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState(
    initialListing?.description ?? ''
  );
  const [contactPreference, setContactPreference] = useState(
    initialListing?.contact_preference ?? ''
  );

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isSubmitting, onClose]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    const qtyNum = Number(quantity);
    const priceNum = Number(expectedPrice);

    if (cropName.trim().length < 2) {
      next.cropName = isHi
        ? 'फसल या उपज का नाम दर्ज करें (कम से कम 2 अक्षर)।'
        : 'Enter a crop or produce name (at least 2 characters).';
    }
    if (!quantity.trim() || !Number.isFinite(qtyNum) || qtyNum <= 0) {
      next.quantity = isHi ? 'मात्रा धनात्मक संख्या होनी चाहिए।' : 'Quantity must be a positive number.';
    } else if (qtyNum > 100000) {
      next.quantity = isHi ? 'मात्रा 100,000 या उससे कम होनी चाहिए।' : 'Quantity must be 100,000 or less.';
    }

    if (
      expectedPrice.trim() === '' ||
      !Number.isFinite(priceNum) ||
      priceNum < 0
    ) {
      next.expectedPrice = isHi ? 'अपेक्षित मूल्य 0 या अधिक होना चाहिए।' : 'Expected price must be 0 or higher.';
    } else if (priceNum > 1000000) {
      next.expectedPrice = isHi ? 'अपेक्षित मूल्य अधिकतम सीमा से अधिक है।' : 'Expected price exceeds the maximum allowed limit.';
    }

    if (village.trim().length < 2) {
      next.village = isHi ? 'गाँव का नाम आवश्यक है।' : 'Village name is required.';
    }
    if (district.trim().length < 2) {
      next.district = isHi ? 'जिला नाम आवश्यक है।' : 'District name is required.';
    }
    if (stateName.trim().length < 2) {
      next.state = isHi ? 'राज्य का नाम आवश्यक है।' : 'State name is required.';
    }

    if (!availabilityDate || Number.isNaN(Date.parse(availabilityDate))) {
      next.availabilityDate = isHi ? 'सही उपलब्धता तिथि चुनें।' : 'Enter a valid availability date.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'create') {
        await onSubmitCreate({
          crop_name: cropName.trim(),
          category,
          variety: variety.trim() || undefined,
          quantity: Number(quantity),
          quantity_unit: quantityUnit,
          expected_price: Number(expectedPrice),
          price_unit: priceUnit,
          quality_grade: qualityGrade.trim() || undefined,
          village: village.trim(),
          district: district.trim(),
          state: stateName.trim(),
          availability_date: availabilityDate,
          description: description.trim() || undefined,
          contact_preference: contactPreference.trim() || undefined,
        });
      } else if (initialListing) {
        await onSubmitEdit(initialListing.id, {
          crop_name: cropName.trim(),
          category,
          variety: variety.trim(),
          quantity: Number(quantity),
          quantity_unit: quantityUnit,
          expected_price: Number(expectedPrice),
          price_unit: priceUnit,
          quality_grade: qualityGrade.trim(),
          village: village.trim(),
          district: district.trim(),
          state: stateName.trim(),
          availability_date: availabilityDate,
          description: description.trim(),
          contact_preference: contactPreference.trim(),
        });
      }
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save produce listing.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <h2
              id={titleId}
              className="font-display text-lg font-bold text-ink-primary"
            >
              {mode === 'create'
                ? t('marketplace.createListing')
                : isHi ? 'उपज लिस्टिंग संपादित करें' : 'Edit Produce Listing'}
            </h2>
            <p className="text-xs text-ink-muted">
              {isHi ? 'प्रकाशनकर्ता:' : 'Publishing as'} {farmer?.full_name ?? (isHi ? 'पंजीकृत किसान' : 'Authenticated Farmer')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close listing form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-ink-secondary hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Crop / Produce Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g., Wheat, Soyabean, Tomato"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
              {errors.cropName && (
                <p className="text-xs text-red-600">{errors.cropName}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Category <span className="text-red-600">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProduceCategory)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              >
                {PRODUCE_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Quantity <span className="text-red-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="25"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                />
                <select
                  aria-label="Quantity unit"
                  value={quantityUnit}
                  onChange={(e) => setQuantityUnit(e.target.value)}
                  className="rounded-xl border border-border-subtle bg-warm-white px-2.5 py-2 text-sm text-ink-primary focus:border-agri-600 focus:outline-none"
                >
                  {QUANTITY_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              {errors.quantity && (
                <p className="text-xs text-red-600">{errors.quantity}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Expected Price <span className="text-red-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={expectedPrice}
                  onChange={(e) => setExpectedPrice(e.target.value)}
                  placeholder="2550"
                  className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                />
                <select
                  aria-label="Price unit"
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  className="rounded-xl border border-border-subtle bg-warm-white px-2.5 py-2 text-sm text-ink-primary focus:border-agri-600 focus:outline-none"
                >
                  {PRICE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              {errors.expectedPrice && (
                <p className="text-xs text-red-600">{errors.expectedPrice}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Variety <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g., Lokwan, HD-2967"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Quality / Grade{' '}
                <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                placeholder="e.g., FAQ, Grade A, Cleaned"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Village <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g., Bilkisganj"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
              {errors.village && (
                <p className="text-xs text-red-600">{errors.village}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                District <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g., Sehore"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
              {errors.district && (
                <p className="text-xs text-red-600">{errors.district}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                State <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g., Madhya Pradesh"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
              {errors.state && (
                <p className="text-xs text-red-600">{errors.state}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Availability / Harvest Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
              {errors.availabilityDate && (
                <p className="text-xs text-red-600">{errors.availabilityDate}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink-primary">
              Contact Preference{' '}
              <span className="text-ink-muted font-normal">(Optional, no private phone)</span>
            </label>
            <input
              type="text"
              value={contactPreference}
              onChange={(e) => setContactPreference(e.target.value)}
              placeholder="e.g., In-app buyer enquiry (Morning 8–11 AM)"
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink-primary">
              Description{' '}
              <span className="text-ink-muted font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Moisture level, packaging, harvest notes..."
              maxLength={1000}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            />
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-border-subtle">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {mode === 'create'
                ? isHi ? 'लिस्टिंग प्रकाशित करें' : 'Publish Listing'
                : isHi ? 'बदलाव सहेजें' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
