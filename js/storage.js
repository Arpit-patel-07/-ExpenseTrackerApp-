((app) => {
  "use strict";

  const STORAGE_KEY = "expense_tracker_expenses_v1";

  function loadExpenses() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.description === "string" &&
          typeof item.category === "string" &&
          typeof item.date === "string" &&
          typeof item.amount === "number" &&
          Number.isFinite(item.amount) &&
          item.amount > 0
      );
    } catch (error) {
      console.error("Failed to read expenses from localStorage:", error);
      return [];
    }
  }

  function saveExpenses(expenses) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
      return true;
    } catch (error) {
      console.error("Failed to save expenses to localStorage:", error);
      return false;
    }
  }

  app.storage = {
    loadExpenses,
    saveExpenses,
  };
})((window.ExpenseApp = window.ExpenseApp || {}));
