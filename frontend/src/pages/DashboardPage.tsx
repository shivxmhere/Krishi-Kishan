import { useEffect, useState } from 'react';
import { ActivityAndRemindersSection } from '@/components/dashboard/ActivityAndRemindersSection';
import { CropOverviewSection } from '@/components/dashboard/CropOverviewSection';
import { QuickActionsSection } from '@/components/dashboard/QuickActionsSection';
import { WeatherSummaryCard } from '@/components/dashboard/WeatherSummaryCard';
import { WelcomeBanner } from '@/components/dashboard/WelcomeBanner';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyFarms } from '@/services/authService';
import type { FarmRecord } from '@/types/auth';
import type { RouteId } from '@/types/navigation';

interface DashboardPageProps {
  onNavigate: (route: RouteId) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { farmer } = useAuth();
  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [farmsLoading, setFarmsLoading] = useState(false);

  useEffect(() => {
    if (!farmer) {
      setFarms([]);
      return;
    }
    let active = true;
    setFarmsLoading(true);
    fetchMyFarms()
      .then((data) => {
        if (active) setFarms(data);
      })
      .catch(() => {
        if (active) setFarms([]);
      })
      .finally(() => {
        if (active) setFarmsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [farmer]);

  return (
    <div className="space-y-6 animate-fade-up">
      <WelcomeBanner onNavigate={onNavigate} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <WeatherSummaryCard onNavigate={onNavigate} />
        </div>
        <div className="lg:col-span-7">
          <QuickActionsSection onNavigate={onNavigate} />
        </div>
      </div>

      <CropOverviewSection
        farms={farms}
        loading={farmsLoading}
        onNavigate={onNavigate}
      />

      <ActivityAndRemindersSection />
    </div>
  );
}
