import { useEffect, useState } from 'react';

export function Map({ 
  center = [20.5937, 78.9629], // Default: Center of India
  zoom = 5, 
  markers = [], 
  height = '400px',
  className = ''
}) {
  const [error, setError] = useState(null);
  const [MapComponents, setMapComponents] = useState(null);

  useEffect(() => {
    // Dynamically import map components to avoid SSR issues
    const loadMap = async () => {
      try {
        const { MapContainer, TileLayer, Marker, Popup } = await import('react-leaflet');
        const L = await import('leaflet');
        
        // Import CSS
        await import('leaflet/dist/leaflet.css');
        
        // Fix for default marker icons in React-Leaflet
        if (L.default?.Icon?.Default?.prototype) {
          delete L.default.Icon.Default.prototype._getIconUrl;
          L.default.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
          });
        }
        
        setMapComponents({ MapContainer, TileLayer, Marker, Popup });
      } catch (err) {
        console.error('Failed to load map:', err);
        setError(err.message);
      }
    };

    loadMap();
  }, []);

  if (error) {
    return (
      <div className={`rounded-lg border p-6 bg-muted/50 ${className}`} style={{ height }}>
        <p className="text-sm text-muted-foreground">
          Unable to load map. Please refresh the page.
        </p>
      </div>
    );
  }

  if (!MapComponents) {
    return (
      <div className={`rounded-lg border p-6 bg-muted/50 ${className}`} style={{ height }}>
        <p className="text-sm text-muted-foreground">Loading map...</p>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup } = MapComponents;

  return (
    <div className={`rounded-lg overflow-hidden border ${className}`} style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {markers.map((marker, index) => (
          <Marker key={index} position={[marker.lat, marker.lng]}>
            {marker.popup && (
              <Popup>
                {marker.popup}
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
