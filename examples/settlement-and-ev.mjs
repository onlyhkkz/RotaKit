import { calculateSettlement, calculateElectricCost } from '../dist/index.js';

// Illustrative PLN amounts in grosz. Not an actual platform's statement.
const statement = calculateSettlement({
  cashCollected: 15000,
  platformCollected: 35000,
  commissionPolicy: { ratePercent: 25, taxOnCommissionPercent: 23 },
  credits: 1000,
  partnerFees: 2100,
  deductions: [677],
  openingBalance: -500,
  payoutsReceived: 10000
});
const charging = calculateElectricCost({
  distanceKm: 200, kWhPer100Km: 18, pricePerKWh: 150,
  chargingEfficiencyPercent: 90, sessionFees: [350]
});
const pln = amount => new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(amount / 100);
console.log('Gross revenue:', pln(statement.grossRevenue));
console.log('Current-period earnings before operating costs:', pln(statement.driverRevenueAfterDeductions));
console.log('Expected payout:', pln(statement.expectedPayout));
console.log('Remaining settlement balance:', pln(statement.remainingBalance));
console.log('Grid energy:', charging.gridKWh, 'kWh');
console.log('Charging expense:', pln(charging.totalCost));
