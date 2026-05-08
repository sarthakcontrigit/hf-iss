import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchISSPosition, fetchPeopleInSpace } from '../services/issApi';
import { calculateSpeed, getLocationName } from '../utils/helpers';
import { formatTime } from '../utils/helpers';
import toast from 'react-hot-toast';

const MAX_POSITIONS = 15;
const MAX_SPEED_HISTORY = 30;
const POLL_INTERVAL_MS = 15000;

export function useISS() {
  const [position, setPosition] = useState(null);
  const [trajectory, setTrajectory] = useState([]); // last 15 positions
  const [speed, setSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState([]); // last 30 speed + time
  const [locationName, setLocationName] = useState('');
  const [peopleInSpace, setPeopleInSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const prevPosition = useRef(null);
  const intervalRef = useRef(null);

  const fetchPosition = useCallback(async (showToast = false) => {
    try {
      setError(null);
      const data = await fetchISSPosition();
      const { latitude, longitude } = data.iss_position;
      const timestamp = data.timestamp;

      const newPos = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        timestamp,
        timeLabel: formatTime(timestamp),
      };

      // Calculate speed using Haversine
      let currentSpeed = 0;
      if (prevPosition.current) {
        currentSpeed = calculateSpeed(prevPosition.current, newPos);
        // Clamp to realistic ISS speed range (6000–30000 km/h)
        if (currentSpeed > 30000 || currentSpeed < 0) currentSpeed = 27600;
      }
      prevPosition.current = newPos;

      setPosition(newPos);
      setSpeed(currentSpeed);
      setLocationName(getLocationName(latitude, longitude));

      setTrajectory((prev) => {
        const updated = [...prev, newPos];
        return updated.slice(-MAX_POSITIONS);
      });

      setSpeedHistory((prev) => {
        const entry = { speed: currentSpeed, time: newPos.timeLabel, timestamp };
        const updated = [...prev, entry];
        return updated.slice(-MAX_SPEED_HISTORY);
      });

      if (showToast) toast.success('ISS position refreshed!');
    } catch (err) {
      setError(err.message || 'Failed to fetch ISS data');
      if (showToast) toast.error('Failed to refresh ISS data');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPeople = useCallback(async () => {
    try {
      const data = await fetchPeopleInSpace();
      setPeopleInSpace(data);
    } catch {
      // Non-critical — silently ignore
    }
  }, []);

  const manualRefresh = useCallback(() => {
    fetchPosition(true);
  }, [fetchPosition]);

  useEffect(() => {
    fetchPosition();
    fetchPeople();

    intervalRef.current = setInterval(() => {
      fetchPosition();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalRef.current);
  }, [fetchPosition, fetchPeople]);

  return {
    position,
    trajectory,
    speed,
    speedHistory,
    locationName,
    peopleInSpace,
    loading,
    error,
    manualRefresh,
  };
}
