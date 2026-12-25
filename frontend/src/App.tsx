import { useState } from 'react';
import { AppShell, type NavSection } from '@/components/layout/AppShell';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { DashboardPage } from '@/pages/DashboardPage';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');

  return (
    <AppShell activeSection={activeSection} onSelectSection={setActiveSection}>
      {activeSection === 'overview' ? <DashboardPage /> : <ArchitecturePage />}
    </AppShell>
  );
}

export default App;
