import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTaxiFare, calculateCourierPay, calculateFuelCost, calculateFuelMix, calculateCommission, calculateEarnings } from '../dist/index.js';

const taxi = { baseFare: 800, ratePerKm: 300, waitingRatePerMinute: 70 };
const courier = { basePay: 500, ratePerKm: 200 };
test('taxi: distance and waiting breakdown', () => {
  const fare = calculateTaxiFare({distanceKm: 5.4, waitingMinutes: 3}, {...taxi, freeWaitingMinutes: 1});
  assert.equal(fare.distanceFare, 1620);
  assert.equal(fare.waitingFare, 140);
  assert.equal(fare.total, 2560);
});
test('taxi: included distance and free waiting', () => {
  const fare = calculateTaxiFare({distanceKm: 0.5, waitingMinutes: 0.5}, {...taxi, includedDistanceKm: 1, freeWaitingMinutes: 1});
  assert.equal(fare.distanceFare, 0);
  assert.equal(fare.waitingFare, 0);
  assert.equal(fare.total, 800);
});
test('taxi: multiplier then minimum then extras', () => {
  const fare = calculateTaxiFare({distanceKm: 1, extras: [200, 300]}, {...taxi, multiplier: 1.5, minimumFare: 2000});
  assert.equal(fare.adjustedFare, 1650);
  assert.equal(fare.minimumAdjustment, 350);
  assert.equal(fare.total, 2500);
});
test('taxi: rounds component amounts', () => {
  assert.equal(calculateTaxiFare({distanceKm: .005}, taxi).distanceFare, 2);
});
test('taxi: zero trip', () => assert.equal(calculateTaxiFare({distanceKm: 0}, taxi).total, 800));
test('courier: multi-stop pay, bonus, tip and time', () => {
  const result = calculateCourierPay({distanceKm: 4, durationMinutes: 20, additionalStops: 2, bonus: 200, tip: 300}, {...courier, ratePerMinute: 10, perAdditionalStop: 150});
  assert.equal(result.total, 2300);
  assert.equal(result.stopPay, 300);
});
test('courier: minimum before bonuses', () => assert.equal(calculateCourierPay({distanceKm: 0, bonus: 100}, {...courier, minimumPay: 1000}).total, 1100));
test('fuel: LPG cost', () => assert.deepEqual(calculateFuelCost({distanceKm: 200, litersPer100Km: 7.5, pricePerLiter: 400}), {liters: 15, cost: 6000}));
test('fuel: separate petrol and LPG usage', () => assert.equal(calculateFuelMix([{distanceKm: 100, litersPer100Km: 8, pricePerLiter: 400}, {distanceKm: 10, litersPer100Km: 5, pricePerLiter: 600}]).totalCost, 3500));
test('fuel: empty mix', () => assert.deepEqual(calculateFuelMix([]), {fuels: [], totalCost: 0}));
test('commission: tax applies to commission only', () => assert.deepEqual(calculateCommission(10000, {ratePercent: 25, taxOnCommissionPercent: 23, fixedFee: 100}), {commission: 2500, taxOnCommission: 575, fixedFee: 100, totalFee: 3175, payoutAfterFees: 6825}));
test('commission: fee can exceed revenue', () => assert.equal(calculateCommission(0, {ratePercent: 0, fixedFee: 100}).payoutAfterFees, -100));
test('earnings: full breakdown', () => assert.deepEqual(calculateEarnings({grossRevenue: 40000, tips: 2000, bonuses: 500, commissionPolicy: {ratePercent: 25, taxOnCommissionPercent: 23}, fuelCost: 6000, rentalCost: 5000, partnerFees: 1000, otherExpenses: [200], hoursWorked: 10, distanceKm: 200}), {totalRevenue: 42500, platformFees: 12300, totalExpenses: 24500, netEarnings: 18000, netPerHour: 1800, netPerKm: 90}));
test('earnings: override commission basis', () => assert.equal(calculateEarnings({grossRevenue: 1000, tips: 100, commissionableRevenue: 1100, commissionPolicy: {ratePercent: 10}}).platformFees, 110));
test('earnings: loss and undefined productivity', () => assert.deepEqual(calculateEarnings({grossRevenue: 0, rentalCost: 1000, hoursWorked: 0}), {totalRevenue: 0, platformFees: 0, totalExpenses: 1000, netEarnings: -1000, netPerHour: null, netPerKm: null}));
test('earnings: invalid commission base', () => assert.throws(() => calculateEarnings({grossRevenue: 100, commissionableRevenue: 101}), RangeError));
test('earnings: no optional expenses', () => assert.equal(calculateEarnings({grossRevenue: 1234}).netEarnings, 1234));
test('validation: negative, NaN and infinite input', () => {
  for (const bad of [-1, NaN, Infinity]) {
    assert.throws(() => calculateTaxiFare({distanceKm: bad}, taxi), RangeError);
    assert.throws(() => calculateFuelCost({distanceKm: 1, litersPer100Km: bad, pricePerLiter: 300}), RangeError);
  }
});
test('validation: fractional money and stops', () => {
  assert.throws(() => calculateTaxiFare({distanceKm: 1}, {...taxi, baseFare: 2.5}), RangeError);
  assert.throws(() => calculateCourierPay({distanceKm: 1, additionalStops: .5}, courier), RangeError);
});
test('validation: percentages outside 0–100', () => {
  for (const ratePercent of [-1, 101, NaN]) assert.throws(() => calculateCommission(100, {ratePercent}), RangeError);
});
test('validation: safe integer overflow', () => assert.throws(() => calculateEarnings({grossRevenue: Number.MAX_SAFE_INTEGER, tips: 1}), RangeError));
test('validation: negative additional expense', () => assert.throws(() => calculateEarnings({grossRevenue: 500, otherExpenses: [-50]}), RangeError));
test('validation: rate overflow', () => assert.throws(() => calculateEarnings({grossRevenue: 100, hoursWorked: Number.MIN_VALUE}), RangeError));
test('calculations do not mutate inputs', () => {
  const tariff = Object.freeze({...taxi});
  const trip = Object.freeze({distanceKm: 2, extras: Object.freeze([100])});
  assert.equal(calculateTaxiFare(trip, tariff).total, 1500);
});
