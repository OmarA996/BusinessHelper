(function () {
  const STORAGE_KEY = "bh-startup-costs";

  const ONETIME_PRESETS = [
    "Business registration & licenses",
    "Website & domain",
    "Equipment",
    "Initial inventory",
    "Legal & professional fees",
    "Branding & logo",
  ];

  const MONTHLY_PRESETS = [
    "Rent / workspace",
    "Software subscriptions",
    "Marketing",
    "Insurance",
    "Utilities",
    "Payroll",
  ];

  const lineItemsEl = document.getElementById("lineItems");
  const addItemBtn = document.getElementById("addItem");
  const quickOnetime = document.getElementById("quickAddOnetime");
  const quickMonthly = document.getElementById("quickAddMonthly");

  const totalOnetimeEl = document.getElementById("totalOnetime");
  const totalMonthlyEl = document.getElementById("totalMonthly");
  const totalReserveEl = document.getElementById("totalReserve");
  const grandTotalEl = document.getElementById("grandTotal");
  const splitBar = document.getElementById("splitBar");
  const splitHint = document.getElementById("splitHint");

  let items = load();
  let nextId = items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      { id: 1, name: "Business registration & licenses", type: "onetime", amount: 150 },
      { id: 2, name: "Website & domain", type: "onetime", amount: 400 },
      { id: 3, name: "Software subscriptions", type: "monthly", amount: 60 },
    ];
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function formatCurrency(n) {
    return "$" + n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  function addItem(name, type, amount) {
    items.push({ id: nextId++, name: name || "", type: type || "onetime", amount: amount || 0 });
    render();
  }

  function removeItem(id) {
    items = items.filter((i) => i.id !== id);
    render();
  }

  function renderQuickAdd() {
    quickOnetime.innerHTML = "";
    ONETIME_PRESETS.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-toggle";
      btn.textContent = "+ " + label;
      btn.addEventListener("click", () => addItem(label, "onetime", 0));
      quickOnetime.appendChild(btn);
    });

    quickMonthly.innerHTML = "";
    MONTHLY_PRESETS.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-toggle";
      btn.textContent = "+ " + label;
      btn.addEventListener("click", () => addItem(label, "monthly", 0));
      quickMonthly.appendChild(btn);
    });
  }

  function render() {
    lineItemsEl.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No expenses yet. Add one above to get started.";
      lineItemsEl.appendChild(empty);
    }

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "line-item";

      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.placeholder = "Expense name";
      nameInput.value = item.name;
      nameInput.addEventListener("input", (e) => {
        item.name = e.target.value;
        save();
      });

      const typeSelect = document.createElement("select");
      ["onetime", "monthly"].forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t === "onetime" ? "One-time" : "Monthly";
        if (item.type === t) opt.selected = true;
        typeSelect.appendChild(opt);
      });
      typeSelect.addEventListener("change", (e) => {
        item.type = e.target.value;
        save();
        updateTotals();
      });

      const amountInput = document.createElement("input");
      amountInput.type = "number";
      amountInput.min = "0";
      amountInput.step = "1";
      amountInput.placeholder = "0";
      amountInput.value = item.amount || "";
      amountInput.addEventListener("input", (e) => {
        item.amount = parseFloat(e.target.value) || 0;
        save();
        updateTotals();
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-item";
      removeBtn.setAttribute("aria-label", "Remove expense");
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", () => removeItem(item.id));

      row.appendChild(nameInput);
      row.appendChild(typeSelect);
      row.appendChild(amountInput);
      row.appendChild(removeBtn);
      lineItemsEl.appendChild(row);
    });

    save();
    updateTotals();
  }

  function updateTotals() {
    const totalOnetime = items.filter((i) => i.type === "onetime").reduce((sum, i) => sum + (i.amount || 0), 0);
    const totalMonthly = items.filter((i) => i.type === "monthly").reduce((sum, i) => sum + (i.amount || 0), 0);
    const reserve = totalMonthly * 6;
    const grandTotal = totalOnetime + reserve;

    totalOnetimeEl.textContent = formatCurrency(totalOnetime);
    totalMonthlyEl.textContent = formatCurrency(totalMonthly);
    totalReserveEl.textContent = formatCurrency(reserve);
    grandTotalEl.textContent = formatCurrency(grandTotal);

    const combined = totalOnetime + totalMonthly;
    if (combined === 0) {
      splitBar.style.width = "50%";
      splitHint.textContent = "Add expenses to see the split.";
    } else {
      const pct = Math.round((totalOnetime / combined) * 100);
      splitBar.style.width = pct + "%";
      splitHint.textContent = pct + "% one-time, " + (100 - pct) + "% recurring";
    }
  }

  addItemBtn.addEventListener("click", () => addItem("", "onetime", 0));

  renderQuickAdd();
  render();
})();
