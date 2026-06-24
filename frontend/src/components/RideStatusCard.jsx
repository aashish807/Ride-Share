import clsx from 'clsx';

const STATUS_LABELS = {
  booked: 'Waiting for rider confirmation',
  accepted: 'Rider is on the way',
  arrived: 'Rider has arrived',
  ongoing: 'Ride in progress',
  completed: 'Ride completed',
  cancelled: 'Ride cancelled',
};

export default function RideStatusCard({ ride, onCancel }) {
  if (!ride) return null;

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Current ride</h3>
        <p className="text-sm text-slate-500">{STATUS_LABELS[ride.status] || ride.status}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-slate-400">Pickup</p>
          <p className="font-medium text-slate-800">
            {ride.pickup_lat}, {ride.pickup_lng}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-400">Drop</p>
          <p className="font-medium text-slate-800">
            {ride.drop_lat}, {ride.drop_lng}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-400">Distance</p>
          <p className="font-medium text-slate-800">{ride.distance ? `${ride.distance} km` : '--'}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-400">Fare</p>
          <p className="font-medium text-slate-800">₹{ride.fare?.toFixed(2) || '--'}</p>
        </div>
      </div>
      {ride.rider && (
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs uppercase text-slate-400">Rider</p>
          <p className="font-medium text-slate-800">{ride.rider.name}</p>
          <p className="text-sm text-slate-500">
            {ride.rider.vehicle_model} ({ride.rider.vehicle_plate}) · {ride.rider.phone || 'NA'}
          </p>
        </div>
      )}
      {['booked', 'accepted', 'arrived'].includes(ride.status) && (
        <button
          type="button"
          onClick={onCancel}
          className={clsx('btn w-full border border-danger/30 bg-danger/10 text-danger hover:bg-danger hover:text-white')}
        >
          Cancel ride
        </button>
      )}
    </div>
  );
}

RideStatusCard.defaultProps = {
  ride: null,
  onCancel: undefined,
};

