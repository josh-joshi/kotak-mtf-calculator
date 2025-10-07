import React, { useState, useMemo } from "react";

const KOTAK_PLANS = [
  { id: "trade_free_pro", name: "Trade Free Pro", dailyRatePct: 0.027, annualPct: 9.69 },
  { id: "trade_free", name: "Trade Free", dailyRatePct: 0.041, annualPct: 14.99 },
  { id: "trade_free_max", name: "Trade Free Max", dailyRatePct: 0.028, annualPct: 10.22 },
];

function formatINR(n) {
  if (isNaN(n) || !isFinite(n)) return "-";
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

export default function App() {
  const [userInvestment, setUserInvestment] = useState(10000);
  const [margin, setMargin] = useState(5);
  const [days, setDays] = useState(30);
  const [plan, setPlan] = useState(KOTAK_PLANS[0].id);
  const [compounding, setCompounding] = useState(false);
  const [profitPct, setProfitPct] = useState(4);
  const [darkMode, setDarkMode] = useState(false);
  const [totalValue, setTotalValue] = useState(0);
  const [userPay, setUserPay] = useState(0);

  const selectedPlan = useMemo(() => KOTAK_PLANS.find((p) => p.id === plan) || KOTAK_PLANS[0], [plan]);
  const totalPosition = userInvestment * Math.max(1, margin);
  const kotakFunds = Math.max(0, totalPosition - userInvestment);
  const dailyDecimal = selectedPlan.dailyRatePct / 100.0;
  const simpleInterest = kotakFunds * dailyDecimal * days;
  const compoundedInterest = compounding
    ? kotakFunds * (Math.pow(1 + dailyDecimal, days) - 1)
    : simpleInterest;
  const interest = compounding ? compoundedInterest : simpleInterest;
  const annualNominal = selectedPlan.annualPct || dailyDecimal * 365 * 100;

  const grossPnl = totalPosition * (profitPct / 100);
  const stt = Math.abs(totalPosition * 0.001);
  const stampDuty = Math.abs(totalPosition * 0.00015);
  const brokerage = 20;
  const totalCharges = stt + stampDuty + brokerage + interest;
  const netPnl = grossPnl - totalCharges;
  const pnlPercent = (netPnl / userInvestment) * 100;

  const copySummary = () => {
    const text = [
      `Kotak Neo MTF Calculation (v4)`,
      `Plan: ${selectedPlan.name} (${selectedPlan.dailyRatePct}%/day)`,
      `Your Investment: ${formatINR(userInvestment)}`,
      `Margin: ${margin}x`,
      `Funds added by Kotak: ${formatINR(kotakFunds)}`,
      `Total position: ${formatINR(totalPosition)}`,
      `Tenor: ${days} day(s)`,
      `Expected P/L %: ${profitPct}%`,
      `Gross P/L: ${formatINR(grossPnl)}`,
      `Charges: STT ${formatINR(stt)}, Stamp ${formatINR(stampDuty)}, Brokerage ${formatINR(
        brokerage
      )}, Interest ${formatINR(interest)}`,
      `Net P/L: ${formatINR(netPnl)} (${pnlPercent.toFixed(2)}%)`,
    ].join("\n");
    navigator.clipboard?.writeText(text);
    alert("Summary copied to clipboard");
  };

  const reset = () => {
    setUserInvestment(10000);
    setMargin(5);
    setDays(30);
    setPlan("trade_free_pro");
    setCompounding(false);
    setProfitPct(4);
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div
        className="min-h-screen flex items-center justify-center p-6 
                   bg-gray-50 dark:bg-darkbg text-gray-800 dark:text-gray-100 
                   transition-colors duration-500"
      >
        <div
          className="w-full max-w-3xl bg-white dark:bg-darksurface rounded-2xl 
                     shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
        >
          {/* Header with Dark Mode Toggle */}
          <div className="p-6 border-b flex items-center justify-between dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div
                className="w-14 h-14 rounded-lg border-2 border-kotakred flex items-center justify-center 
                           text-kotakred font-bold text-xl kotak-badge dark:border-darkred dark:text-darkred"
              >
                K
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Kotak Neo</div>
                <div className="text-2xl font-semibold">MTF Calculator</div>
              </div>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-3 py-1 rounded-md text-xs font-medium 
                         bg-kotakred dark:bg-darkgreen text-white transition"
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          {/* Calculator Section */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">
                    Your Investment (₹)
                  </label>
                  <input
                    type="number"
                    value={userInvestment}
                    onChange={(e) => setUserInvestment(Number(e.target.value) || 0)}
                    className="mt-2 w-full rounded-lg border px-3 py-2 focus:outline-none
                               bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                               text-gray-800 dark:text-gray-100"
                    min={0}
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">Margin (×)</label>
                  <input
                    type="number"
                    value={margin}
                    onChange={(e) => setMargin(Number(e.target.value) || 1)}
                    className="mt-2 w-full rounded-lg border px-3 py-2 focus:outline-none
                               bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                               text-gray-800 dark:text-gray-100"
                    min={1}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-sm text-gray-600 dark:text-gray-400">
                    Tenor: <span className="font-medium">{days} day(s)</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={365}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full mt-2 accent-kotakred dark:accent-darkgreen"
                  />
                </div>
                <div className="w-48">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Plan</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    className="mt-2 w-full rounded-lg border px-3 py-2 
                               bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                               text-gray-800 dark:text-gray-100"
                  >
                    {KOTAK_PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.dailyRatePct}%/day
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-400">
                    Expected Profit / Loss (%)
                  </label>
                  <input
                    type="number"
                    value={profitPct}
                    onChange={(e) => setProfitPct(Number(e.target.value) || 0)}
                    className="mt-2 w-full rounded-lg border px-3 py-2 focus:outline-none
                               bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                               text-gray-800 dark:text-gray-100"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <input
                    id="compound"
                    type="checkbox"
                    checked={compounding}
                    onChange={(e) => setCompounding(e.target.checked)}
                    className="h-4 w-4 accent-kotakred dark:accent-darkgreen"
                  />
                  <label htmlFor="compound" className="text-sm text-gray-700 dark:text-gray-300">
                    Compound daily (interest)
                  </label>
                </div>
              </div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={copySummary}
                  className="px-4 py-2 rounded-lg bg-kotakred dark:bg-darkgreen text-white font-medium shadow-sm"
                >
                  Copy summary
                </button>
                <button
                  onClick={reset}
                  className="px-4 py-2 rounded-lg border dark:border-gray-600"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Right side summary */}
            <aside className="rounded-lg border dark:border-gray-700 p-4 bg-gray-50 dark:bg-darkbg">
              <div className="flex justify-between mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span>Estimates</span>
                <span>{annualNominal}% p.a.</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Your Investment</span>
                  <span className="font-semibold">{formatINR(userInvestment)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Funds by Kotak</span>
                  <span className="font-semibold">{formatINR(kotakFunds)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Position</span>
                  <span className="font-semibold">{formatINR(totalPosition)}</span>
                </div>
                <div className="flex justify-between border-t dark:border-gray-700 pt-2">
                  <span>Interest (MTF)</span>
                  <span className="font-semibold">{formatINR(interest)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gross P&L</span>
                  <span className="font-semibold">{formatINR(grossPnl)}</span>
                </div>

                <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                  Charges (breakdown)
                </div>
                <div className="flex justify-between text-xs">
                  <span>STT (0.1%)</span>
                  <span>{formatINR(stt)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Stamp Duty (0.015%)</span>
                  <span>{formatINR(stampDuty)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Brokerage</span>
                  <span>{formatINR(brokerage)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>MTF Interest</span>
                  <span>{formatINR(interest)}</span>
                </div>

                <div className="flex justify-between border-t dark:border-gray-700 pt-2">
                  <span>Total Charges</span>
                  <span className="font-semibold">{formatINR(totalCharges)}</span>
                </div>

                <div className="flex justify-between border-t dark:border-gray-700 pt-3">
                  <span>Net P&L</span>
                  <span
                    className={`font-bold ${
                      netPnl >= 0
                        ? "text-kotakgreen dark:text-darkgreen"
                        : "text-kotakred dark:text-darkred"
                    }`}
                  >
                    {formatINR(netPnl)}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t dark:border-gray-700 pt-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Net P&L (after charges)
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden mb-1">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      netPnl >= 0
                        ? "bg-kotakgreen dark:bg-darkgreen"
                        : "bg-kotakred dark:bg-darkred"
                    }`}
                    style={{ width: `${Math.min(100, Math.abs(pnlPercent))}%` }}
                  ></div>
                </div>
                <div
                  className={`text-sm font-semibold ${
                    netPnl >= 0
                      ? "text-kotakgreen dark:text-darkgreen"
                      : "text-kotakred dark:text-darkred"
                  }`}
                >
                  {netPnl >= 0 ? "Profit" : "Loss"}: {formatINR(netPnl)} (
                  {pnlPercent.toFixed(2)}%)
                </div>
              </div>
            </aside>
          </div>

          {/* 🔹 Find My MTF Margin Feature */}
          <div className="p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-darkbg">
            <h2 className="text-lg font-semibold text-kotakred dark:text-darkred mb-4">
              Find My MTF Margin
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">
                  Total Value of Shares (₹)
                </label>
                <input
                  type="number"
                  value={totalValue || ""}
                  onChange={(e) => setTotalValue(Number(e.target.value) || 0)}
                  className="mt-2 w-full border rounded-lg p-2 
                             bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                             text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-kotakred dark:focus:ring-darkgreen outline-none"
                  placeholder="e.g. 150000"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">
                  Amount You Pay (₹)
                </label>
                <input
                  type="number"
                  value={userPay || ""}
                  onChange={(e) => setUserPay(Number(e.target.value) || 0)}
                  className="mt-2 w-full border rounded-lg p-2 
                             bg-white dark:bg-darkbg border-gray-300 dark:border-gray-600
                             text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-kotakred dark:focus:ring-darkgreen outline-none"
                  placeholder="e.g. 83000"
                />
              </div>
            </div>

            {userPay > 0 && totalValue > 0 && (
              <div className="mt-4 text-sm">
                <p className="font-medium">
                  Estimated Margin Multiple:{" "}
                  <span className="text-kotakred dark:text-darkgreen font-bold">
                    {(totalValue / userPay).toFixed(2)}×
                  </span>
                </p>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Kotak Funds:{" "}
                  <span className="font-semibold text-kotakred dark:text-darkgreen">
                    ₹{(totalValue - userPay).toLocaleString("en-IN")}
                  </span>{" "}
                  ({(((totalValue - userPay) / totalValue) * 100).toFixed(1)}% of total value)
                </p>
              </div>
            )}

            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              💡 Tip: If you know your total trade value and the amount Kotak asks you to pay,
              you can estimate the margin multiple and how much Kotak is funding through MTF.
            </p>
          </div>

          {/* Footer */}
          <div className="p-4 bg-gray-50 dark:bg-darkbg text-xs text-gray-500 dark:text-gray-400 border-t dark:border-gray-700">
            Made with 💚 Traders
          </div>
        </div>
      </div>
    </div>
  );
}
