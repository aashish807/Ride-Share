// Dehradun city boundaries (approximate)
const DEHRADUN_BOUNDS = {
  north: 30.45, // Northern boundary
  south: 30.18, // Southern boundary
  east: 78.15, // Eastern boundary
  west: 77.85, // Western boundary
};

const DEHRADUN_CENTER = {
  lat: 30.3165,
  lng: 78.0322,
};

/**
 * Check if coordinates are within Dehradun city limits
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {boolean} - True if within Dehradun bounds
 */
function isWithinDehradun(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return false;
  }

  return (
    lat >= DEHRADUN_BOUNDS.south &&
    lat <= DEHRADUN_BOUNDS.north &&
    lng >= DEHRADUN_BOUNDS.west &&
    lng <= DEHRADUN_BOUNDS.east
  );
}

/**
 * Validate that both pickup and drop locations are within Dehradun
 * @param {number} pickupLat - Pickup latitude
 * @param {number} pickupLng - Pickup longitude
 * @param {number} dropLat - Drop latitude
 * @param {number} dropLng - Drop longitude
 * @returns {{valid: boolean, message?: string}} - Validation result
 */
function validateDehradunRide(pickupLat, pickupLng, dropLat, dropLng) {
  const pickupValid = isWithinDehradun(pickupLat, pickupLng);
  const dropValid = isWithinDehradun(dropLat, dropLng);

  if (!pickupValid && !dropValid) {
    return {
      valid: false,
      message: 'Both pickup and drop locations must be within Dehradun city limits',
    };
  }

  if (!pickupValid) {
    return {
      valid: false,
      message: 'Pickup location must be within Dehradun city limits',
    };
  }

  if (!dropValid) {
    return {
      valid: false,
      message: 'Drop location must be within Dehradun city limits',
    };
  }

  return { valid: true };
}

module.exports = {
  isWithinDehradun,
  validateDehradunRide,
  DEHRADUN_BOUNDS,
  DEHRADUN_CENTER,
};

