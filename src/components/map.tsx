'use client';

import { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default icon path issue with Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
  iconUrl: require('leaflet/dist/images/marker-icon.png').default,
  shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
});

interface Center {
  name: string;
  address: string;
  coords: [number, number];
}

interface MapProps {
  centers: Center[];
}

const Map = ({ centers }: MapProps) => {
  const displayMap = useMemo(
    () => (
      <MapContainer center={[20.5937, 78.9629]} zoom={5} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {centers.map(center => (
          <Marker key={center.name} position={center.coords as L.LatLngExpression}>
            <Popup>
              <div className="font-semibold">{center.name}</div>
              <div>{center.address}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [centers]
  );

  return <>{displayMap}</>;
};

export default Map;
