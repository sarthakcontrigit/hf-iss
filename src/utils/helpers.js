/**
 * Haversine formula – calculates great-circle distance between two lat/lng points.
 * @param {number} lat1 - Latitude of point 1 (degrees)
 * @param {number} lon1 - Longitude of point 1 (degrees)
 * @param {number} lat2 - Latitude of point 2 (degrees)
 * @param {number} lon2 - Longitude of point 2 (degrees)
 * @returns {number} Distance in kilometres
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // km
}

/**
 * Calculate ISS speed between two positions.
 * @param {object} pos1 - { latitude, longitude, timestamp }
 * @param {object} pos2 - { latitude, longitude, timestamp }
 * @returns {number} Speed in km/h
 */
export function calculateSpeed(pos1, pos2) {
  if (!pos1 || !pos2) return 0;

  const distance = haversineDistance(
    parseFloat(pos1.latitude),
    parseFloat(pos1.longitude),
    parseFloat(pos2.latitude),
    parseFloat(pos2.longitude),
  );

  const timeDiffHours = Math.abs(pos2.timestamp - pos1.timestamp) / 3600;
  if (timeDiffHours === 0) return 0;

  return distance / timeDiffHours;
}

/**
 * Format a Unix timestamp to a readable time string.
 */
export function formatTime(timestamp) {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format a number to fixed decimal places with optional unit.
 */
export function formatNumber(num, decimals = 2, unit = '') {
  if (num === null || num === undefined || isNaN(num)) return '—';
  return `${Number(num).toFixed(decimals)}${unit}`;
}

/**
 * Truncate a string to a given length.
 */
export function truncate(str, maxLength = 120) {
  if (!str) return '';
  return str.length > maxLength ? str.slice(0, maxLength) + '…' : str;
}

/**
 * Determine location name from lat/lng (ocean vs. land heuristic).
 */
export function getLocationName(lat, lng) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  // Simple region heuristic
  if (latNum > 66.5) return '🧊 Arctic Region';
  if (latNum < -66.5) return '🧊 Antarctic Region';

  // Rough ocean / continent determination
  if (lngNum >= -180 && lngNum <= -30 && latNum >= -60 && latNum <= 70) {
    if (latNum > 15 && latNum < 70 && lngNum > -130 && lngNum < -60) return '🌎 North America';
    if (latNum > -60 && latNum < 15 && lngNum > -80 && lngNum < -34) return '🌎 South America';
    return '🌊 Atlantic Ocean';
  }
  if (lngNum >= 100 && lngNum <= 180 && latNum >= -50 && latNum <= 70) {
    if (latNum > -50 && latNum < -10 && lngNum > 110 && lngNum < 155) return '🦘 Australia';
    if (latNum > 20 && latNum < 70 && lngNum > 100 && lngNum < 145) return '🌏 East Asia';
    return '🌊 Pacific Ocean';
  }
  if (lngNum >= -30 && lngNum <= 60 && latNum >= -35 && latNum <= 70) {
    if (latNum > 35 && latNum < 70) return '🌍 Europe';
    if (latNum > 5 && latNum < 35) return '🌍 Middle East / North Africa';
    if (latNum > -35 && latNum < 5) return '🌍 Sub-Saharan Africa';
    return '🌊 Indian Ocean';
  }
  if (lngNum >= 60 && lngNum <= 100) return '🌏 South / Central Asia';

  return `📍 ${latNum.toFixed(1)}°, ${lngNum.toFixed(1)}°`;
}
