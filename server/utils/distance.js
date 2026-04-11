/** Haversine distance in km between two [lng, lat] pairs */
export function haversineKm(coordA, coordB) {
  const [lng1, lat1] = coordA;
  const [lng2, lat2] = coordB;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Rough ETA in minutes from distance km (avg urban speed ~30 km/h) */
export function etaMinutesFromKm(distanceKm, avgKmh = 30) {
  if (!distanceKm || distanceKm <= 0) return 5;
  return Math.max(5, Math.round((distanceKm / avgKmh) * 60));
}
