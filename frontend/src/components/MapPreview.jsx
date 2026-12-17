
import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { MapPin, ExternalLink } from 'lucide-react';

const DEFAULT_CENTER = [-0.7172, 37.1526];

function MapUpdater({ pickup, delivery }) {
  const map = useMap();

  useEffect(() => {
    if (pickup && delivery) {
      const bounds = L.latLngBounds([pickup, delivery]);
      map.fitBounds(bounds, { padding: [40, 40] });
    } else if (pickup) {
      map.setView(pickup, 14);
    } else if (delivery) {
      map.setView(delivery, 14);
    }
  }, [pickup, delivery, map]);

  return null;
}

async function findCoordinates(address) {
  if (!address) return null;

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`
  );

  if (!response.ok) {
    throw new Error('Could not locate this address.');
  }

  const results = await response.json();

  if (!results.length) return null;

  return [
    Number(results[0].lat),
    Number(results[0].lon)
  ];
}

export default function MapPreview({
  pickupAddress,
  deliveryAddress
}) {
  const [locations, setLocations] = useState({
    pickup: null,
    delivery: null
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadLocations() {
      setLoading(true);
      setError('');

      try {
        const pickup = await findCoordinates(pickupAddress);

        // Avoid sending geocoding requests too quickly.
        await new Promise(resolve => setTimeout(resolve, 1100));

        const delivery = await findCoordinates(deliveryAddress);

        if (!cancelled) {
          setLocations({ pickup, delivery });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLocations();

    return () => {
      cancelled = true;
    };
  }, [pickupAddress, deliveryAddress]);

  if (loading) {
    return <p>Loading map preview...</p>;
  }

  if (error) {
    return <p>Map unavailable: {error}</p>;
  }

  if (!locations.pickup && !locations.delivery) {
    return <p>We couldn't locate these addresses on the map.</p>;
  }

  const center =
    locations.pickup ||
    locations.delivery ||
    DEFAULT_CENTER;


  const googleMapsUrl =
    pickupAddress && deliveryAddress
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
          pickupAddress
        )}&destination=${encodeURIComponent(
          deliveryAddress
        )}&travelmode=driving`
      : pickupAddress
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            pickupAddress
          )}`
        : deliveryAddress
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              deliveryAddress
            )}`
          : '';


  return (
    <div className="foodlink-map-preview">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        style={{
          height: '300px',
          width: '100%',
          borderRadius: '12px'
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater
          pickup={locations.pickup}
          delivery={locations.delivery}
        />

        {locations.pickup && (
          <Marker position={locations.pickup}>
            <Popup>Food pickup location</Popup>
          </Marker>
        )}

        {locations.delivery && (
          <Marker position={locations.delivery}>
            <Popup>Recipient delivery location</Popup>
          </Marker>
        )}

        {locations.pickup && locations.delivery && (
          <Polyline
            positions={[
              locations.pickup,
              locations.delivery
            ]}
            pathOptions={{
              color: '#174d36',
              weight: 4,
              dashArray: '8 8'
            }}
          />
        )}
      </MapContainer>

      {googleMapsUrl && (
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="map-google-directions-link"
        >
          <MapPin size={17} />
          Open directions in Google Maps
          <ExternalLink size={15} />
        </a>
      )}
    </div>

  );
}
