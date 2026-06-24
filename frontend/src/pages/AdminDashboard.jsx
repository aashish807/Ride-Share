import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useApi } from '../services/api.js';

export default function AdminDashboard() {
  const api = useApi();
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [rides, setRides] = useState([]);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [summaryRes, userRes, rideRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/rides'),
      ]);
      setSummary(summaryRes.data.summary);
      setUsers(userRes.data.users);
      setRides(rideRes.data.rides);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500">Monitor platform performance in real time</p>
        </div>
        <button
          type="button"
          onClick={fetchData}
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-600"
        >
          Refresh
        </button>
      </div>
      {error && <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      {summary && (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Total users', value: summary.users },
            { label: 'Riders', value: summary.riders },
            { label: 'Customers', value: summary.customers },
            { label: 'Active rides', value: summary.activeRides },
            { label: 'Completed rides', value: summary.completedRides },
            { label: 'Total revenue', value: `₹${summary.revenue?.toFixed?.(2) || 0}` },
          ].map((card) => (
            <div key={card.label} className="card space-y-2">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Latest users</h2>
          <div className="space-y-3 text-sm">
            {users.slice(0, 8).map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                <div>
                  <p className="font-medium text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase text-slate-700">
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent rides</h2>
          <div className="space-y-3 text-sm">
            {rides.slice(0, 8).map((ride) => (
              <div key={ride.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">
                    Ride #{ride.id} · ₹{ride.fare}
                  </p>
                  <span className="text-xs uppercase text-slate-500">
                    {format(new Date(ride.created_at), 'dd MMM, hh:mm a')}
                  </span>
                </div>
                <div className="mt-2 grid gap-1 text-xs text-slate-500">
                  <p>
                    Customer: <span className="text-slate-700">{ride.customer?.name || 'N/A'}</span>
                  </p>
                  <p>
                    Rider: <span className="text-slate-700">{ride.rider?.name || 'N/A'}</span>
                  </p>
                  <p>Status: {ride.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

