import React, { useEffect, useId, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Send,
  User,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  fetchOwnerEnquiries,
  submitEnquiry,
} from '@/services/marketplaceService';
import type {
  EnquirySubmitResponse,
  OwnerEnquiryItem,
  ProduceListing,
} from '@/types/marketplace';
import { formatInr } from '@/utils/marketInsights';

interface ListingDetailModalProps {
  listing: ProduceListing;
  onClose: () => void;
  onEnquirySubmitted: () => void;
}

export function ListingDetailModal({
  listing,
  onClose,
  onEnquirySubmitted,
}: ListingDetailModalProps) {
  const titleId = useId();
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const isHi = language === 'hi';
  const isOwner = Boolean(farmer && listing.farmer_id === farmer.id);

  const [buyerName, setBuyerName] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [requestedQuantity, setRequestedQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] =
    useState<EnquirySubmitResponse | null>(null);

  const [ownerEnquiries, setOwnerEnquiries] = useState<OwnerEnquiryItem[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!isOwner || listing.enquiry_count === 0) return;
    setLoadingEnquiries(true);
    fetchOwnerEnquiries(listing.id)
      .then(setOwnerEnquiries)
      .catch(() => setOwnerEnquiries([]))
      .finally(() => setLoadingEnquiries(false));
  }, [isOwner, listing.id, listing.enquiry_count]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const qty = Number(requestedQuantity);
    if (buyerName.trim().length < 2) {
      setFormError(isHi ? 'कृपया अपना नाम दर्ज करें (कम से कम 2 अक्षर)।' : 'Please enter your name (at least 2 characters).');
      return;
    }
    if (contactDetails.trim().length < 5) {
      setFormError(isHi ? 'कृपया मान्य संपर्क विवरण (फ़ोन या ईमेल) दर्ज करें।' : 'Please enter valid contact details (phone or email).');
      return;
    }
    if (!requestedQuantity.trim() || !Number.isFinite(qty) || qty <= 0) {
      setFormError(isHi ? 'अनुरोधित मात्रा धनात्मक संख्या होनी चाहिए।' : 'Requested quantity must be a positive number.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError(isHi ? 'कृपया एक संक्षिप्त संदेश लिखें (कम से कम 5 अक्षर)।' : 'Please include a short message (at least 5 characters).');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await submitEnquiry(listing.id, {
        buyer_name: buyerName.trim(),
        contact_details: contactDetails.trim(),
        requested_quantity: qty,
        message: message.trim(),
      });
      setSubmittedEnquiry(res);
      setBuyerName('');
      setContactDetails('');
      setRequestedQuantity('');
      setMessage('');
      onEnquirySubmitted();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry. Please try again.'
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
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={titleId}
                className="font-display text-xl font-bold text-ink-primary"
              >
                {listing.crop_name}
              </h2>
              <Badge
                tone={listing.status === 'available' ? 'success' : 'neutral'}
              >
                {listing.status === 'available' ? 'Available' : 'Unavailable'}
              </Badge>
              {listing.is_demo && <Badge tone="warning">DEMO DATA</Badge>}
            </div>
            <p className="text-xs text-ink-muted capitalize">
              Category: {listing.category}
              {listing.variety ? ` · Variety: ${listing.variety}` : ''}
              {listing.quality_grade ? ` · Grade: ${listing.quality_grade}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close listing details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-ink-secondary hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-muted/60 p-3 border border-border-subtle/80">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Quantity &amp; Expected Price
            </p>
            <p className="mt-1 font-display text-base font-bold text-forest-900">
              {listing.quantity} {listing.quantity_unit} ·{' '}
              {formatInr(listing.expected_price)}{' '}
              <span className="text-xs font-normal text-ink-secondary">
                ({listing.price_unit})
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-surface-muted/60 p-3 border border-border-subtle/80">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Location &amp; Availability
            </p>
            <p className="mt-1 text-xs text-ink-primary flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-agri-600 shrink-0" />
              <span>
                {listing.village}, {listing.district}, {listing.state}
              </span>
            </p>
            <p className="mt-1 text-xs text-ink-secondary flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-ink-muted shrink-0" />
              <span>Available from: {listing.availability_date}</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-ink-primary font-semibold">
            <User className="h-3.5 w-3.5 text-agri-600" />
            <span>Farmer: {listing.farmer_display_name}</span>
          </div>
          {listing.contact_preference && (
            <p className="text-ink-secondary">
              Contact preference: {listing.contact_preference}
            </p>
          )}
          {listing.description && (
            <p className="text-ink-secondary leading-relaxed pt-1">
              {listing.description}
            </p>
          )}
        </div>

        {/* Owner Enquiries View (only for demo owner) */}
        {isOwner && (
          <div className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-semibold text-ink-primary">
                Received Buyer Enquiries ({listing.enquiry_count})
              </p>
              <Badge tone="neutral">Owner View</Badge>
            </div>
            {loadingEnquiries ? (
              <p className="text-xs text-ink-muted">Loading enquiries...</p>
            ) : ownerEnquiries.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No enquiries submitted for this listing yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {ownerEnquiries.map((enq) => (
                  <li
                    key={enq.id}
                    className="rounded-lg border border-border-subtle bg-surface p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold text-ink-primary">
                      <span>{enq.buyer_name}</span>
                      <span>
                        Requested: {enq.requested_quantity} {listing.quantity_unit}
                      </span>
                    </div>
                    <p className="text-ink-secondary">{enq.message}</p>
                    <p className="text-[11px] text-ink-muted">
                      Contact: {enq.contact_details}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Buyer Enquiry Form */}
        <div className="border-t border-border-subtle pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-agri-600" />
            <h3 className="font-display text-base font-semibold text-ink-primary">
              {t('marketplace.sendEnquiry')}
            </h3>
          </div>

          {listing.status !== 'available' ? (
            <p className="rounded-xl bg-surface-muted px-3.5 py-2.5 text-xs text-ink-secondary">
              {isHi
                ? 'यह लिस्टिंग वर्तमान में अनुपलब्ध है और नई पूछताछ स्वीकार नहीं कर रही है।'
                : 'This listing is currently marked as unavailable and is not accepting new enquiries.'}
            </p>
          ) : submittedEnquiry ? (
            <div
              role="status"
              className="rounded-xl border border-agri-500/30 bg-agri-50 p-4 space-y-2"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                <CheckCircle2 className="h-4 w-4 text-agri-600" />
                <span>
                  {isHi
                    ? `पूछताछ सहेजी गई (#${submittedEnquiry.id})`
                    : `Enquiry Saved (#${submittedEnquiry.id})`}
                </span>
              </div>
              <p className="text-xs text-forest-900/90 leading-relaxed">
                {submittedEnquiry.delivery_note}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSubmittedEnquiry(null)}
              >
                {isHi ? 'एक और पूछताछ भेजें' : 'Send Another Enquiry'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleEnquirySubmit} noValidate className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder={isHi ? 'खरीदार का नाम *' : 'Buyer name *'}
                  aria-label="Buyer name"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
                <input
                  type="text"
                  value={contactDetails}
                  onChange={(e) => setContactDetails(e.target.value)}
                  placeholder={isHi ? 'फ़ोन या ईमेल *' : 'Phone or email *'}
                  aria-label="Contact details"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(e.target.value)}
                  placeholder={`${isHi ? 'मात्रा' : 'Qty'} (${listing.quantity_unit}) *`}
                  aria-label="Requested quantity"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
                />
              </div>

              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isHi
                    ? 'अपना संदेश लिखें (पिकअप समय, गुणवत्ता आदि)...'
                    : 'Write your enquiry message (pickup timing, quality questions)...'
                }
                aria-label="Enquiry message"
                maxLength={600}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{formError}</span>
                </div>
              )}

              <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
                <Send className="h-4 w-4" />
                <span>{t('marketplace.submitEnquiry')}</span>
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
