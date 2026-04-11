import { haversineKm } from "./distance.js";

const BASE_BY_ISSUE = {
  flat_tire: 35,
  no_fuel: 25,
  engine_failure: 80,
  battery: 45,
  accident: 120,
};

const REPAIR_ESTIMATE = {
  flat_tire: 40,
  no_fuel: 15,
  engine_failure: 200,
  battery: 90,
  accident: 500,
};

const PER_KM = 2.5;

export function computePricing(issueType, userCoords, mechanicCoords) {
  const baseFee = BASE_BY_ISSUE[issueType] ?? 50;
  const estimatedRepair = REPAIR_ESTIMATE[issueType] ?? 100;
  let distanceKm = 0;
  let travelCharge = baseFee;

  if (
    userCoords?.length === 2 &&
    mechanicCoords?.length === 2 &&
    mechanicCoords[0] !== 0
  ) {
    distanceKm = haversineKm(userCoords, mechanicCoords);
    travelCharge = Math.round(baseFee + distanceKm * PER_KM);
  }

  const totalEstimated = travelCharge + estimatedRepair;

  return {
    baseFee,
    distanceKm: Math.round(distanceKm * 100) / 100,
    perKm: PER_KM,
    travelCharge,
    estimatedRepair,
    totalEstimated,
  };
}
