((app) => {
  "use strict";

  const { CATEGORY_STYLES, getTodayDateString, formatCurrency, formatDate } = app.utils;

  const elements = {
    expenseForm: document.getElementById("expenseForm"),
    expenseIdInput: document.getElementById("expenseId"),
    amountInput: document.getElementById("amountInput"),
    descriptionInput: document.getElementById("descriptionInput"),
    categoryInput: document.getElementById("categoryInput"),
    dateInput: document.getElementById("dateInput"),
    formTitle: document.getElementById("formTitle"),
    submitBtn: document.getElementById("submitBtn"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),

    totalAmountEl: document.getElementById("totalAmount"),
    totalCountEl: document.getElementById("totalCount"),
    topCategoryEl: document.getElementById("topCategory"),
    categoryBreakdownEl: document.getElementById("categoryBreakdown"),

    searchInput: document.getElementById("searchInput"),
    filterCategory: document.getElementById("filterCategory"),
    sortSelect: document.getElementById("sortSelect"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    confirmClearBtn: document.getElementById("confirmClearBtn"),

    showingTextEl: document.getElementById("showingText"),
    filteredTotalEl: document.getElementById("filteredTotal"),
    expenseTableBody: document.getElementById("expenseTableBody"),
    emptyStateEl: document.getElementById("emptyState"),

    confirmClearModalEl: document.getElementById("confirmClearModal"),
    toastEl: document.getElementById("appToast"),
    toastMessageEl: document.getElementById("toastMessage"),
  };

  let confirmClearModal = null;
  let toastInstance = null;

  function initBootstrapComponents() {
    if (typeof bootstrap === "undefined") return;
    if (elements.confirmClearModalEl) {
      confirmClearModal = new bootstrap.Modal(elements.confirmClearModalEl);
    }
    if (elements.toastEl) {
      toastInstance = new bootstrap.Toast(elements.toastEl, { delay: 2200 });
    }
  }

  function showToast(message) {
    if (!toastInstance || !elements.toastMessageEl) return;
    elements.toastMessageEl.textContent = message;
    toastInstance.show();
  }

  function requestClearConfirmation(onConfirm) {
    if (confirmClearModal) {
      confirmClearModal.show();
    } else if (window.confirm("Are you sure you want to delete all expenses?")) {
      onConfirm();
    }
  }

  function hideClearModal() {
    if (confirmClearModal) {
      confirmClearModal.hide();
    }
  }

  function setIconLabel(element, iconClass, text) {
    element.textContent = "";
    const icon = document.createElement("i");
    icon.className = iconClass;
    element.append(icon, document.createTextNode(text));
  }

  function clearValidation() {
    [
      elements.amountInput,
      elements.descriptionInput,
      elements.categoryInput,
      elements.dateInput,
    ].forEach((input) => input.classList.remove("is-invalid"));
  }

  function validateForm() {
    let isValid = true;

    const amountValue = Number(elements.amountInput.value);
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      elements.amountInput.classList.add("is-invalid");
      isValid = false;
    } else {
      elements.amountInput.classList.remove("is-invalid");
    }

    if (!elements.descriptionInput.value.trim()) {
      elements.descriptionInput.classList.add("is-invalid");
      isValid = false;
    } else {
      elements.descriptionInput.classList.remove("is-invalid");
    }

    if (!elements.categoryInput.value) {
      elements.categoryInput.classList.add("is-invalid");
      isValid = false;
    } else {
      elements.categoryInput.classList.remove("is-invalid");
    }

    if (!elements.dateInput.value) {
      elements.dateInput.classList.add("is-invalid");
      isValid = false;
    } else {
      elements.dateInput.classList.remove("is-invalid");
    }

    return isValid;
  }

  function getFormValues() {
    return {
      id: elements.expenseIdInput.value,
      amount: Math.round(Number(elements.amountInput.value) * 100) / 100,
      description: elements.descriptionInput.value.trim(),
      category: elements.categoryInput.value,
      date: elements.dateInput.value,
    };
  }

  function resetForm() {
    elements.expenseForm.reset();
    elements.expenseIdInput.value = "";
    elements.dateInput.value = getTodayDateString();
    clearValidation();

    setIconLabel(elements.formTitle, "bi bi-plus-circle me-2 text-primary", "Add Expense");
    setIconLabel(elements.submitBtn, "bi bi-check-lg me-1", "Add Expense");
    elements.cancelEditBtn.classList.add("d-none");
  }

  function populateEditForm(expense) {
    elements.expenseIdInput.value = expense.id;
    elements.amountInput.value = expense.amount.toFixed(2);
    elements.descriptionInput.value = expense.description;
    elements.categoryInput.value = expense.category;
    elements.dateInput.value = expense.date;
    clearValidation();

    setIconLabel(elements.formTitle, "bi bi-pencil-square me-2 text-primary", "Edit Expense");
    setIconLabel(elements.submitBtn, "bi bi-check2-circle me-1", "Update Expense");
    elements.cancelEditBtn.classList.remove("d-none");
    elements.amountInput.focus();
  }

  function renderSummaryAndBreakdown(expenses) {
    const total = expenses.reduce((sum, item) => sum + item.amount, 0);
    elements.totalAmountEl.textContent = formatCurrency(total);
    elements.totalCountEl.textContent = String(expenses.length);
    elements.clearAllBtn.disabled = expenses.length === 0;

    if (expenses.length === 0) {
      elements.topCategoryEl.textContent = "—";
      elements.categoryBreakdownEl.textContent = "";
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "text-muted small mb-0";
      emptyMsg.textContent = "Add expenses to see your spending breakdown.";
      elements.categoryBreakdownEl.appendChild(emptyMsg);
      return;
    }

    const totalsByCategory = {};
    expenses.forEach((item) => {
      totalsByCategory[item.category] = (totalsByCategory[item.category] || 0) + item.amount;
    });

    const sortedCategories = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);
    elements.topCategoryEl.textContent = sortedCategories[0][0];
    elements.categoryBreakdownEl.textContent = "";

    sortedCategories.forEach(([category, catTotal]) => {
      const percentage = total > 0 ? Math.round((catTotal / total) * 100) : 0;
      const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.Other;

      const wrapper = document.createElement("div");
      wrapper.className = "mb-3";

      const labelRow = document.createElement("div");
      labelRow.className = "d-flex justify-content-between align-items-center small mb-1";

      const nameSpan = document.createElement("span");
      nameSpan.className = "fw-medium";
      nameSpan.textContent = category;

      const valueSpan = document.createElement("span");
      valueSpan.className = "text-muted";
      valueSpan.textContent = `${formatCurrency(catTotal)} (${percentage}%)`;

      labelRow.append(nameSpan, valueSpan);

      const progress = document.createElement("div");
      progress.className = "progress breakdown-bar";
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-label", `${category} spending percentage`);
      progress.setAttribute("aria-valuenow", String(percentage));
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");

      const progressBar = document.createElement("div");
      progressBar.className = `progress-bar ${style.bar}`;
      progressBar.style.width = `${percentage}%`;

      progress.appendChild(progressBar);
      wrapper.append(labelRow, progress);
      elements.categoryBreakdownEl.appendChild(wrapper);
    });

    if (elements.categoryBreakdownEl.lastElementChild) {
      elements.categoryBreakdownEl.lastElementChild.classList.remove("mb-3");
    }
  }

  function createExpenseRow(expense) {
    const row = document.createElement("tr");

    const dateCell = document.createElement("td");
    dateCell.className = "text-nowrap text-muted small";
    dateCell.textContent = formatDate(expense.date);

    const descCell = document.createElement("td");
    descCell.className = "fw-medium";
    descCell.textContent = expense.description;

    const categoryCell = document.createElement("td");
    const badge = document.createElement("span");
    const style = CATEGORY_STYLES[expense.category] || CATEGORY_STYLES.Other;
    badge.className = `badge rounded-pill category-badge ${style.badge}`;
    badge.textContent = expense.category;
    categoryCell.appendChild(badge);

    const amountCell = document.createElement("td");
    amountCell.className = "text-end fw-semibold text-nowrap";
    amountCell.textContent = formatCurrency(expense.amount);

    const actionsCell = document.createElement("td");
    actionsCell.className = "text-end text-nowrap";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-outline-primary btn-sm btn-action me-1";
    editBtn.title = "Edit expense";
    editBtn.setAttribute("aria-label", `Edit ${expense.description}`);
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = expense.id;
    const editIcon = document.createElement("i");
    editIcon.className = "bi bi-pencil";
    editBtn.appendChild(editIcon);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-outline-danger btn-sm btn-action";
    deleteBtn.title = "Delete expense";
    deleteBtn.setAttribute("aria-label", `Delete ${expense.description}`);
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = expense.id;
    const deleteIcon = document.createElement("i");
    deleteIcon.className = "bi bi-trash";
    deleteBtn.appendChild(deleteIcon);

    actionsCell.append(editBtn, deleteBtn);
    row.append(dateCell, descCell, categoryCell, amountCell, actionsCell);
    return row;
  }

  function renderExpenseTable(visibleExpenses) {
    const filteredSum = visibleExpenses.reduce((sum, item) => sum + item.amount, 0);
    const count = visibleExpenses.length;

    elements.showingTextEl.textContent = `Showing ${count} ${count === 1 ? "expense" : "expenses"}`;
    elements.filteredTotalEl.textContent = formatCurrency(filteredSum);
    elements.expenseTableBody.textContent = "";

    if (count === 0) {
      elements.emptyStateEl.classList.remove("d-none");
      return;
    }

    elements.emptyStateEl.classList.add("d-none");
    visibleExpenses.forEach((expense) => {
      elements.expenseTableBody.appendChild(createExpenseRow(expense));
    });
  }

  function getFilterOptions() {
    return {
      query: elements.searchInput.value,
      category: elements.filterCategory.value,
      sortBy: elements.sortSelect.value,
    };
  }

  app.ui = {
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
  };
})((window.ExpenseApp = window.ExpenseApp || {}));
