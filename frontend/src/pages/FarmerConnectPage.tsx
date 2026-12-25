import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  FilterX,
  Plus,
  RefreshCw,
  Search,
  Store,
  Users,
} from 'lucide-react';
import { ListingCard } from '@/components/marketplace/ListingCard';
import { ListingDetailModal } from '@/components/marketplace/ListingDetailModal';
import { ListingFormModal } from '@/components/marketplace/ListingFormModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import {
  createListing,
  deleteListing,
  fetchListings,
  fetchMyListings,
  updateListing,
} from '@/services/marketplaceService';
import {
  PRODUCE_CATEGORY_OPTIONS,
  type ListingCreatePayload,
  type ListingStatus,
  type ListingUpdatePayload,
  type MarketplaceSort,
  type ProduceListing,
} from '@/types/marketplace';
import type { RouteId } from '@/types/navigation';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/utils/cn';

interface FarmerConnectPageProps {
  onNavigate: (route: RouteId) => void;
}

type MarketplaceTab = 'browse' | 'my-listings';

export function FarmerConnectPage({ onNavigate }: FarmerConnectPageProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const isHi = language === 'hi';
  const searchId = useId();
  const categoryId = useId();
  const locationId = useId();
  const statusId = useId();
  const sortId = useId();

  const [activeTab, setActiveTab] = useState<MarketplaceTab>('browse');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>('all');
  const [sort, setSort] = useState<MarketplaceSort>('newest');

  const [listings, setListings] = useState<ProduceListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    listing?: ProduceListing | null;
  }>({ open: false, mode: 'create', listing: null });
  const [detailListing, setDetailListing] = useState<ProduceListing | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  const loadMarketplaceListings = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const reqId = ++reqSeqRef.current;
    setIsLoading(true);
    setLoadError(null);

    try {
      if (activeTab === 'my-listings') {
        if (!farmer) {
          setListings([]);
          return;
        }
        const res = await fetchMyListings(statusFilter, controller.signal);
        if (reqId !== reqSeqRef.current) return;
        setListings(res.listings);
      } else {
        const res = await fetchListings(
          {
            search,
            category,
            location: locationFilter,
            status: statusFilter,
            sort,
          },
          controller.signal
        );
        if (reqId !== reqSeqRef.current) return;
        setListings(res.listings);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (reqId !== reqSeqRef.current) return;
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load marketplace listings.'
      );
    } finally {
      if (reqId === reqSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [activeTab, farmer, search, category, locationFilter, statusFilter, sort]);

  useEffect(() => {
    void loadMarketplaceListings();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadMarketplaceListings]);

  const handleCreateSubmit = async (payload: ListingCreatePayload) => {
    await createListing(payload);
    setActionBanner(
      isHi
        ? 'उपज लिस्टिंग डेटाबेस में प्रकाशित हो गई है।'
        : 'Produce listing published to the backend database.'
    );
    await loadMarketplaceListings();
  };

  const handleEditSubmit = async (
    listingId: number,
    payload: ListingUpdatePayload
  ) => {
    await updateListing(listingId, payload);
    setActionBanner(
      isHi ? 'लिस्टिंग सफलतापूर्वक अपडेट हुई।' : 'Listing updated successfully.'
    );
    await loadMarketplaceListings();
  };

  const handleToggleStatus = async (listing: ProduceListing) => {
    const nextStatus: ListingStatus =
      listing.status === 'available' ? 'unavailable' : 'available';
    await updateListing(listing.id, {
      status: nextStatus,
    });
    setActionBanner(
      nextStatus === 'available'
        ? isHi
          ? `${listing.crop_name} लिस्टिंग फिर से सक्रिय की गई।`
          : `${listing.crop_name} listing reactivated.`
        : isHi
          ? `${listing.crop_name} लिस्टिंग अनुपलब्ध चिह्नित की गई।`
          : `${listing.crop_name} listing marked as unavailable.`
    );
    await loadMarketplaceListings();
  };

  const handleDeleteListing = async (listing: ProduceListing) => {
    await deleteListing(listing.id);
    setActionBanner(
      isHi
        ? `${listing.crop_name} लिस्टिंग हटाई गई।`
        : `${listing.crop_name} listing deleted.`
    );
    await loadMarketplaceListings();
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('all');
    setLocationFilter('');
    setStatusFilter('all');
    setSort('newest');
  };

  const hasActiveFilters = Boolean(
    search.trim() ||
      category !== 'all' ||
      locationFilter.trim() ||
      statusFilter !== 'all' ||
      sort !== 'newest'
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common.backToDashboard')}</span>
        </Button>

        <Badge tone="success">
          {farmer
            ? isHi
              ? `लॉगिन: ${farmer.full_name}`
              : `Signed in as ${farmer.full_name}`
            : isHi
              ? 'सार्वजनिक ब्राउज़ · प्रकाशित करने हेतु साइन इन करें'
              : 'Public Browse · Sign in to Publish'}
        </Badge>
      </div>

      {/* Introduction & Primary Action */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
                <Users className="h-4 w-4" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
                {t('marketplace.title')}
              </h2>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t('marketplace.intro')}
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => {
              if (!farmer) {
                onNavigate('login');
                return;
              }
              setFormModalState({ open: true, mode: 'create', listing: null });
            }}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>
              {farmer ? t('marketplace.createListing') : t('marketplace.signInPublish')}
            </span>
          </Button>
        </div>
      </Card>

      {/* Tabs: Browse vs My Listings */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t('marketplace.title')}
          className="inline-flex rounded-xl border border-border-subtle bg-surface p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'browse'}
            onClick={() => setActiveTab('browse')}
            className={cn(
              'rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
              activeTab === 'browse'
                ? 'bg-forest-800 text-white'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            {t('marketplace.browseTab')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'my-listings'}
            onClick={() => {
              if (!farmer) {
                onNavigate('login');
                return;
              }
              setActiveTab('my-listings');
            }}
            className={cn(
              'rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
              activeTab === 'my-listings'
                ? 'bg-forest-800 text-white'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            {t('marketplace.myListingsTab')}
          </button>
        </div>

        <span className="text-xs text-ink-muted">
          {isHi
            ? `${listings.length} लिस्टिंग दिखाई गई`
            : `${listings.length} ${listings.length === 1 ? 'listing' : 'listings'} shown`}
        </span>
      </div>

      {actionBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-agri-500/30 bg-agri-50 px-4 py-2.5 text-xs font-medium text-forest-900"
        >
          <span>{actionBanner}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-forest-800 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, Filters & Sort */}
      <Card className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1">
            <label
              htmlFor={searchId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('marketplace.searchLabel')}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                id={searchId}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isHi ? 'फसल या किस्म...' : 'Crop or variety...'}
                className="w-full rounded-xl border border-border-subtle bg-warm-white pl-8 pr-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={categoryId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('marketplace.categoryLabel')}
            </label>
            <select
              id={categoryId}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            >
              <option value="all">{isHi ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
              {PRODUCE_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={locationId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('marketplace.locationLabel')}
            </label>
            <input
              id={locationId}
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder={isHi ? 'गाँव, जिला, राज्य...' : 'Village, district, state...'}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={statusId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('marketplace.availabilityLabel')}
            </label>
            <select
              id={statusId}
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ListingStatus | 'all')
              }
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            >
              <option value="all">{isHi ? 'सभी स्थितियाँ' : 'All Statuses'}</option>
              <option value="available">{isHi ? 'उपलब्ध' : 'Available'}</option>
              <option value="unavailable">{isHi ? 'अनुपलब्ध' : 'Unavailable'}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={sortId}
              className="block text-xs font-medium text-ink-primary"
            >
              {t('marketplace.sortLabel')}
            </label>
            <select
              id={sortId}
              value={sort}
              onChange={(e) => setSort(e.target.value as MarketplaceSort)}
              className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
            >
              <option value="newest">{isHi ? 'नवीनतम पहले' : 'Newest First'}</option>
              <option value="price_asc">{isHi ? 'भाव: कम से अधिक' : 'Price: Low to High'}</option>
              <option value="price_desc">{isHi ? 'भाव: अधिक से कम' : 'Price: High to Low'}</option>
              <option value="availability">{isHi ? 'शीघ्र उपलब्धता' : 'Earliest Availability'}</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
            >
              <FilterX className="h-3.5 w-3.5" />
              <span>{t('market.clearFilters')}</span>
            </Button>
          </div>
        )}
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card className="py-10 text-center space-y-3">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-agri-600" />
          <p className="text-sm font-medium text-ink-primary">
            {t('marketplace.loading')}
          </p>
        </Card>
      )}

      {/* Error State */}
      {loadError && !isLoading && (
        <Card className="border-red-200 bg-red-50/70 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold text-red-900">
                {isHi ? 'लिस्टिंग लोड नहीं हो सकी' : 'Could Not Load Marketplace Listings'}
              </p>
              <p className="text-xs text-red-800">{loadError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadMarketplaceListings()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('common.retry')}</span>
          </Button>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading && !loadError && listings.length === 0 && (
        <Card className="py-10 text-center space-y-3 bg-surface-muted/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-agri-100 text-forest-800">
            <Store className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-ink-primary">
            {hasActiveFilters
              ? t('marketplace.emptyFilterTitle')
              : activeTab === 'my-listings'
                ? isHi
                  ? 'आपने अभी तक कोई लिस्टिंग प्रकाशित नहीं की है'
                  : 'You Have Not Published Any Listings Yet'
                : t('marketplace.emptyTitle')}
          </h3>
          <p className="mx-auto max-w-md text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {hasActiveFilters
              ? isHi
                ? 'खोज, श्रेणी या स्थान फ़िल्टर बदलकर देखें।'
                : 'Try adjusting or clearing your search, category, or location filters.'
              : isHi
                ? 'उपलब्ध उपज जोड़ने के लिए लिस्टिंग बनाएँ बटन दबाएँ।'
                : 'Be the first to publish an available harvest listing using the Create Listing button.'}
          </p>
          <div className="pt-1 flex justify-center gap-2">
            {hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={handleClearFilters}>
                {t('market.clearFilters')}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!farmer) {
                    onNavigate('login');
                    return;
                  }
                  setFormModalState({ open: true, mode: 'create', listing: null });
                }}
              >
                <Plus className="h-4 w-4" />
                <span>
                  {farmer ? t('marketplace.createListing') : t('marketplace.signInPublish')}
                </span>
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Listing Grid */}
      {!isLoading && !loadError && listings.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isOwnerMode={activeTab === 'my-listings'}
              onViewDetails={setDetailListing}
              onEdit={(item) =>
                setFormModalState({ open: true, mode: 'edit', listing: item })
              }
              onToggleStatus={handleToggleStatus}
              onDelete={handleDeleteListing}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Listing Modal */}
      {formModalState.open && (
        <ListingFormModal
          mode={formModalState.mode}
          initialListing={formModalState.listing}
          onClose={() =>
            setFormModalState({ open: false, mode: 'create', listing: null })
          }
          onSubmitCreate={handleCreateSubmit}
          onSubmitEdit={handleEditSubmit}
        />
      )}

      {/* Listing Detail & Buyer Enquiry Modal */}
      {detailListing && (
        <ListingDetailModal
          listing={detailListing}
          onClose={() => setDetailListing(null)}
          onEnquirySubmitted={() => {
            void loadMarketplaceListings();
          }}
        />
      )}
    </div>
  );
}
