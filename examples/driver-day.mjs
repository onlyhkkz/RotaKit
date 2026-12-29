import { calculateTaxiFare, calculateCourierPay, calculateFuelMix, calculateEarnings } from '../dist/index.js';

// Illustrative PLN amounts in grosz, not actual regulated or platform tariffs.
const fare = calculateTaxiFare({ distanceKm: 5.4, waitingMinutes: 3 }, {
  baseFare: 800, ratePerKm: 300, waitingRatePerMinute: 70, freeWaitingMinutes: 1
});
const delivery = calculateCourierPay({ distanceKm: 4, tip: 300 }, { basePay: 500, ratePerKm: 200 });
const fuel = calculateFuelMix([
  { distanceKm: 200, litersPer100Km: 7.5, pricePerLiter: 400 }
]);
const day = calculateEarnings({
  grossRevenue: 40000, tips: 2000, bonuses: 500,
  commissionPolicy: { ratePercent: 25, taxOnCommissionPercent: 23 },
  fuelCost: fuel.totalCost, rentalCost: 5000, partnerFees: 1000,
  hoursWorked: 10, distanceKm: 200
});
const pln = amount => new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(amount / 100);
console.log('Taxi fare:', pln(fare.total));
console.log('Courier pay:', pln(delivery.total));
console.log('Fuel cost:', pln(fuel.totalCost));
console.log('Net earnings:', pln(day.netEarnings));
