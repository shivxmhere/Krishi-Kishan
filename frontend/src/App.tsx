import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { CropDoctorPage } from '@/pages/CropDoctorPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import type { RouteId } from '@/types/navigation';

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActiveRoute} />;
      case 'crop-doctor':
        return <CropDoctorPage onNavigate={setActiveRoute} />;
      case 'architecture':
        return <ArchitecturePage />;
      case 'krishi-ai':
      case 'weather':
      case 'market':
      case 'farmer-connect':
        return (
          <ModulePlaceholderPage
            moduleId={activeRoute}
            onNavigate={setActiveRoute}
          />
        );
    }
  };

  return (
    <AppShell activeRoute={activeRoute} onNavigate={setActiveRoute}>
      {renderPage()}
    </AppShell>
  );
}

export default App;
