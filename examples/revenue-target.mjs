import { calculateRevenueTarget } from "../dist/index.js";
const result = calculateRevenueTarget({
  operatingCosts: [12000, 5000],
  targetNet: 20000,
  effectiveFeeBasisPoints: 2500,
  hoursWorked: 10,
  distanceKm: 200
});
console.log("Illustrative shift plan (PLN)", {
  breakEven: result.breakEvenGross / 100,
  targetGross: result.requiredGross / 100,
  estimatedNet: result.estimatedNet / 100,
  grossPerHour: result.grossPerHour / 100
});
