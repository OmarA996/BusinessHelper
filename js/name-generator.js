(function () {
  const FAVORITES_KEY = "bh-name-favorites";

  const PREFIXES = ["Nova", "Prime", "Bright", "Peak", "Swift", "True", "Bold", "Urban", "Clear", "Vivid", "Golden", "Everly"];
  const SUFFIXES = ["Hub", "Works", "Co", "Labs", "Studio", "Collective", "House", "Group", "Nest", "Market", "Loft"];

  const INDUSTRY_WORDS = {
    general: ["Ventures", "Partners", "Roots", "Path"],
    food: ["Kitchen", "Kettle", "Table", "Pantry", "Bakehouse"],
    tech: ["Byte", "Cloud", "Loop", "Stack", "Circuit"],
    retail: ["Market", "Goods", "Trove", "Boutique", "Corner"],
    health: ["Wellness", "Vitality", "Balance", "Bloom", "Care"],
    consulting: ["Advisory", "Partners", "Strategy", "Consulting"],
    creative: ["Studio", "Atelier", "Collective", "Design Co"],
  };

  const keywordsEl = document.getElementById("keywords");
  const industryEl = document.getElementById("industry");
  const generateBtn = document.getElementById("generateBtn");
  const resultsEl = document.getElementById("results");
  const favoritesEl = document.getElementById("favorites");
  const favoritesEmpty = document.getElementById("favoritesEmpty");

  let favorites = loadFavorites();

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function saveFavorites() {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }

  function titleCase(word) {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function blend(a, b) {
    const cut1 = Math.max(2, Math.ceil(a.length * 0.6));
    const cut2 = Math.max(2, Math.floor(b.length * 0.5));
    return titleCase(a.slice(0, cut1) + b.slice(b.length - cut2));
  }

  function generateNames(keywords, industry) {
    const names = new Set();
    const words = keywords.map(titleCase).filter(Boolean);
    const industryWords = INDUSTRY_WORDS[industry] || INDUSTRY_WORDS.general;

    words.forEach((word) => {
      shuffle(PREFIXES).slice(0, 3).forEach((p) => names.add(p + word));
      shuffle(SUFFIXES).slice(0, 3).forEach((s) => names.add(word + s));
      shuffle(industryWords).slice(0, 3).forEach((i) => names.add(word + " " + i));
      names.add("The " + word + " " + shuffle(SUFFIXES)[0]);
    });

    if (words.length >= 2) {
      for (let i = 0; i < words.length; i++) {
        for (let j = 0; j < words.length; j++) {
          if (i === j) continue;
          const blended = blend(words[i], words[j]);
          if (blended.length >= 4) names.add(blended);
        }
      }
    }

    if (words.length === 0) {
      shuffle(PREFIXES).slice(0, 5).forEach((p) => {
        names.add(p + " " + shuffle(industryWords)[0]);
      });
    }

    return shuffle(Array.from(names)).slice(0, 12);
  }

  function isFavorite(name) {
    return favorites.includes(name);
  }

  function toggleFavorite(name) {
    if (isFavorite(name)) {
      favorites = favorites.filter((n) => n !== name);
    } else {
      favorites.push(name);
    }
    saveFavorites();
    renderFavorites();
    renderResults(lastResults);
  }

  function copyName(name, btn) {
    const done = () => {
      const original = btn.textContent;
      btn.textContent = "✓";
      setTimeout(() => (btn.textContent = original), 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(name).then(done).catch(done);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = name;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(textarea);
      done();
    }
  }

  function makeChip(name, { showStar, showCopy }) {
    const chip = document.createElement("div");
    chip.className = "name-chip";

    const label = document.createElement("span");
    label.textContent = name;
    chip.appendChild(label);

    if (showCopy) {
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.title = "Copy";
      copyBtn.textContent = "⧉";
      copyBtn.addEventListener("click", () => copyName(name, copyBtn));
      chip.appendChild(copyBtn);
    }

    if (showStar) {
      const starBtn = document.createElement("button");
      starBtn.type = "button";
      starBtn.title = isFavorite(name) ? "Remove from favorites" : "Save to favorites";
      starBtn.textContent = isFavorite(name) ? "★" : "☆";
      starBtn.addEventListener("click", () => toggleFavorite(name));
      chip.appendChild(starBtn);
    } else {
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.title = "Remove from favorites";
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", () => toggleFavorite(name));
      chip.appendChild(removeBtn);
    }

    return chip;
  }

  let lastResults = [];

  function renderResults(names) {
    lastResults = names;
    resultsEl.innerHTML = "";
    if (names.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Enter some keywords and click Generate.";
      resultsEl.appendChild(empty);
      return;
    }
    names.forEach((name) => {
      resultsEl.appendChild(makeChip(name, { showStar: true, showCopy: true }));
    });
  }

  function renderFavorites() {
    favoritesEl.innerHTML = "";
    favoritesEmpty.style.display = favorites.length === 0 ? "block" : "none";
    favorites.forEach((name) => {
      favoritesEl.appendChild(makeChip(name, { showStar: false, showCopy: true }));
    });
  }

  generateBtn.addEventListener("click", () => {
    const keywords = keywordsEl.value.split(",").map((k) => k.trim()).filter(Boolean);
    const names = generateNames(keywords, industryEl.value);
    renderResults(names);
  });

  renderFavorites();
  generateBtn.click();
})();
