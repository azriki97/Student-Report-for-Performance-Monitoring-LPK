(() => {
  const addButton = document.querySelector(".add-histori");
  const popup = document.getElementById("popup-tambah-histori");
  const closeButton = popup.querySelector(".histori-popup-close");
  const form = document.getElementById("form-tambah-histori");
  const historyList = document.querySelector(".histori-list");
  const titleInput = document.getElementById("judul-histori");
  const descriptionInput = document.getElementById("deskripsi-histori");
  const textFields = [titleInput, descriptionInput];
  const focusableSelector =
    'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';

  textFields.forEach((field) => {
    field.addEventListener("input", () => field.setCustomValidity(""));
  });

  function openPopup() {
    popup.hidden = false;
    document.body.classList.add("histori-popup-open");
    titleInput.focus();
  }

  function closePopup() {
    popup.hidden = true;
    document.body.classList.remove("histori-popup-open");
    addButton.focus();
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

    historyList.prepend(
      createHistoryCard(titleInput.value.trim(), descriptionInput.value.trim()),
    );
    historyList.scrollTop = 0;
    form.reset();
    textFields.forEach((field) => field.setCustomValidity(""));
    closePopup();
  });

  addButton.addEventListener("click", openPopup);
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
})();
