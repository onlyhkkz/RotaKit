import { calculateShiftSummary, calculateTripProfit } from "../dist/index.js";

// Illustrative PLN grosz, not official platform rates.
const shift = calculateShiftSummary({
  currency: "PLN",
  statements: [
    { id: "statement-a", currency: "PLN", settlement: {
      cashCollected: 15000, platformCollected: 35000, actualPlatformFees: 15375,
      credits: 500, partnerFees: 1500, deductions: [777], openingBalance: -500, payoutsReceived: 10000
    } },
    { id: "statement-b", currency: "PLN", settlement: {
      cashCollected: 10000, platformCollected: 10000,
      commissionPolicy: { ratePercent: 20 }, payoutsReceived: 1000
    } }
  ],
  operatingCosts: [5000, 2000], hoursWorked: 10, distanceKm: 200
});
console.log("Shift net earnings:", shift.netEarnings); // 41848 (PLN 418.48)
console.log("Remaining receivables:", shift.receivable); // 12348
console.log("Remaining payables:", shift.payable); // 0
const trip = calculateTripProfit({
  grossRevenue: 5000, tips: 500, paidDistanceKm: 8, unpaidDistanceKm: 2,
  totalMinutes: 30, costPerKm: 80, commissionPolicy: { ratePercent: 25 }, otherCosts: [200]
});
console.log("Trip net profit:", trip.netProfit); // 3250 (PLN 32.50)
console.log("Net per working hour:", trip.netPerHour); // 6500 (PLN 65.00)
