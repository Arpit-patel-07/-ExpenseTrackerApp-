((app) => {
  "use strict";

  const { loadExpenses, saveExpenses } = app.storage;
  const { getTodayDateString, generateId, filterAndSortExpenses } = app.utils;
  const {
    elements,
    initBootstrapComponents,
    showToast,
    requestClearConfirmation,
    hideClearModal,
    validateForm,
    getFormValues,
    resetForm,
    populateEditForm,
    renderSummaryAndBreakdown,
    renderExpenseTable,
    getFilterOptions,
  } = app.ui;

  let expenses = [];

  function renderApp() {
    renderSummaryAndBreakdown(expenses);
    const visible = filterAndSortExpenses(expenses, getFilterOptions());
    renderExpenseTable(visible);
  }

  function persistAndRender(toastMessage) {
    const saved = saveExpenses(expenses);
    renderApp();
    if (!saved) {
      showToast("Unable to save to local storage.");
    } else if (toastMessage) {
      showToast(toastMessage);
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const { id, amount, description, category, date } = getFormValues();
    let toastMessage = "Expense added.";

    if (id) {
      const index = expenses.findIndex((item) => item.id === id);
      if (index !== -1) {
        expenses[index] = {
          ...expenses[index],
          amount,
          description,
          category,
          date,
        };
        toastMessage = "Expense updated.";
      }
    } else {
      expenses.push({
        id: generateId(),
        amount,
        description,
        category,
        date,
        createdAt: Date.now(),
      });
    }

    resetForm();
    persistAndRender(toastMessage);
  }

  function handleDeleteExpense(id) {
    expenses = expenses.filter((item) => item.id !== id);
    if (elements.expenseIdInput.value === id) {
      resetForm();
    }
    persistAndRender("Expense deleted.");
  }

  function handleTableClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === "edit") {
      const target = expenses.find((item) => item.id === id);
      if (target) populateEditForm(target);
    } else if (action === "delete") {
      handleDeleteExpense(id);
    }
  }

  function handleClearAll() {
    expenses = [];
    resetForm();
    hideClearModal();
    persistAndRender("All expenses cleared.");
  }

  function init() {
    initBootstrapComponents();
    expenses = loadExpenses();
    elements.dateInput.value = getTodayDateString();
    renderApp();

    elements.expenseForm.addEventListener("submit", handleFormSubmit);
    elements.cancelEditBtn.addEventListener("click", resetForm);
    elements.expenseTableBody.addEventListener("click", handleTableClick);

    const refreshTable = () => {
      const visible = filterAndSortExpenses(expenses, getFilterOptions());
      renderExpenseTable(visible);
    };

    elements.searchInput.addEventListener("input", refreshTable);
    elements.filterCategory.addEventListener("change", refreshTable);
    elements.sortSelect.addEventListener("change", refreshTable);

    elements.clearAllBtn.addEventListener("click", () => {
      requestClearConfirmation(handleClearAll);
    });
    elements.confirmClearBtn.addEventListener("click", handleClearAll);

    [
      elements.amountInput,
      elements.descriptionInput,
      elements.categoryInput,
      elements.dateInput,
    ].forEach((input) => {
      input.addEventListener("input", () => input.classList.remove("is-invalid"));
      input.addEventListener("change", () => input.classList.remove("is-invalid"));
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})((window.ExpenseApp = window.ExpenseApp || {}));
