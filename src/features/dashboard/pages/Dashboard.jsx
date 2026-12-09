import { useState } from 'react';
import SummaryBanner from '../components/SummaryBanner';
import AllocationCard from '../components/AllocationCard';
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
      <div className="max-w-3xl">
        <AllocationCard state={allocation} hidden={hidden} />
      </div>
    </div>
  );
}
