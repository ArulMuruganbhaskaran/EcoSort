'use client';

import { useEffect, useRef, useState } from 'react';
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
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    // Initialize map only if container is available and map is not already created
    if (mapContainerRef.current && !map) {
      const mapInstance = L.map(mapContainerRef.current, {
        center: [20.5937, 78.9629], // Centered on India
        zoom: 5,
        scrollWheelZoom: false,
      });
      setMap(mapInstance);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance);
    }
    
    // Cleanup function to run when component unmounts
    return () => {
      if (map) {
        map.remove();
        setMap(null);
      }
    };
  }, [map]); // Dependency on map ensures cleanup runs correctly

  useEffect(() => {
    if (map) {
      // Clear existing markers
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });
      
      // Add new markers
      centers.forEach(center => {
        const marker = L.marker(center.coords as L.LatLngExpression)
          .addTo(map)
          .bindPopup(
            `<div class="font-semibold">${center.name}</div><div>${center.address}</div>`
          );
      });
    }
  }, [map, centers]); // Re-run when centers or map instance changes

  return <div ref={mapContainerRef} className="w-full h-full" />;
};

export default Map;
