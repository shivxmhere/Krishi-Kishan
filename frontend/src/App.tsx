import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { CropCalculatorPage } from '@/pages/CropCalculatorPage';
import { CropDoctorPage } from '@/pages/CropDoctorPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { FarmerConnectPage } from '@/pages/FarmerConnectPage';
import { KrishiAiPage } from '@/pages/KrishiAiPage';
import { LoginPage } from '@/pages/LoginPage';
import { MarketIntelligencePage } from '@/pages/MarketIntelligencePage';
import { ProfileAndFarmsPage } from '@/pages/ProfileAndFarmsPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { WeatherPage } from '@/pages/WeatherPage';
import type { RouteId } from '@/types/navigation';

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const { farmer, isInitializing } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeRoute]);

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActiveRoute} />;
      case 'crop-doctor':
        return <CropDoctorPage onNavigate={setActiveRoute} />;
      case 'krishi-ai':
        return <KrishiAiPage onNavigate={setActiveRoute} />;
      case 'weather':
        return <WeatherPage onNavigate={setActiveRoute} />;
      case 'market':
        return <MarketIntelligencePage onNavigate={setActiveRoute} />;
      case 'crop-calculator':
        return <CropCalculatorPage onNavigate={setActiveRoute} />;
      case 'farmer-connect':
        return <FarmerConnectPage onNavigate={setActiveRoute} />;
      case 'profile':
        if (isInitializing) {
          return (
            <div className="py-12 text-center text-sm text-ink-muted">
              Loading session...
            </div>
          );
        }
        return farmer ? (
          <ProfileAndFarmsPage onNavigate={setActiveRoute} />
        ) : (
          <LoginPage onNavigate={setActiveRoute} />
        );
      case 'login':
        return <LoginPage onNavigate={setActiveRoute} />;
      case 'register':
        return <RegisterPage onNavigate={setActiveRoute} />;
      case 'architecture':
        return <ArchitecturePage />;
    }
  };

  return (
    <AppShell activeRoute={activeRoute} onNavigate={setActiveRoute}>
      {renderPage()}
    </AppShell>
  );
}

export default App;
