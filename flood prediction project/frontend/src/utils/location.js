/**
 * location.js — Smart location tracking utilities
 *
 * Rules:
 *  - Only send an update to the backend if:
 *    a) distance from last known position > 200 m, OR
 *    b) more than 5 minutes have elapsed since the last update
 */

const DISTANCE_THRESHOLD_M = 200   // metres
const TIME_THRESHOLD_MS    = 5 * 60 * 1000  // 5 minutes in ms

/**
 * Haversine formula — great-circle distance between two lat/lon points.
 * @param {{ lat: number, lon: number }} prev
 * @param {{ lat: number, lon: number }} current
 * @returns {number} distance in metres
 */
export function getDistance(prev, current) {
  const R = 6371000 // Earth radius in metres
  const toRad = (deg) => (deg * Math.PI) / 180

  const dLat = toRad(current.lat - prev.lat)
  const dLon = toRad(current.lon - prev.lon)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(prev.lat)) *
      Math.cos(toRad(current.lat)) *
      Math.sin(dLon / 2) ** 2

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Determines whether the new position warrants a backend update.
 * @param {{ lat: number, lon: number }|null} lastPos
 * @param {number|null} lastTimestamp  — ms since epoch of last update
 * @param {{ lat: number, lon: number }} currentPos
 * @returns {boolean}
 */
export function shouldSendUpdate(lastPos, lastTimestamp, currentPos) {
  // First-ever reading → always send
  if (!lastPos || !lastTimestamp) return true

  const elapsed  = Date.now() - lastTimestamp
  const distance = getDistance(lastPos, currentPos)

  return distance > DISTANCE_THRESHOLD_M || elapsed > TIME_THRESHOLD_MS
}

/**
 * Start watchPosition-based location tracking.
 *
 * @param {function({ lat, lon }): void} onUpdate  — called with new coords when update is needed
 * @param {function(string): void}       onError   — called with error message
 * @returns {function} stopTracking — call this to clear the watcher
 */
export function startLocationTracking(onUpdate, onError) {
  if (!navigator.geolocation) {
    onError('Geolocation is not supported by this browser.')
    return () => {}
  }

  let lastPos       = null
  let lastTimestamp = null

  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      const current = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      }

      if (shouldSendUpdate(lastPos, lastTimestamp, current)) {
        lastPos       = current
        lastTimestamp = Date.now()
        onUpdate(current)
      } else {
        // Just update lastPos silently
        lastPos = current;
      }
    },
    (err) => {
      onError(err.message || 'Location access denied.')
    },
    {
      enableHighAccuracy: true,
      timeout:            15000,
      maximumAge:         0,
    }
  )

  // Force an update every 5 minutes if standing entirely still and watchPosition doesn't fire naturally
  const intervalId = setInterval(() => {
    if (lastPos) {
      const elapsed = Date.now() - (lastTimestamp || 0);
      if (elapsed >= TIME_THRESHOLD_MS) {
        lastTimestamp = Date.now();
        onUpdate(lastPos);
      }
    }
  }, TIME_THRESHOLD_MS);

  // Return a cleanup function
  return () => {
    navigator.geolocation.clearWatch(watchId);
    clearInterval(intervalId);
  }
}
