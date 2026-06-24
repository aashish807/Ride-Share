import { format } from 'date-fns';
import clsx from 'clsx';

const STATUS_BADGE = {
  booked: 'bg-blue-100 text-blue-700',
  accepted: 'bg-amber-100 text-amber-700',
  arrived: 'bg-purple-100 text-purple-700',
  ongoing: 'bg-indigo-100 text-indigo-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

export default function RideHistory({ rides, role }) {
  if (!rides?.length) {
    return (
      <div className="card text-center text-sm text-slate-500">
        No rides yet. Book a ride to see your history here.
      </div>
    );
  }

  return (
    <div className="card space-y-4">
      <h3 className="text-lg font-semibold text-slate-900">Ride history</h3>
      <div className="space-y-4">
        {rides.map((ride) => (
          <div key={ride.id} className="rounded-xl border border-slate-100 p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-700">
                  {format(new Date(ride.created_at), 'dd MMM yyyy, hh:mm a')}
                </p>
              </div>
              <span className={clsx('rounded-full px-3 py-1 text-xs font-semibold uppercase', STATUS_BADGE[ride.status])}>
                {ride.status}
              </span>
            </div>
            <div className="grid gap-2 text-sm text-slate-600 md:grid-cols-2">
              <p>
                <span className="font-semibold text-slate-900">Pickup:</span> {ride.pickup_lat}, {ride.pickup_lng}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Drop:</span> {ride.drop_lat}, {ride.drop_lng}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Distance:</span> {ride.distance || '--'} km
              </p>
              <p>
                <span className="font-semibold text-slate-900">Fare:</span> ₹{ride.fare?.toFixed(2) || '--'}
              </p>
            </div>
            <div className="mt-3 text-sm text-slate-500">
              {role === 'customer' && ride.rider && (
                <p>
                  Rider: {ride.rider.name} · {ride.rider.vehicle_model} ({ride.rider.vehicle_plate})
                </p>
              )}
              {role === 'rider' && ride.customer && <p>Customer: {ride.customer.name}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

RideHistory.defaultProps = {
  rides: [],
  role: 'customer',
};

