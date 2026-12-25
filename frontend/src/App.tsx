import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { CropDoctorPage } from '@/pages/CropDoctorPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { FarmerConnectPage } from '@/pages/FarmerConnectPage';
import { KrishiAiPage } from '@/pages/KrishiAiPage';
import { MarketIntelligencePage } from '@/pages/MarketIntelligencePage';
import { WeatherPage } from '@/pages/WeatherPage';
import type { RouteId } from '@/types/navigation';

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');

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
      case 'farmer-connect':
        return <FarmerConnectPage onNavigate={setActiveRoute} />;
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
