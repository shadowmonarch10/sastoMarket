import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { formatNPR } from '../../components/formatPrice';
import Loading from '../../components/Loading';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    client.get('/admin/dashboard').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <Loading />;

  const maxSales = Math.max(1, ...stats.salesOverTime.map((d) => d.sales || 0));
  const maxStatus = Math.max(1, ...stats.ordersByStatus.map((d) => d.count));

  return (
    <div>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">The daily readout</p><h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <Stat label="Total Sales" value={formatNPR(stats.totalSales)} />
        <Stat label="Total Orders" value={stats.totalOrders} />
        <Stat label="Total Customers" value={stats.totalUsers} />
        <Stat label="Total Products" value={stats.totalProducts} />
        <Stat label="Pending Orders" value={stats.pendingOrders} />
        <Stat label="Delivered Orders" value={stats.deliveredOrders} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="surface-panel p-5">
          <h2 className="font-semibold mb-4">Sales Over Time (last 14 active days)</h2>
          <div className="flex items-end gap-1 h-40">
            {stats.salesOverTime.slice().reverse().map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center justify-end group relative">
                <div className="w-full bg-marigold rounded-t" style={{ height: `${(d.sales / maxSales) * 100}%` }} />
                <span className="text-[9px] text-charcoal/70 mt-1 rotate-45 origin-left">{d.day.slice(5)}</span>
              </div>
            ))}
            {stats.salesOverTime.length === 0 && <p className="text-sm text-charcoal/70">No sales yet.</p>}
          </div>
        </div>

        <div className="surface-panel p-5">
          <h2 className="font-semibold mb-4">Orders by Status</h2>
          <div className="space-y-2">
            {stats.ordersByStatus.map((s) => (
              <div key={s.status} className="flex items-center gap-2 text-sm">
                <span className="w-20 capitalize">{s.status}</span>
                <div className="flex-1 bg-charcoal/5 rounded h-3">
                  <div className="bg-indigo h-3 rounded" style={{ width: `${(s.count / maxStatus) * 100}%` }} />
                </div>
                <span className="w-6 text-right">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="surface-panel p-5">
          <h2 className="font-semibold mb-3">Popular Products</h2>
          <ul className="space-y-2 text-sm">
            {stats.popular.map((p) => (
              <li key={p.id} className="flex justify-between"><span>{p.name}</span><span className="text-charcoal/70">{p.sales_count} sold</span></li>
            ))}
          </ul>
        </div>
        <div className="surface-panel p-5">
          <h2 className="font-semibold mb-3">Most Viewed Products</h2>
          <ul className="space-y-2 text-sm">
            {stats.mostViewed.map((p) => (
              <li key={p.id} className="flex justify-between"><span>{p.name}</span><span className="text-charcoal/70">{p.views} views</span></li>
            ))}
            {stats.mostViewed.length === 0 && <p className="text-charcoal/70">No product views recorded yet.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="surface-panel p-4">
      <p className="text-xs text-charcoal/70">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}
