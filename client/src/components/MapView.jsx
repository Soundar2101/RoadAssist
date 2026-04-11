import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { Navigation } from "lucide-react";

const libs = ["places"];

function MapLoaded({ center, markers, height }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "roadassist-map",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: libs,
  });

  if (loadError || !isLoaded) {
    return (
      <div
        className="animate-pulse rounded-2xl bg-slate-800/80"
        style={{ minHeight: height }}
      />
    );
  }

  const mapCenter = center || { lat: 20, lng: 0 };

  return (
    <div className="overflow-hidden rounded-2xl">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height }}
        center={mapCenter}
        zoom={14}
        options={{
          disableDefaultUI: true,
          zoomControl: true,
          styles: [
            { elementType: "geometry", stylers: [{ color: "#1e293b" }] },
            {
              elementType: "labels.text.fill",
              stylers: [{ color: "#94a3b8" }],
            },
          ],
        }}
      >
        <Marker position={mapCenter} />
        {markers.map((m, i) => (
          <Marker key={i} position={m.position} label={m.label} />
        ))}
      </GoogleMap>
    </div>
  );
}

export default function MapView({
  center,
  markers = [],
  height = "320px",
  className = "",
}) {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!key) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-slate-900/50 p-8 text-center ${className}`}
        style={{ minHeight: height }}
      >
        <Navigation className="mb-3 h-10 w-10 text-brand-400" />
        <p className="text-sm text-slate-300">
          Add <code className="text-brand-300">VITE_GOOGLE_MAPS_API_KEY</code>{" "}
          to enable the live map.
        </p>
        {center && (
          <p className="mt-2 font-mono text-xs text-slate-500">
            {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <MapLoaded center={center} markers={markers} height={height} />
    </div>
  );
}
