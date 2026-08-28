(function () {
  const fixedCostsEl = document.getElementById("fixedCosts");
  const priceEl = document.getElementById("price");
  const variableCostEl = document.getElementById("variableCost");
  const targetProfitEl = document.getElementById("targetProfit");

  const beUnitsEl = document.getElementById("beUnits");
  const beRevenueEl = document.getElementById("beRevenue");
  const contribMarginEl = document.getElementById("contribMargin");
  const contribPctEl = document.getElementById("contribPct");
  const warningBox = document.getElementById("warningBox");

  function formatCurrency(n) {
    return "$" + n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  function calculate() {
    const fixedCosts = parseFloat(fixedCostsEl.value) || 0;
    const price = parseFloat(priceEl.value) || 0;
    const variableCost = parseFloat(variableCostEl.value) || 0;
    const targetProfit = parseFloat(targetProfitEl.value) || 0;

    const contribMargin = price - variableCost;
    const contribPct = price > 0 ? (contribMargin / price) * 100 : 0;

    contribMarginEl.textContent = formatCurrency(contribMargin);
    contribPctEl.textContent = Math.round(contribPct) + "%";

    if (contribMargin <= 0) {
      warningBox.style.display = "block";
      beUnitsEl.textContent = "—";
      beRevenueEl.textContent = "—";
      return;
    }

    warningBox.style.display = "none";

    const units = (fixedCosts + targetProfit) / contribMargin;
    const revenue = units * price;

    beUnitsEl.textContent = Math.ceil(units).toLocaleString() + " units";
    beRevenueEl.textContent = formatCurrency(revenue);
  }

  [fixedCostsEl, priceEl, variableCostEl, targetProfitEl].forEach((el) => {
    el.addEventListener("input", calculate);
  });

  calculate();
})();
