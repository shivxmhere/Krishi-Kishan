import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilterX,
  Info,
  Lightbulb,
  RefreshCw,
  Scale,
  Search,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchMarketPrices,
  type MarketPricesResponse,
} from '@/services/marketService';
import type { RouteId } from '@/types/navigation';
import {
  buildMarketInsights,
  findComparableMandiGroup,
  formatInr,
} from '@/utils/marketInsights';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/utils/cn';

interface MarketIntelligencePageProps {
  onNavigate: (route: RouteId) => void;
}

const COMMON_COMMODITIES = [
  'Wheat',
  'Rice',
  'Maize',
  'Mustard',
  'Bengal Gram(Gram)(Whole)',
  'Tomato',
  'Potato',
  'Onion',
  'Soyabean',
  'Cotton',
];

const COMMON_STATES = [
  'Madhya Pradesh',
  'Maharashtra',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'Rajasthan',
  'Gujarat',
  'Karnataka',
];

const PAGE_LIMIT = 25;

function isoToDdmmyyyy(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return '';
  return `${d}/${m}/${y}`;
}

function getMarketUnavailableKey(
  reason: MarketPricesResponse['reason']
):
  | 'market.reason.api_key_missing'
  | 'market.reason.upstream_timeout'
  | 'market.reason.network_error'
  | 'market.reason.upstream_http_error'
  | 'market.reason.invalid_upstream_response'
  | 'market.reason.unknown' {
  switch (reason) {
    case 'api_key_missing':
      return 'market.reason.api_key_missing';
    case 'upstream_timeout':
      return 'market.reason.upstream_timeout';
    case 'network_error':
      return 'market.reason.network_error';
    case 'upstream_http_error':
      return 'market.reason.upstream_http_error';
    case 'invalid_upstream_response':
      return 'market.reason.invalid_upstream_response';
    default:
      return 'market.reason.unknown';
  }
}

export function MarketIntelligencePage({
  onNavigate,
}: MarketIntelligencePageProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const commodityId = useId();
  const varietyId = useId();
  const stateId = useId();
  const districtId = useId();
  const marketId = useId();
  const dateId = useId();
  const commodityListId = useId();
  const stateListId = useId();

  const [commodity, setCommodity] = useState('');
  const [variety, setVariety] = useState('');
  const [stateFilter, setStateFilter] = useState(() => farmer?.state ?? '');
  const [district, setDistrict] = useState('');
  const [market, setMarket] = useState('');
  const [isoDate, setIsoDate] = useState('');
  const [offset, setOffset] = useState(0);

  const [response, setResponse] = useState<MarketPricesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requestError, setRequestError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  const loadPrices = useCallback(
    async (targetOffset: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const reqId = ++reqSeqRef.current;
      setIsLoading(true);
      setRequestError(null);

      try {
        const data = await fetchMarketPrices(
          {
            commodity,
            variety,
            state: stateFilter,
            district,
            market,
            arrivalDate: isoToDdmmyyyy(isoDate),
            limit: PAGE_LIMIT,
            offset: targetOffset,
          },
          controller.signal
        );
        if (reqId !== reqSeqRef.current) return;
        setResponse(data);
        setOffset(targetOffset);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (reqId !== reqSeqRef.current) return;
        setRequestError(
          err instanceof Error && language === 'en'
            ? err.message
            : t('market.networkError')
        );
      } finally {
        if (reqId === reqSeqRef.current) {
          setIsLoading(false);
        }
      }
    },
    [commodity, variety, stateFilter, district, market, isoDate, language, t]
  );

  useEffect(() => {
    void loadPrices(0);
    return () => {
      abortRef.current?.abort();
    };
    // Initial mount load only; subsequent loads triggered by form submit / pagination / retry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void loadPrices(0);
  };

  const handleClearFilters = () => {
    setCommodity('');
    setVariety('');
    setStateFilter('');
    setDistrict('');
    setMarket('');
    setIsoDate('');
    setOffset(0);
  };

  const hasActiveFilters = Boolean(
    commodity.trim() ||
      variety.trim() ||
      stateFilter.trim() ||
      district.trim() ||
      market.trim() ||
      isoDate.trim()
  );

  const commodityOptions =
    response?.available_commodities && response.available_commodities.length > 0
      ? response.available_commodities
      : COMMON_COMMODITIES;

  const stateOptions =
    response?.available_states && response.available_states.length > 0
      ? response.available_states
      : COMMON_STATES;

  const records = response?.records ?? [];
  const comparableGroup = useMemo(
    () => (response?.status === 'ok' ? findComparableMandiGroup(records) : null),
    [response?.status, records]
  );
  const insights = useMemo(
    () =>
      response?.status === 'ok'
        ? buildMarketInsights(records, hasActiveFilters, language)
        : [],
    [response?.status, records, hasActiveFilters, language]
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

        {response?.status === 'ok' ? (
          response.source_mode === 'live_api' ? (
            <Badge tone="success">{t('market.badgeLiveApi')}</Badge>
          ) : (
            <Badge tone="warning">
              {t('market.badgeLocalDataset', {
                date: response.dataset_date ?? '—',
              })}
            </Badge>
          )
        ) : (
          <Badge tone="warning">{t('market.badgeStatus')}</Badge>
        )}
      </div>

      {/* A. Introduction */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
                <TrendingUp className="h-4 w-4" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
                {t('market.title')}
              </h2>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t('market.intro')}
            </p>
          </div>
        </div>
      </Card>

      {/* B. Search and Filters */}
      <Card className="space-y-4">
        <form onSubmit={handleFilterSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1">
              <label
                htmlFor={commodityId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('market.commodity')}
              </label>
              <input
                id={commodityId}
                list={commodityListId}
                type="text"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                placeholder="Wheat, Onion"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
              <datalist id={commodityListId}>
                {commodityOptions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={varietyId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('market.variety')}
              </label>
              <input
                id={varietyId}
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder={t('market.varietyPlaceholder')}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={stateId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('auth.state')}
              </label>
              <input
                id={stateId}
                list={stateListId}
                type="text"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                placeholder="Bihar"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
              <datalist id={stateListId}>
                {stateOptions.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={districtId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('auth.district')}
              </label>
              <input
                id={districtId}
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Sehore"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={marketId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('market.mandi')}
              </label>
              <input
                id={marketId}
                type="text"
                value={market}
                onChange={(e) => setMarket(e.target.value)}
                placeholder="Ashta"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={dateId}
                className="block text-xs font-medium text-ink-primary"
              >
                {t('market.arrivalDate')}
              </label>
              <input
                id={dateId}
                type="date"
                value={isoDate}
                onChange={(e) => setIsoDate(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
              <Search className="h-4 w-4" />
              <span>{t('market.fetchBtn')}</span>
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleClearFilters}
                disabled={isLoading}
              >
                <FilterX className="h-4 w-4" />
                <span>{t('market.clearFilters')}</span>
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card className="py-10 text-center space-y-3">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-agri-600" />
          <p className="text-sm font-medium text-ink-primary">
            {t('market.loading')}
          </p>
        </Card>
      )}

      {/* Backend / Network Error State */}
      {requestError && !isLoading && (
        <Card className="border-red-200 bg-red-50/70 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold text-red-900">
                {language === 'hi' ? 'बाज़ार सेवा से संपर्क नहीं हो सका' : 'Unable to Reach Market Service'}
              </p>
              <p className="text-xs text-red-800">{requestError}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadPrices(offset)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('common.retry')}</span>
          </Button>
        </Card>
      )}

      {/* Official Source Unavailable State */}
      {!isLoading && !requestError && response?.status === 'unavailable' && (
        <Card className="border-amber-300/80 bg-amber-50/50 space-y-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 mt-0.5 shrink-0 text-amber-700" />
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-semibold text-amber-950">
                {t('market.unavailableTitle')}
              </h3>
              <p className="text-sm text-amber-900 leading-relaxed">
                {t(getMarketUnavailableKey(response.reason))}
              </p>
              <p className="text-xs text-amber-800">
                {t('market.noFabricated')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadPrices(offset)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t('market.retryConn')}</span>
            </Button>

            <a
              href={response.official_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-forest-900 hover:bg-agri-50 transition-colors"
            >
              <span>{t('market.visitAgmarknet')}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <a
              href={response.dataset_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-muted transition-colors"
            >
              <span>data.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Card>
      )}

      {/* Available Market Records */}
      {!isLoading && !requestError && response?.status === 'ok' && (
        <div className="space-y-6">
          {response.source_mode === 'local_dataset' && response.dataset_date && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950"
            >
              <Info className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <span>
                {t('market.localFallbackNotice', { date: response.dataset_date })}
              </span>
            </div>
          )}

          {/* C. Market Price Records */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  {t('market.tableTitle')}
                </h3>
                <p className="text-xs text-ink-muted">
                  {language === 'hi'
                    ? `${response.total} में से ${records.length} रिकॉर्ड दिखाए जा रहे हैं। थोक मंडी भाव खुदरा या गारंटीकृत विक्रय मूल्य नहीं हैं।`
                    : `Showing ${records.length} of ${response.total} records. Wholesale mandi rates are not retail or guaranteed farmer sale prices.`}
                </p>
              </div>
              <Badge tone="neutral">₹/quintal</Badge>
            </div>

            {records.length === 0 ? (
              <div className="rounded-xl bg-surface-muted/60 p-6 text-center space-y-2">
                <p className="text-sm font-medium text-ink-primary">
                  {t('market.noRecordsTitle')}
                </p>
                <p className="text-xs text-ink-muted">
                  {t('market.noRecordsDesc')}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        <th className="py-2.5 pr-3">{t('market.colCommodity')}</th>
                        <th className="py-2.5 px-3">{t('market.colMandi')}</th>
                        <th className="py-2.5 px-3">{t('market.colDate')}</th>
                        <th className="py-2.5 px-3 text-right">{t('market.colMin')}</th>
                        <th className="py-2.5 px-3 text-right">{t('market.colMax')}</th>
                        <th className="py-2.5 pl-3 text-right">{t('market.colModal')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {records.map((rec, idx) => (
                        <tr
                          key={`${rec.market}-${rec.commodity}-${rec.variety}-${rec.arrival_date}-${idx}`}
                          className="hover:bg-surface-muted/40"
                        >
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-ink-primary">
                              {rec.commodity}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {rec.variety} · {rec.grade}
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-medium text-ink-primary">{rec.market}</p>
                            <p className="text-xs text-ink-muted">
                              {rec.district}, {rec.state}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-xs text-ink-secondary">
                            {rec.arrival_date}
                          </td>
                          <td className="py-3 px-3 text-right text-ink-secondary">
                            {formatInr(rec.min_price)}
                          </td>
                          <td className="py-3 px-3 text-right text-ink-secondary">
                            {formatInr(rec.max_price)}
                          </td>
                          <td className="py-3 pl-3 text-right font-display font-bold text-forest-900">
                            {formatInr(rec.modal_price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {records.map((rec, idx) => (
                    <div
                      key={`${rec.market}-${rec.commodity}-${rec.arrival_date}-${idx}`}
                      className="rounded-xl border border-border-subtle bg-surface p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-ink-primary">
                            {rec.commodity}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {rec.variety} · {rec.grade}
                          </p>
                        </div>
                        <Badge tone="neutral">{rec.arrival_date}</Badge>
                      </div>
                      <p className="text-xs text-ink-secondary">
                        <strong className="text-ink-primary">{rec.market}</strong> ·{' '}
                        {rec.district}, {rec.state}
                      </p>
                      <div className="grid grid-cols-3 gap-2 rounded-lg bg-surface-muted/70 p-2 text-center text-xs">
                        <div>
                          <span className="block text-[10px] text-ink-muted">{t('market.colMin')}</span>
                          <span className="font-medium text-ink-primary">
                            {formatInr(rec.min_price)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-ink-muted">{t('market.colMax')}</span>
                          <span className="font-medium text-ink-primary">
                            {formatInr(rec.max_price)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-ink-muted">
                            {t('market.colModal')}
                          </span>
                          <span className="font-bold text-forest-900">
                            {formatInr(rec.modal_price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {response.total > PAGE_LIMIT && (
                  <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={offset === 0 || isLoading}
                      onClick={() => void loadPrices(Math.max(0, offset - PAGE_LIMIT))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>{t('market.prev')}</span>
                    </Button>
                    <span className="text-xs text-ink-muted">
                      {t('market.showingRange', {
                        start: offset + 1,
                        end: Math.min(offset + records.length, response.total),
                        total: response.total,
                      })}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={offset + records.length >= response.total || isLoading}
                      onClick={() => void loadPrices(offset + PAGE_LIMIT)}
                    >
                      <span>{t('market.next')}</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </Card>

          {/* D. Market Comparison & F. Insights */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Market Comparison */}
            <Card className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-agri-600" />
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  {t('market.comparisonTitle')}
                </h3>
              </div>

              {comparableGroup ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-ink-muted">
                    {t('market.comparingLabel', {
                      commodity: comparableGroup.commodity,
                      date: comparableGroup.arrivalDate,
                      unit: comparableGroup.unit,
                    })}
                  </p>
                  <ul className="space-y-2">
                    {comparableGroup.records.slice(0, 6).map((item, idx) => {
                      const diff = (item.modal_price ?? 0) - comparableGroup.lowestModal;
                      return (
                        <li
                          key={`${item.market}-${item.district}-${idx}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-muted/40 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-ink-primary truncate">
                              {item.market}
                            </p>
                            <p className="text-ink-muted truncate">
                              {item.district}, {item.state}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-display font-bold text-forest-900">
                              {formatInr(item.modal_price)}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {diff > 0
                                ? t('market.vsLowest', { diff: formatInr(diff) })
                                : t('market.lowestInGroup')}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {t('market.needTwoMandis')}
                </p>
              )}
            </Card>

            {/* Farmer-Friendly Market Insights */}
            <Card className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-harvest-gold" />
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  {t('market.insightsTitle')}
                </h3>
              </div>

              <div className="space-y-2.5">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={cn(
                      'rounded-xl border p-3 space-y-1',
                      insight.tone === 'warning'
                        ? 'border-amber-200 bg-amber-50/60'
                        : insight.tone === 'success'
                          ? 'border-agri-500/30 bg-agri-50/60'
                          : 'border-border-subtle bg-surface-muted/50'
                    )}
                  >
                    <p className="font-display text-xs font-semibold text-ink-primary">
                      {insight.title}
                    </p>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {insight.detail}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-ink-muted leading-relaxed border-t border-border-subtle pt-2.5">
                {t('market.disclaimer')}
              </p>
            </Card>
          </div>

          {/* E. Price Trends (Honest Daily-Snapshot Notice) */}
          <Card className="bg-surface-muted/40 space-y-2">
            <div className="flex items-center gap-2 text-ink-primary">
              <BarChart3 className="h-4 w-4 text-agri-600" />
              <h3 className="font-display text-sm font-semibold">
                {t('market.trendsTitle')}
              </h3>
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed">
              {t('market.historicalNote')}
            </p>
          </Card>
        </div>
      )}

      {/* Attribution & Retrieval Timestamp */}
      {response && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-1">
          <div className="flex items-center gap-3">
            <span>{t('market.sourceLabel')} {response.source_name}</span>
            <a
              href={response.official_portal_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-forest-800 hover:underline"
            >
              <span>AGMARKNET</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <span>
            {t('market.retrievedAt')}{' '}
            {new Date(response.retrieved_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>
      )}
    </div>
  );
}
