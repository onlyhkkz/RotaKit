import { parseEarningsCsv, summarizeEarnings } from "../dist/index.js";

// Synthetic sample, not a provider export.
const csv = `id,date,platform,currency,grossRevenue,tips,bonuses,platformFees,operatingCosts
a1,2026-12-27,Uber,PLN,100.00,10,0,25,15
b1,2026-12-28,Bolt,PLN,200,0,5,50,20
a2,2027-01-01,Uber,PLN,20,0,0,5,30`;
const records = parseEarningsCsv(csv);
const report = summarizeEarnings(records, {currency:"PLN", period:"week"});
console.log(JSON.stringify(report, null, 2));
