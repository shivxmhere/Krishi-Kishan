import type { SupportedLanguage } from '@/types/auth';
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
  hasActiveFilters: boolean,
  language: SupportedLanguage = 'en'
): MarketInsight[] {
  const isHi = language === 'hi';
  if (records.length === 0) {
    return [
      {
        id: 'no-records',
        title: isHi ? 'कोई मिलान मंडी रिकॉर्ड नहीं' : 'No Matching Mandi Records',
        detail: hasActiveFilters
          ? isHi
            ? 'आपके वर्तमान फ़िल्टर से कोई दैनिक रिकॉर्ड नहीं मिला। एक या अधिक फ़िल्टर (जैसे जिला या आगमन तिथि) हटाकर देखें।'
            : 'No daily records matched your current filters. Try clearing one or more filters (such as district or arrival date).'
          : isHi
            ? 'इस खोज के लिए कोई दैनिक रिकॉर्ड नहीं मिला।'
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
      title: isHi
        ? `${comparable.commodity} मॉडल भाव सीमा (${comparable.arrivalDate})`
        : `${comparable.commodity} Modal Price Range (${comparable.arrivalDate})`,
      detail: isHi
        ? `${comparable.arrivalDate} को ${comparable.records.length} मंडियों में सबसे अधिक मॉडल भाव ${formatInr(comparable.highestModal)} (${top.market}, ${top.district}) और सबसे कम ${formatInr(comparable.lowestModal)} (${bottom.market}, ${bottom.district}) (${comparable.unit}) रहा।`
        : `Across ${comparable.records.length} mandis on ${comparable.arrivalDate}, the highest reported modal price is ${formatInr(comparable.highestModal)} (${top.market}, ${top.district}) and the lowest is ${formatInr(comparable.lowestModal)} (${bottom.market}, ${bottom.district}) in ${comparable.unit}.`,
      tone: 'success',
    });

    if (spread > 0) {
      insights.push({
        id: 'price-spread',
        title: isHi ? 'मंडियों के बीच मॉडल भाव अंतर' : 'Inter-Mandi Modal Spread',
        detail: isHi
          ? `${comparable.arrivalDate} को इन ${comparable.records.length} तुलनीय मंडियों के सबसे अधिक और सबसे कम मॉडल भाव में ${formatInr(spread)} (${comparable.unit}) का अंतर है।`
          : `There is a ${formatInr(spread)} (${comparable.unit}) difference between the highest and lowest modal prices among these ${comparable.records.length} comparable mandis on ${comparable.arrivalDate}.`,
        tone: 'info',
      });
    }
  } else {
    insights.push({
      id: 'single-or-mixed',
      title: isHi ? 'सीमित तुलनीय मंडियाँ' : 'Limited Comparable Mandis',
      detail: isHi
        ? 'वर्तमान दृश्य में एक ही फसल, इकाई और आगमन तिथि वाले दो से कम रिकॉर्ड हैं, इसलिए मंडियों के बीच अंतर नहीं निकाला गया।'
        : 'Fewer than two records share the exact same commodity, unit, and arrival date in the current view, so inter-mandi spread is not computed.',
      tone: 'info',
    });
  }

  const distinctDates = Array.from(
    new Set(records.map((r) => r.arrival_date).filter(Boolean))
  );
  if (distinctDates.length > 1) {
    insights.push({
      id: 'date-variance',
      title: isHi ? 'एक से अधिक तिथियों के रिकॉर्ड' : 'Multiple Reporting Dates Present',
      detail: isHi
        ? `प्राप्त रिकॉर्ड ${distinctDates.length} अलग-अलग आगमन तिथियों (${distinctDates.slice(0, 3).join(', ')}) के हैं। केवल समान तिथियों के भाव की तुलना करें।`
        : `Retrieved records span ${distinctDates.length} arrival dates (${distinctDates.slice(0, 3).join(', ')}). Compare prices only across matching dates.`,
      tone: 'warning',
    });
  }

  return insights;
}
