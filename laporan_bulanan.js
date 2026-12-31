(() => {
  const addButton = document.querySelector(".add-report-button");
  const popup = document.getElementById("popup-laporan-bulanan");
  const closeButton = popup.querySelector(".report-popup-close");
  const form = document.getElementById("form-laporan-bulanan");
  const list = document.querySelector("item-list-laporan-bulanan");
  const monthInput = document.getElementById("report-month");
  const startDateInput = document.getElementById("report-start-date");
  const endDateInput = document.getElementById("report-end-date");
  const popupTitle = document.getElementById("popup-report-title");
  const submitButton = form.querySelector('[type="submit"]');
  const focusableSelector =
    'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])';
  let editingCard = null;

  function formatDateRange(startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    const formatPart = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    });
    const formatYear = new Intl.DateTimeFormat("id-ID", {
      year: "numeric",
    });
    const startYear = formatYear.format(start);
    const endYear = formatYear.format(end);
    const startPart = formatPart.format(start);
    const endPart = formatPart.format(end);
    return startYear === endYear
      ? `${startPart} - ${endPart} ${endYear}`
      : `${startPart} ${startYear} - ${endPart} ${endYear}`;
  }

  function createFolderIcon() {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.classList.add("report-folder-icon");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      "M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z",
    );
    icon.append(path);
    return icon;
  }

  function createActionButton(label, className, month, iconPaths) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `report-action ${className}`;
    button.setAttribute("aria-label", `${label} ${month}`);

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    iconPaths.forEach((pathData) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", pathData);
      icon.append(path);
    });

    const text = document.createElement("span");
    text.textContent = label;
    button.append(icon, text);
    return button;
  }

  function createReportCard(month, startDate, endDate) {
    const card = document.createElement("illb-report-item");
    card.setAttribute("role", "listitem");
    const layout = document.createElement("illb-kiri-kanan");
    const folder = document.createElement("illb-kiri");
    const content = document.createElement("illb-kanan");
    const title = document.createElement("illb-title");
    const dateRange = document.createElement("range-tanggal");
    const actions = document.createElement("illb-support-button");

    card.dataset.month = month;
    card.dataset.startDate = startDate;
    card.dataset.endDate = endDate;
    const reportLink = document.createElement("a");
    reportLink.className = "report-card-link";
    reportLink.href = "ps_penilaian.html";
    reportLink.setAttribute("aria-label", `Buka laporan ${month}`);
    folder.append(createFolderIcon());
    title.textContent = month;
    dateRange.textContent = formatDateRange(startDate, endDate);
    actions.append(
      createActionButton("Edit", "report-edit", month, [
        "M12 20h9",
        "m16.5 3.5 4 4L8 20l-5 1 1-5z",
      ]),
      createActionButton("Hapus", "report-delete", month, [
        "M3 6h18",
        "M8 6V4h8v2",
        "m19 6-1 14H6L5 6",
        "M10 11v5M14 11v5",
      ]),
    );
    content.append(title, dateRange, actions);
    layout.append(folder, content);
    card.append(layout, reportLink);
    return card;
  }

  function openPopup(card) {
    editingCard = card || null;
    popupTitle.textContent = editingCard
      ? "Edit Laporan Bulanan"
      : "Tambah Laporan Bulanan";
    submitButton.textContent = editingCard
      ? "Simpan Perubahan"
      : "Simpan Laporan";
    form.reset();

    if (editingCard) {
      monthInput.value = editingCard.dataset.month;
      startDateInput.value = editingCard.dataset.startDate;
      endDateInput.value = editingCard.dataset.endDate;
    }

    endDateInput.min = startDateInput.value;
    popup.hidden = false;
    document.body.classList.add("report-popup-open");
    monthInput.focus();
  }

  function closePopup() {
    popup.hidden = true;
    document.body.classList.remove("report-popup-open");
    editingCard = null;
    addButton.focus();
  }

  startDateInput.addEventListener("input", () => {
    endDateInput.min = startDateInput.value;
    endDateInput.setCustomValidity("");
  });
  monthInput.addEventListener("input", () => monthInput.setCustomValidity(""));
  endDateInput.addEventListener("input", () =>
    endDateInput.setCustomValidity(""),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const month = monthInput.value.trim();
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    if (!month) {
      monthInput.setCustomValidity("Nama bulan wajib diisi.");
      monthInput.reportValidity();
      return;
    }
    if (endDate < startDate) {
      endDateInput.setCustomValidity(
        "Tanggal akhir harus sama atau setelah tanggal mulai.",
      );
      endDateInput.reportValidity();
      return;
    }

    const card = createReportCard(month, startDate, endDate);
    if (editingCard) {
      editingCard.replaceWith(card);
    } else {
      list.prepend(card);
    }

    form.reset();
    closePopup();
  });

  list.addEventListener("click", (event) => {
    const action = event.target.closest(".report-action");
    if (!action) {
      return;
    }

    const card = action.closest("illb-report-item");
    if (action.classList.contains("report-edit")) {
      openPopup(card);
    } else if (
      action.classList.contains("report-delete") &&
      window.confirm(`Hapus laporan ${card.dataset.month}?`)
    ) {
      card.remove();
    }
  });

  addButton.addEventListener("click", () => openPopup());
  closeButton.addEventListener("click", closePopup);
  popup.addEventListener("click", (event) => {
    if (event.target === popup) {
      closePopup();
    }
  });
  popup.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePopup();
      return;
    }
    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = Array.from(
      popup.querySelectorAll(focusableSelector),
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  });

  [
    ["Bulan 1", "2026-09-28", "2026-10-28"],
    ["Bulan 2", "2026-10-28", "2026-11-28"],
    ["Bulan 3", "2026-11-28", "2026-12-28"],
    ["Bulan 4", "2026-12-28", "2027-01-28"],
    ["Bulan 5", "2027-01-28", "2027-02-28"],
  ].forEach(([month, startDate, endDate]) => {
    list.append(createReportCard(month, startDate, endDate));
  });
})();
