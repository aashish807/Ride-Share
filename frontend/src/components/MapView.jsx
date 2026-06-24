import { GoogleMap, Marker, Polyline, useJsApiLoader } from '@react-google-maps/api';
import { useMemo } from 'react';

const containerStyle = {
  width: '100%',
  height: '450px',
  borderRadius: '24px',
};

export default function MapView({ pickup, drop, driver, routePath }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ['geometry'],
  });

  // Dehradun coordinates (30.3165° N, 78.0322° E)
  const DEHRADUN_CENTER = { lat: 30.3165, lng: 78.0322 };

  const center = useMemo(() => {
    if (driver) return driver;
    if (pickup) return pickup;
    if (drop) return drop;
    return DEHRADUN_CENTER;
  }, [pickup, drop, driver]);

  if (!isLoaded) {
    return (
      <div className="flex h-[450px] items-center justify-center rounded-3xl bg-white shadow">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
      {pickup && <Marker position={pickup} label="P" />}
      {drop && <Marker position={drop} label="D" />}
      {driver && <Marker position={driver} label="R" />}
      {routePath && (
        <Polyline
          path={routePath}
          options={{
            strokeColor: '#2563eb',
            strokeOpacity: 0.8,
            strokeWeight: 4,
          }}
        />
      )}
    </GoogleMap>
  );
}

MapView.defaultProps = {
  pickup: null,
  drop: null,
  driver: null,
  routePath: null,
};

