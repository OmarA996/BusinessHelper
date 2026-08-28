(function () {
  const STORAGE_KEY = "bh-business-plan";

  const SECTIONS = [
    {
      id: "businessName",
      label: "Business name & tagline",
      hint: "What is your business called, and what's the one-line description?",
      placeholder: "e.g. Bloom & Garden — fresh flowers delivered same-day.",
      type: "text",
    },
    {
      id: "executiveSummary",
      label: "Executive summary",
      hint: "A short overview of what your business does and why it will succeed. Easiest to write last.",
      placeholder: "Summarize your business in a few sentences...",
    },
    {
      id: "problem",
      label: "Problem",
      hint: "What problem or need are you solving for your customers?",
      placeholder: "Describe the problem your target customers face...",
    },
    {
      id: "solution",
      label: "Solution / product",
      hint: "What are you offering, and how does it solve the problem?",
      placeholder: "Describe your product or service...",
    },
    {
      id: "market",
      label: "Target market",
      hint: "Who are your customers? How big is the opportunity?",
      placeholder: "Describe your ideal customer and market size...",
    },
    {
      id: "businessModel",
      label: "Business model",
      hint: "How will you make money? Pricing, revenue streams.",
      placeholder: "Describe how the business makes money...",
    },
    {
      id: "marketing",
      label: "Marketing & sales",
      hint: "How will customers find out about you, and how will you sell to them?",
      placeholder: "Describe your marketing channels and sales approach...",
    },
    {
      id: "operations",
      label: "Operations",
      hint: "What does day-to-day running the business look like? Suppliers, tools, location.",
      placeholder: "Describe how the business will operate day to day...",
    },
    {
      id: "financials",
      label: "Financial overview",
      hint: "Startup costs, pricing, and when you expect to be profitable. Use the Startup Cost and Break-Even tools to help.",
      placeholder: "Summarize your key financial assumptions...",
    },
    {
      id: "team",
      label: "Team",
      hint: "Who's involved, and what makes you the right person/people to do this?",
      placeholder: "Describe the team and relevant experience...",
    },
  ];

  const form = document.getElementById("planForm");
  const progressBar = document.getElementById("progressBar");
  const progressLabel = document.getElementById("progressLabel");
  const preview = document.getElementById("planPreview");
  const savedNote = document.getElementById("savedNote");
  const copyBtn = document.getElementById("copyPlan");
  const downloadBtn = document.getElementById("downloadPlan");
  const clearBtn = document.getElementById("clearPlan");

  let data = load();
  let savedNoteTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    savedNote.textContent = "Saved";
    clearTimeout(savedNoteTimer);
    savedNoteTimer = setTimeout(() => (savedNote.textContent = ""), 1200);
  }

  function buildForm() {
    SECTIONS.forEach((section) => {
      const wrap = document.createElement("div");
      wrap.className = "plan-section";

      const label = document.createElement("h3");
      label.textContent = section.label;
      wrap.appendChild(label);

      const hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = section.hint;
      wrap.appendChild(hint);

      const field = section.type === "text" ? document.createElement("input") : document.createElement("textarea");
      if (section.type === "text") field.type = "text";
      field.placeholder = section.placeholder;
      field.value = data[section.id] || "";
      field.addEventListener("input", () => {
        data[section.id] = field.value;
        save();
        updatePreview();
      });
      wrap.appendChild(field);

      form.appendChild(wrap);
    });
  }

  function updatePreview() {
    const filled = SECTIONS.filter((s) => (data[s.id] || "").trim().length > 0);

    if (filled.length === 0) {
      preview.textContent = "Your plan will appear here as you fill in sections.";
    } else {
      const lines = filled.map((s) => {
        if (s.id === "businessName") {
          return (data[s.id] || "").trim() + "\n" + "=".repeat((data[s.id] || "").trim().length);
        }
        return s.label.toUpperCase() + "\n" + "-".repeat(s.label.length) + "\n" + (data[s.id] || "").trim();
      });
      preview.textContent = lines.join("\n\n");
    }

    const pct = Math.round((filled.length / SECTIONS.length) * 100);
    progressBar.style.width = pct + "%";
    progressLabel.textContent = pct + "% complete";
  }

  function planFileName() {
    const name = (data.businessName || "business-plan").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return (name || "business-plan") + ".txt";
  }

  copyBtn.addEventListener("click", () => {
    const text = preview.textContent;
    const done = () => {
      const original = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = original), 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(textarea);
      done();
    }
  });

  downloadBtn.addEventListener("click", () => {
    const blob = new Blob([preview.textContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = planFileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear all sections of your business plan? This can't be undone.")) return;
    data = {};
    save();
    form.querySelectorAll("input, textarea").forEach((el) => (el.value = ""));
    updatePreview();
  });

  buildForm();
  updatePreview();
})();
