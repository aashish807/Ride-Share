import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import useAuth from '../hooks/useAuth.js';
import { useApi } from '../services/api.js';
import useSocket from '../hooks/useSocket.js';
import MapView from '../components/MapView.jsx';
import RideHistory from '../components/RideHistory.jsx';
import RideStatusCard from '../components/RideStatusCard.jsx';
import useRideStore from '../store/useRideStore.js';
import { validateDehradunRide } from '../utils/cityValidator.js';
// ...existing code...

function decodePolyline(str) {
  if (!str) return null;
  let index = 0;
  const len = str.length;
  let lat = 0;
  let lng = 0;
  const coordinates = [];

  while (index < len) {
    let b;
    let shift = 0;
    let result = 0;

    do {
      b = str.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = str.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    coordinates.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }

  return coordinates;
}



//import { useEffect, useState } from "react";

export default function CustomerDashboard() {
  const [ride, setRide] = useState(null);

  useEffect(() => {
    fetch("/api/ride/current", { credentials: "include" })
      .then(res => res.json())
      .then(data => setRide(data.ride));
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Customer Dashboard</h1>

      {ride ? (
        <div className="bg-white shadow p-4 rounded">
          <p><strong>Pickup:</strong> {ride.pickup}</p>
          <p><strong>Drop:</strong> {ride.drop}</p>
          <p><strong>Amount:</strong> ₹{ride.amount}</p>

          <p className="text-lg mt-4">
            <strong>Your OTP:</strong>
            <span className="text-green-600 font-bold ml-2">{ride.otp}</span>
          </p>

          {!ride.otpVerified && (
            <p className="text-yellow-600 mt-2">
              ⚠ OTP pending — rider must verify.
            </p>
          )}
        </div>
      ) : (
        <p>No active ride.</p>
      )}
    </div>
  );
}



// ...existing code...

