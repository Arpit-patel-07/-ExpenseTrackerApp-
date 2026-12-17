((app) => {
  "use strict";

  const CATEGORY_STYLES = {
    Food: { badge: "text-bg-success", bar: "bg-success" },
    Travel: { badge: "text-bg-info", bar: "bg-info" },
    Shopping: { badge: "text-bg-primary", bar: "bg-primary" },
    Bills: { badge: "text-bg-danger", bar: "bg-danger" },
    Entertainment: { badge: "text-bg-warning", bar: "bg-warning" },
    Health: { badge: "text-bg-secondary", bar: "bg-secondary" },
    Other: { badge: "text-bg-dark", bar: "bg-dark" },
  };

  function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }

  function formatDate(dateString) {
    const parts = String(dateString).split("-");
    if (parts.length !== 3) return dateString;
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const date = new Date(year, month, day);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function filterAndSortExpenses(expenses, { query = "", category = "All", sortBy = "date-desc" }) {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = expenses.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch =
        !normalizedQuery || item.description.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-asc":
          return a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0);
        case "amount-desc":
          return b.amount - a.amount;
        case "amount-asc":
          return a.amount - b.amount;
        case "date-desc":
        default:
          return b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0);
      }
    });

    return filtered;
  }

  app.utils = {
    CATEGORY_STYLES,
    getTodayDateString,
    formatCurrency,
    formatDate,
    generateId,
    filterAndSortExpenses,
  };
})((window.ExpenseApp = window.ExpenseApp || {}));
