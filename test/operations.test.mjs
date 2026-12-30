import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateShiftSummary, calculateTripProfit } from "../dist/index.js";
const stmt=(id,settlement,currency="PLN")=>({id,currency,settlement});
const report=overrides=>calculateShiftSummary({currency:"PLN",statements:[],...overrides});
const trip=overrides=>calculateTripProfit({grossRevenue:0,paidDistanceKm:0,...overrides});

test("shift: two statements use independent fees, subtract operating costs once",()=>{
  const r=report({statements:[
    stmt("a",{cashCollected:15000,platformCollected:35000,actualPlatformFees:15375,credits:500,partnerFees:1500,deductions:[777],openingBalance:-500,payoutsReceived:10000}),
    stmt("b",{cashCollected:10000,platformCollected:10000,commissionPolicy:{ratePercent:20},payoutsReceived:1000})
  ],operatingCosts:[5000,2000],hoursWorked:10,distanceKm:200});
  assert.equal(r.grossRevenue,70000);
  assert.equal(r.cashCollected,25000);
  assert.equal(r.platformCollected,45000);
  assert.equal(r.credits,500);
  assert.equal(r.totalDeductions,21652);
  assert.equal(r.driverRevenueAfterDeductions,48848);
  assert.equal(r.netEarnings,41848);
  assert.equal(r.receivable,12348);
  assert.equal(r.payable,0);
  assert.equal(r.netOutstanding,12348);
  assert.equal(r.netPerHour,4184.8);
  assert.equal(r.netPerKm,209.24);
  assert.equal(r.statements[0].id,"a");
});
test("shift: preserves receivables and payables even when net is zero",()=>{
  const r=report({statements:[stmt("a",{cashCollected:0,platformCollected:1000}),stmt("b",{cashCollected:5000,platformCollected:0,actualPlatformFees:1000})]});
  assert.equal(r.receivable,1000);assert.equal(r.payable,1000);assert.equal(r.netOutstanding,0);
  assert.equal(r.netEarnings,5000);
});
test("shift: old debt and actual cash transfers do not change period earnings",()=>{
  const r=report({statements:[stmt("a",{cashCollected:1000,platformCollected:2000,openingBalance:-5000,payoutsReceived:100,paymentsToPlatform:50})]});
  assert.equal(r.netEarnings,3000);assert.equal(r.netOutstanding,-3050);
});
test("shift: empty report with shared costs can be a loss",()=>{
  const r=report({operatingCosts:[500]});assert.equal(r.netEarnings,-500);assert.equal(r.grossRevenue,0);assert.equal(r.netPerHour,null);assert.equal(r.netPerKm,null);
});
test("shift: duplicate IDs rejected",()=>assert.throws(()=>report({statements:[stmt("a",{cashCollected:0,platformCollected:0}),stmt("a",{cashCollected:0,platformCollected:0})]}),/duplicate/));
test("shift: currency mismatch rejected",()=>assert.throws(()=>report({statements:[stmt("a",{cashCollected:0,platformCollected:0},"EUR")]}),/currency mismatch/));
test("shift: malformed currencies rejected",()=>{for(const currency of ["pln","PL"," PLN","PLN1",""])assert.throws(()=>report({currency}),RangeError)});
test("shift: empty and padded IDs rejected",()=>{for(const id of [""," ","  a","a "])assert.throws(()=>report({statements:[stmt(id,{cashCollected:0,platformCollected:0})]}),RangeError)});
test("shift: invalid times, distance and costs rejected",()=>{for(const n of [-1,NaN,Infinity]){assert.throws(()=>report({hoursWorked:n}),RangeError);assert.throws(()=>report({distanceKm:n}),RangeError);assert.throws(()=>report({operatingCosts:[n]}),RangeError)}});
test("shift: unsafe aggregate rejected",()=>assert.throws(()=>report({statements:[stmt("a",{cashCollected:Number.MAX_SAFE_INTEGER,platformCollected:0}),stmt("b",{cashCollected:1,platformCollected:0})]}),RangeError));
test("shift: validates each underlying statement",()=>assert.throws(()=>report({statements:[stmt("a",{cashCollected:0,platformCollected:1,actualPlatformFees:0,commissionPolicy:{ratePercent:0}})]}),RangeError));
test("shift: no mutation of frozen input",()=>{const s=Object.freeze(stmt("a",Object.freeze({cashCollected:1,platformCollected:2})));const input=Object.freeze({currency:"PLN",statements:Object.freeze([s]),operatingCosts:Object.freeze([1])});assert.equal(calculateShiftSummary(input).netEarnings,2)});
test("trip: includes pickup distance, time, commission, tips and fixed costs",()=>{
  const r=trip({grossRevenue:5000,tips:500,paidDistanceKm:8,unpaidDistanceKm:2,totalMinutes:30,costPerKm:80,commissionPolicy:{ratePercent:25},otherCosts:[200]});
  assert.equal(r.totalRevenue,5500);assert.equal(r.totalDistanceKm,10);assert.equal(r.paidDistancePercent,80);assert.equal(r.vehicleCost,800);assert.equal(r.platformFees,1250);
  assert.equal(r.totalCosts,2250);assert.equal(r.netProfit,3250);assert.equal(r.netPerHour,6500);assert.equal(r.netPerKm,325);assert.equal(r.netMarginPercent,3250/5500*100);
});
test("trip: actual fee and bonuses",()=>{const r=trip({grossRevenue:1000,bonuses:100,paidDistanceKm:2,actualPlatformFees:300,costPerKm:100});assert.equal(r.netProfit,600)});
test("trip: losses preserved, null ratios at zero revenue or distance",()=>{const r=trip({otherCosts:[100]});assert.equal(r.netProfit,-100);assert.equal(r.netPerHour,null);assert.equal(r.netPerKm,null);assert.equal(r.netMarginPercent,null);assert.equal(r.paidDistancePercent,null)});
test("trip: unpaid-only trip and fractional distance rounding",()=>{const r=trip({unpaidDistanceKm:1.25,costPerKm:10});assert.equal(r.vehicleCost,13);assert.equal(r.paidDistancePercent,0);assert.equal(r.netPerKm,-10.4)});
test("trip: commissionable base can include tips",()=>assert.equal(trip({grossRevenue:1000,tips:100,commissionableRevenue:1100,commissionPolicy:{ratePercent:10}}).platformFees,110));
test("trip: rejects commissionable amount exceeding revenue",()=>assert.throws(()=>trip({grossRevenue:100,commissionableRevenue:101}),RangeError));
test("trip: policies and actual fees are mutually exclusive",()=>assert.throws(()=>trip({actualPlatformFees:0,commissionPolicy:{ratePercent:0}}),RangeError));
test("trip: rejects invalid nonnegative inputs",()=>{for(const n of [-1,NaN,Infinity])for(const field of ["grossRevenue","tips","bonuses","paidDistanceKm","unpaidDistanceKm","totalMinutes","costPerKm","actualPlatformFees"]){assert.throws(()=>trip({[field]:n}),RangeError)}});
test("trip: monetary fractions rejected",()=>{for(const field of ["grossRevenue","tips","bonuses","costPerKm","actualPlatformFees"]){assert.throws(()=>trip({[field]:0.5}),RangeError)}});
test("trip: overflow in distance and cost rejected",()=>{assert.throws(()=>trip({paidDistanceKm:Number.MAX_VALUE,unpaidDistanceKm:Number.MAX_VALUE}),RangeError);assert.throws(()=>trip({paidDistanceKm:2,costPerKm:Number.MAX_SAFE_INTEGER}),RangeError)});
test("trip: unsafe total costs rejected",()=>assert.throws(()=>trip({otherCosts:[Number.MAX_SAFE_INTEGER],actualPlatformFees:1}),RangeError));
test("trip: extreme positive denominator underflow rejected",()=>assert.throws(()=>trip({grossRevenue:1,totalMinutes:Number.MIN_VALUE}),RangeError));
test("trip: monotonic net profit with additional unpaid distance",()=>{for(let km=0;km<100;km++){const a=trip({grossRevenue:10000,paidDistanceKm:10,unpaidDistanceKm:km,costPerKm:75});const b=trip({grossRevenue:10000,paidDistanceKm:10,unpaidDistanceKm:km+1,costPerKm:75});assert.equal(a.netProfit-b.netProfit,75)}});
