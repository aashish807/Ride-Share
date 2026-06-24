const DEFAULT_BASE_FARE = Number(process.env.BASE_FARE || 30);
const DEFAULT_RATE_PER_KM = Number(process.env.RATE_PER_KM || 10);
const DEFAULT_RATE_PER_MIN = Number(process.env.RATE_PER_MIN || 2);

function calculateFare(distanceKm, durationMinutes) {
  const base = DEFAULT_BASE_FARE;
  const distanceCost = distanceKm * DEFAULT_RATE_PER_KM;
  const timeCost = durationMinutes * DEFAULT_RATE_PER_MIN;
  return Number((base + distanceCost + timeCost).toFixed(2));
}

module.exports = {
  calculateFare,
};

