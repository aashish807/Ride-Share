import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import useAuth from '../hooks/useAuth.js';
import { useApi } from '../services/api.js';
import useSocket from '../hooks/useSocket.js';
import MapView from '../components/MapView.jsx';
import RideHistory from '../components/RideHistory.jsx';

const STATUS_FLOW = ['accepted', 'arrived', 'ongoing', 'completed'];

export default function RiderDashboard() {
  const { user } = useAuth();
  const api = useApi();
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState(null);
  const [requests, setRequests] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  const fetchLocation = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get('/rider/history');
        setHistory(data.rides || []);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to fetch rider history', err);
      }
    };
    fetchHistory();

    const fetchRequests = async () => {
      try {
        const { data } = await api.get('/rider/rides');
        setRequests(data.rides || []);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to fetch rider requests', err);
      }
    };
    fetchRequests();
  }, [api]);

  useSocket((socket) => {
    socket.on('rideRequest', (ride) => {
      if (ride.riderId && ride.riderId !== user.id) return;
      setRequests((prev) => {
        const exists = prev.find((item) => item.id === ride.id);
        if (exists) return prev;
        return [ride, ...prev];
      });
    });

    socket.on('rideStatusUpdate', (payload) => {
      if (activeRide?.id === payload.rideId) {
        setActiveRide((prev) => ({ ...prev, status: payload.status }));
      }
    });
  });

  const toggleOnline = async () => {
    try {
      const nextState = !isOnline;
      let coords = location;
      if (nextState) {
        coords = await fetchLocation();
        setLocation(coords);
      }
      await api.post('/rider/availability', {
        is_online: nextState,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      setIsOnline(nextState);
    } catch (err) {
      setError(err.message || 'Unable to update availability');
    }
  };

  const acceptRide = async (ride) => {
    try {
      setError(null);
      await api.post(`/rider/accept/${ride.id}`);
      setActiveRide({ ...ride, status: 'accepted' });
      setRequests((prev) => prev.filter((item) => item.id !== ride.id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept ride');
    }
  };

  const updateStatus = async () => {
    if (!activeRide) return;
    try {
      const currentIndex = STATUS_FLOW.indexOf(activeRide.status);
      const nextStatus = currentIndex === -1 ? STATUS_FLOW[0] : STATUS_FLOW[Math.min(currentIndex + 1, STATUS_FLOW.length - 1)];
      const coords = await fetchLocation();
      await api.post(`/rider/status/${activeRide.id}`, {
        status: nextStatus,
        lat: coords.lat,
        lng: coords.lng,
      });
      setActiveRide((prev) => ({ ...prev, status: nextStatus }));
      const { data } = await api.get('/rider/history');
      setHistory(data.rides || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update ride status');
    }
  };

  const completeRide = activeRide?.status === 'completed';

  const nextStatusLabel = useMemo(() => {
    if (!activeRide) return null;
    const currentIndex = STATUS_FLOW.indexOf(activeRide.status);
    if (currentIndex === -1) return STATUS_FLOW[0];
    if (currentIndex === STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[currentIndex + 1];
  }, [activeRide]);

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="card space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Ride requests</h2>
              <p className="text-sm text-slate-500">Go online to start receiving nearby requests</p>
              <div className="mt-2 rounded-lg bg-blue-50 p-2 text-xs text-blue-700">
                <strong>📍 Dehradun Only:</strong> All rides are within Dehradun city limits
              </div>
            </div>
            <button
              type="button"
              onClick={toggleOnline}
              className={clsx(
                'rounded-full px-4 py-2 text-sm font-medium shadow transition',
                isOnline ? 'bg-success text-white' : 'bg-slate-200 text-slate-700',
              )}
            >
              {isOnline ? 'Online' : 'Offline'}
            </button>
          </div>
          {error && <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
          <div className="space-y-4">
            {!requests.length && (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                No ride requests yet. Stay online to get matched.
              </div>
            )}
            {requests.map((ride) => (
              <div key={ride.id} className="rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Ride #{ride.id}</p>
                    <p className="text-xs text-slate-500">Fare: ₹{ride.fare?.toFixed(2)}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary text-sm"
                    onClick={() => acceptRide(ride)}
                  >
                    Accept
                  </button>
                </div>
                <div className="grid gap-2 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-900">Pickup:</span> {ride.pickup?.lat},{' '}
                    {ride.pickup?.lng}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Drop:</span> {ride.drop?.lat}, {ride.drop?.lng}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Distance:</span> {ride.distance || '--'} km
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="card space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Active ride</h3>
              <p className="text-sm text-slate-500">
                {activeRide ? `Status: ${activeRide.status}` : 'No ride accepted yet'}
              </p>
            </div>
            {activeRide && (
              <>
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-900">Pickup:</span> {activeRide.pickup?.lat},{' '}
                    {activeRide.pickup?.lng}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Drop:</span> {activeRide.drop?.lat},{' '}
                    {activeRide.drop?.lng}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Fare:</span> ₹{activeRide.fare?.toFixed(2)}
                  </p>
                </div>
                {!completeRide && nextStatusLabel && (
                  <button
                    type="button"
                    onClick={updateStatus}
                    className="btn-primary w-full py-3 capitalize"
                  >
                    Mark as {nextStatusLabel}
                  </button>
                )}
                {completeRide && (
                  <div className="rounded-xl bg-success/10 p-3 text-center text-sm text-success">
                    Ride completed. Great job!
                  </div>
                )}
              </>
            )}
          </div>
          <MapView pickup={activeRide?.pickup} drop={activeRide?.drop} driver={location} />
        </div>
      </div>
      <RideHistory rides={history} role="rider" />
    </div>
  );
}

