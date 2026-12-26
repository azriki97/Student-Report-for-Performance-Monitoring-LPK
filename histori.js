(() => {
  const addButton = document.querySelector(".add-histori");
  const popup = document.getElementById("popup-tambah-histori");
  const closeButton = popup.querySelector(".histori-popup-close");
  const form = document.getElementById("form-tambah-histori");
  const historyList = document.querySelector(".histori-list");
  const titleInput = document.getElementById("judul-histori");
  const descriptionInput = document.getElementById("deskripsi-histori");
  const popupTitle = document.getElementById("pht-title");
  const submitButton = form.querySelector(".histori-popup-submit");
  const textFields = [titleInput, descriptionInput];
  let editingCard = null;
  let returnFocusTo = addButton;
  const focusableSelector =
    'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';

  textFields.forEach((field) => {
    field.addEventListener("input", () => field.setCustomValidity(""));
  });

  function openPopup() {
    editingCard = null;
    returnFocusTo = addButton;
    resetForm();
    popup.hidden = false;
    document.body.classList.add("histori-popup-open");
    titleInput.focus();
  }

  function openEditPopup(card, trigger) {
    editingCard = card;
    returnFocusTo = trigger;
    titleInput.value = card.querySelector("hlip-title").textContent.trim();
    descriptionInput.value = card
      .querySelector("hlip-details")
      .textContent.trim();
    closeButton.setAttribute("aria-label", "Tutup form edit histori");
    popupTitle.textContent = "Edit Histori Kegiatan";
    submitButton.textContent = "Simpan Perubahan";
    popup.hidden = false;
    document.body.classList.add("histori-popup-open");
    titleInput.focus();
  }

  function resetForm() {
    form.reset();
    textFields.forEach((field) => field.setCustomValidity(""));
    closeButton.setAttribute("aria-label", "Tutup form tambah histori");
    popupTitle.textContent = "Tambah Histori Kegiatan";
    submitButton.textContent = "Simpan Histori";
  }

  function closePopup() {
    popup.hidden = true;
    document.body.classList.remove("histori-popup-open");
    resetForm();
    editingCard = null;
    const focusTarget = returnFocusTo;
    returnFocusTo = addButton;
    if (focusTarget.isConnected) {
      focusTarget.focus();
    } else {
      addButton.focus();
    }
  }

  function createIcon(paths) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    paths.forEach((pathData) => {
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute("d", pathData);
      icon.append(path);
    });
    return icon;
  }

  function createActionButton(label, className, title, paths) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `histori-item-action ${className}`;
    button.setAttribute("aria-label", `${label} ${title}`);
    const text = document.createElement("span");
    text.textContent = label;
    button.append(createIcon(paths), text);
    return button;
  }

  function createHistoryCard(title, description) {
    const card = document.createElement("histori-list-item-primary");
    const titleElement = document.createElement("hlip-title");
    const descriptionElement = document.createElement("hlip-details");
    const footer = document.createElement("div");
    const actions = document.createElement("div");
    const date = document.createElement("tanggal-histori");

    titleElement.textContent = title;
    descriptionElement.textContent = description;
    footer.className = "histori-card-footer";
    actions.className = "histori-item-actions";
    actions.append(
      createActionButton("Edit", "edit-button", title, [
        "M12 20h9",
        "m16.5 3.5 4 4L8 20l-5 1 1-5z",
      ]),
      createActionButton("Hapus", "delete-button", title, [
        "M3 6h18",
        "M8 6V4h8v2",
        "m19 6-1 14H6L5 6",
        "M10 11v5M14 11v5",
      ]),
    );
    date.textContent = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());

    footer.append(actions, date);
    card.append(titleElement, descriptionElement, footer);
    return card;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    for (const field of textFields) {
      if (!field.value.trim()) {
        field.setCustomValidity("Kolom ini wajib diisi.");
        field.reportValidity();
        return;
      }
    }

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    if (editingCard) {
      editingCard.querySelector("hlip-title").textContent = title;
      editingCard.querySelector("hlip-details").textContent = description;
      editingCard
        .querySelector(".edit-button")
        .setAttribute("aria-label", `Edit ${title}`);
      editingCard
        .querySelector(".delete-button")
        .setAttribute("aria-label", `Hapus ${title}`);
    } else {
      historyList.prepend(createHistoryCard(title, description));
      historyList.scrollTop = 0;
    }
    closePopup();
  });

  addButton.addEventListener("click", openPopup);
  closeButton.addEventListener("click", closePopup);

  historyList.addEventListener("click", (event) => {
    const button = event.target.closest(".histori-item-action");
    if (!button) {
      return;
    }

    const card = button.closest("histori-list-item-primary");
    if (button.classList.contains("edit-button")) {
      openEditPopup(card, button);
      return;
    }

    if (
      button.classList.contains("delete-button") &&
      window.confirm(
        `Hapus histori "${card.querySelector("hlip-title").textContent.trim()}"?`,
      )
    ) {
      card.remove();
    }
  });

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
})();
