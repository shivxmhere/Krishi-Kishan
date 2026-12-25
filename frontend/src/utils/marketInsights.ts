import type { MarketPriceRecord } from '@/services/marketService';

export interface MarketInsight {
  id: string;
  title: string;
  detail: string;
  tone: 'info' | 'warning' | 'success';
}

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatInr(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return INR_FORMATTER.format(value);
}

export interface ComparableGroup {
  commodity: string;
  arrivalDate: string;
  unit: string;
  records: MarketPriceRecord[];
  lowestModal: number;
  highestModal: number;
}

export function findComparableMandiGroup(
  records: MarketPriceRecord[]
): ComparableGroup | null {
  const buckets = new Map<string, MarketPriceRecord[]>();

  for (const record of records) {
    if (record.modal_price === null || !Number.isFinite(record.modal_price)) {
      continue;
    }
    const key = `${record.commodity.toLowerCase()}||${record.arrival_date}||${record.unit}`;
    const existing = buckets.get(key) ?? [];
    existing.push(record);
    buckets.set(key, existing);
  }

  let bestGroup: MarketPriceRecord[] | null = null;
  for (const group of buckets.values()) {
    if (group.length >= 2 && (!bestGroup || group.length > bestGroup.length)) {
      bestGroup = group;
    }
  }

  if (!bestGroup) return null;

  const sorted = [...bestGroup].sort(
    (a, b) => (b.modal_price ?? 0) - (a.modal_price ?? 0)
  );
  const highestModal = sorted[0].modal_price ?? 0;
  const lowestModal = sorted[sorted.length - 1].modal_price ?? 0;

  return {
    commodity: sorted[0].commodity,
    arrivalDate: sorted[0].arrival_date,
    unit: sorted[0].unit,
    records: sorted,
    lowestModal,
    highestModal,
  };
}

export function buildMarketInsights(
  records: MarketPriceRecord[],
  hasActiveFilters: boolean
): MarketInsight[] {
  if (records.length === 0) {
    return [
      {
        id: 'no-records',
        title: 'No Matching Mandi Records',
        detail: hasActiveFilters
          ? 'No daily records matched your current filters. Try clearing one or more filters (such as district or arrival date).'
          : 'No daily records were returned for this query.',
        tone: 'info',
      },
    ];
  }

  const insights: MarketInsight[] = [];
  const comparable = findComparableMandiGroup(records);

  if (comparable) {
    const top = comparable.records[0];
    const bottom = comparable.records[comparable.records.length - 1];
    const spread = comparable.highestModal - comparable.lowestModal;

    insights.push({
      id: 'modal-range',
      title: `${comparable.commodity} Modal Price Range (${comparable.arrivalDate})`,
      detail: `Across ${comparable.records.length} mandis on ${comparable.arrivalDate}, the highest reported modal price is ${formatInr(comparable.highestModal)} (${top.market}, ${top.district}) and the lowest is ${formatInr(comparable.lowestModal)} (${bottom.market}, ${bottom.district}) in ${comparable.unit}.`,
      tone: 'success',
    });

    if (spread > 0) {
      insights.push({
        id: 'price-spread',
        title: 'Inter-Mandi Modal Spread',
        detail: `There is a ${formatInr(spread)} (${comparable.unit}) difference between the highest and lowest modal prices among these ${comparable.records.length} comparable mandis on ${comparable.arrivalDate}.`,
        tone: 'info',
      });
    }
  } else {
    insights.push({
      id: 'single-or-mixed',
      title: 'Limited Comparable Mandis',
      detail:
        'Fewer than two records share the exact same commodity, unit, and arrival date in the current view, so inter-mandi spread is not computed.',
      tone: 'info',
    });
  }

  const distinctDates = Array.from(
    new Set(records.map((r) => r.arrival_date).filter(Boolean))
  );
  if (distinctDates.length > 1) {
    insights.push({
      id: 'date-variance',
      title: 'Multiple Reporting Dates Present',
      detail: `Retrieved records span ${distinctDates.length} arrival dates (${distinctDates.slice(0, 3).join(', ')}). Compare prices only across matching dates.`,
      tone: 'warning',
    });
  }

  return insights;
}
