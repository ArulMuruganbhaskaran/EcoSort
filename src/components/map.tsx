
'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create a custom icon instance, bypassing the default.
const customIcon = L.divIcon({
  html: `<div style="font-size: 1.5rem; color: hsl(var(--primary));">♻️</div>`,
  className: 'bg-transparent border-0',
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24],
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
    if (map) {
      // Clear existing markers to prevent duplicates on re-render
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });
      
      if (centers.length > 0) {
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
        
        // If there is only one marker, center the view on it with a reasonable zoom level.
        if (markers.length === 1) {
            map.setView(centers[0].coords, 13);
        } 
        // If there are multiple markers, fit the map view to their bounds.
        else if (markers.length > 1) {
            const group = new L.FeatureGroup(markers);
            map.fitBounds(group.getBounds(), { padding: [50, 50] });
        }
      } else {
        // If no centers, reset to default view of India
        map.setView([20.5937, 78.9629], 5);
      }
    }
  }, [map, centers]); // Re-run when centers or map instance changes

  // This div is the container for the map.
  return <div ref={mapContainerRef} className="w-full h-full" />;
};

export default Map;
