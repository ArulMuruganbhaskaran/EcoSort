
'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create a custom icon instance, bypassing the default.
const customIcon = L.icon({
  iconUrl: require('leaflet/dist/images/marker-icon.png').default.src,
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default.src,
  shadowUrl: require('leaflet/dist/images/marker-shadow.png').default.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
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

  // Initialize map effect - runs only once on mount
  useEffect(() => {
    // Prevent initialization if the container ref is not set
    // or if the map is already initialized (during fast refresh).
    if (mapContainerRef.current && !mapContainerRef.current._leaflet_id) {
      const mapInstance = L.map(mapContainerRef.current, {
        center: [20.5937, 78.9629], // Centered on India
        zoom: 5,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance);

      setMap(mapInstance);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures this runs only once.

  // Effect to handle markers and view changes
  useEffect(() => {
    if (map && centers.length > 0) {
      // Clear existing markers to prevent duplicates on re-render
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });
      
      const markers: L.Marker[] = [];
      // Add new markers
      centers.forEach(center => {
        const marker = L.marker(center.coords as L.LatLngExpression, { icon: customIcon }) // Use the custom icon
          .bindPopup(
            `<div class="font-semibold">${center.name}</div><div>${center.address}</div>`
          );
        markers.push(marker);
        marker.addTo(map);
      });
      
      // If there are markers, fit the map view to their bounds.
      if (markers.length > 0) {
        const group = new L.FeatureGroup(markers);
        map.fitBounds(group.getBounds(), { padding: [50, 50] });
      }

    }
  }, [map, centers]); // Re-run when centers or map instance changes

  // This div is the container for the map.
  return <div ref={mapContainerRef} className="w-full h-full" />;
};

export default Map;
