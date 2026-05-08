import axios from 'axios';

// In dev, Vite proxies /iss-api → http://api.open-notify.org to handle CORS
// In production (deployed to Vercel etc.), use the full URL directly
const IS_DEV = import.meta.env.DEV;
const ISS_BASE = IS_DEV ? '/iss-api' : 'https://api.open-notify.org';


/**
 * Fetch current ISS position from Open Notify API.
 * Returns: { iss_position: { latitude, longitude }, timestamp, message }
 */
export async function fetchISSPosition() {
  const response = await axios.get(`${ISS_BASE}/iss-now.json`);
  return response.data;
}

/**
 * Fetch people currently in space.
 * Returns: { people: [{ name, craft }], number, message }
 */
export async function fetchPeopleInSpace() {
  const response = await axios.get(`${ISS_BASE}/astros.json`);
  return response.data;
}
