import { useState } from 'react';
import SummaryBanner from '../components/SummaryBanner';
import AllocationCard from '../components/AllocationCard';
import EvolutionCard from '../components/EvolutionCard';
import RecentTransactionsCard from '../components/RecentTransactionsCard';
import { useAsync } from '@/hooks/useAsync';
import { dashboardService } from '../services/dashboardService';

const KEY = 'investtrack-hide-values';

export default function Dashboard() {
  const summary = useAsync(dashboardService.summary);
  const allocation = useAsync(dashboardService.allocation);

  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  });
  const toggleHidden = () => setHidden((h) => {
    try { localStorage.setItem(KEY, h ? '0' : '1'); } catch { /* ignore */ }
    return !h;
  });

  return (
    <div className="space-y-4">
      <SummaryBanner state={summary} hidden={hidden} onToggleHidden={toggleHidden} />
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <AllocationCard state={allocation} hidden={hidden} />
        </div>
        <div className="order-2 min-w-0 xl:col-start-1 xl:row-start-2">
          <RecentTransactionsCard hidden={hidden} />
        </div>
        <div className="order-3 min-w-0 xl:col-start-2 xl:row-start-1">
          <EvolutionCard hidden={hidden} />
        </div>
      </div>
    </div>
  );
}
