import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSettlement, calculateElectricCost } from '../dist/index.js';

test('settlement: card and cash are not double counted in platform payout', () => {
  const r = calculateSettlement({cashCollected:15000, platformCollected:35000,
    commissionPolicy:{ratePercent:25,taxOnCommissionPercent:23},
    credits:1000, partnerFees:2100, deductions:[677], openingBalance:-500,
    payoutsReceived:10000});
  assert.equal(r.grossRevenue, 50000);
  assert.equal(r.platformFees,15375);
  assert.equal(r.commissionBreakdown.taxOnCommission,2875);
  assert.equal(r.totalDeductions,18152);
  assert.equal(r.driverRevenueAfterDeductions,32848);
  assert.equal(r.expectedPayout,17348);
  assert.equal(r.remainingBalance,7348);
});
test('settlement: cash-only work may owe the platform', () => {
  const r = calculateSettlement({cashCollected:10000,platformCollected:0,
    commissionPolicy:{ratePercent:25}});
  assert.equal(r.expectedPayout,-2500);
  assert.equal(r.driverRevenueAfterDeductions,7500);
  assert.equal(r.remainingBalance,-2500);
});
test('settlement: actual statement fees are not estimated again', () => {
  const r = calculateSettlement({cashCollected:1000,platformCollected:3000,
    actualPlatformFees:1230,deductions:[100],payoutsReceived:1670});
  assert.equal(r.platformFees,1230);
  assert.equal(r.commissionBreakdown,null);
  assert.equal(r.remainingBalance,0);
});
test('settlement: opening credit and actual payout are not current earnings', () => {
  const r=calculateSettlement({cashCollected:1000,platformCollected:3000,
    openingBalance:500,payoutsReceived:1000});
  assert.equal(r.driverRevenueAfterDeductions,4000);
  assert.equal(r.expectedPayout,3500);
  assert.equal(r.remainingBalance,2500);
});
test('settlement: driver payment offsets a debt', () => {
  assert.equal(calculateSettlement({cashCollected:2000,platformCollected:0,
    actualPlatformFees:500,paymentsToPlatform:500}).remainingBalance,0);
});
test('settlement: overpayment flips remaining balance', () => {
  assert.equal(calculateSettlement({cashCollected:0,platformCollected:1000,
    payoutsReceived:1100}).remainingBalance,-100);
});
test('settlement: commissionable revenue may exclude parts of gross', () => {
  assert.equal(calculateSettlement({cashCollected:500,platformCollected:1000,
    commissionableRevenue:1000,commissionPolicy:{ratePercent:10}}).platformFees,100);
});
test('settlement: empty statement', () => {
  const r=calculateSettlement({cashCollected:0,platformCollected:0});
  assert.equal(r.grossRevenue,0);
  assert.equal(r.remainingBalance,0);
});
test('settlement: zero actual fee still conflicts with commission policy', () => {
  assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:0,
    actualPlatformFees:0,commissionPolicy:{ratePercent:10}}),RangeError);
});
test('settlement: gross limits commissionable basis', () => {
  assert.throws(()=>calculateSettlement({cashCollected:100,platformCollected:100,
    commissionableRevenue:201}),RangeError);
});
test('settlement: invalid amounts and signed balance', () => {
  for(const field of ['cashCollected','platformCollected','credits','partnerFees','actualPlatformFees','payoutsReceived','paymentsToPlatform']) {
    for(const value of [-1,.5,NaN,Infinity]) assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:0,[field]:value}),RangeError);
  }
  for(const openingBalance of [.5,Infinity,NaN]) assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:0,openingBalance}),RangeError);
  assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:0,deductions:[-1]}),RangeError);
});
test('settlement: overflow is rejected', () => {
  assert.throws(()=>calculateSettlement({cashCollected:Number.MAX_SAFE_INTEGER,platformCollected:1}),RangeError);
  assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:Number.MAX_SAFE_INTEGER,openingBalance:1}),RangeError);
  assert.throws(()=>calculateSettlement({cashCollected:0,platformCollected:0,openingBalance:-Number.MAX_SAFE_INTEGER,payoutsReceived:1}),RangeError);
});
test('settlement: input is not mutated', () => {
  const input=Object.freeze({cashCollected:500,platformCollected:300,deductions:Object.freeze([100])});
  assert.equal(calculateSettlement(input).expectedPayout,200);
});
test('electric: distance consumption and electricity price', () => {
  assert.deepEqual(calculateElectricCost({distanceKm:200,kWhPer100Km:18,pricePerKWh:150}),
    {batteryKWh:36,gridKWh:36,lostKWh:0,energyCost:5400,sessionFees:0,totalCost:5400});
});
test('electric: efficiency and fixed fees', () => {
  const r=calculateElectricCost({distanceKm:200,kWhPer100Km:18,pricePerKWh:150,
    chargingEfficiencyPercent:90,sessionFees:[250,100]});
  assert.equal(r.gridKWh,40);
  assert.equal(r.lostKWh,4);
  assert.equal(r.totalCost,6350);
});
test('electric: no driving but a fixed fee is still payable', () => {
  assert.equal(calculateElectricCost({distanceKm:0,kWhPer100Km:18,pricePerKWh:150,sessionFees:[200]}).totalCost,200);
});
test('electric: free charging', () => {
  assert.equal(calculateElectricCost({distanceKm:100,kWhPer100Km:18,pricePerKWh:0}).totalCost,0);
});
test('electric: rounding to minor unit', () => {
  assert.equal(calculateElectricCost({distanceKm:1,kWhPer100Km:15,pricePerKWh:111}).energyCost,17);
});
test('electric: invalid efficiencies', () => {
  for(const chargingEfficiencyPercent of [0,-5,101,NaN,Infinity]) assert.throws(()=>calculateElectricCost({distanceKm:100,kWhPer100Km:18,pricePerKWh:150,chargingEfficiencyPercent}),RangeError);
});
test('electric: invalid money and energy quantities', () => {
  for(const field of ['distanceKm','kWhPer100Km','pricePerKWh']) {
    for(const value of [-1,NaN,Infinity]) assert.throws(()=>calculateElectricCost({distanceKm:100,kWhPer100Km:18,pricePerKWh:150,[field]:value}),RangeError);
  }
  assert.throws(()=>calculateElectricCost({distanceKm:100,kWhPer100Km:18,pricePerKWh:1.5}),RangeError);
  assert.throws(()=>calculateElectricCost({distanceKm:100,kWhPer100Km:18,pricePerKWh:150,sessionFees:[-1]}),RangeError);
});
test('electric: costs beyond safe range are rejected', () => {
  assert.throws(()=>calculateElectricCost({distanceKm:100,kWhPer100Km:100,pricePerKWh:Number.MAX_SAFE_INTEGER}),RangeError);
});
