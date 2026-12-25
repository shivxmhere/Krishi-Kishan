import { ActivityAndRemindersSection } from '@/components/dashboard/ActivityAndRemindersSection';
import { CropOverviewSection } from '@/components/dashboard/CropOverviewSection';
import { QuickActionsSection } from '@/components/dashboard/QuickActionsSection';
import { WeatherSummaryCard } from '@/components/dashboard/WeatherSummaryCard';
import { WelcomeBanner } from '@/components/dashboard/WelcomeBanner';
import type { RouteId } from '@/types/navigation';

interface DashboardPageProps {
  onNavigate: (route: RouteId) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      <WelcomeBanner />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <WeatherSummaryCard onNavigate={onNavigate} />
        </div>
        <div className="lg:col-span-7">
          <QuickActionsSection onNavigate={onNavigate} />
        </div>
      </div>

      <CropOverviewSection onNavigate={onNavigate} />

      <ActivityAndRemindersSection />
    </div>
  );
}
