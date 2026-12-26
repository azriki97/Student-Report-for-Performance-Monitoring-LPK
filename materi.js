(() => {
  const addButton = document.querySelector(".add-materi");
  const popup = document.getElementById("popup-tambah-materi");
  const closeButton = popup.querySelector(".pbtm-cancel");
  const form = document.getElementById("form-tambah-materi");
  const materialList = document.querySelector(".material-list");
  const titleInput = document.getElementById("judul-materi");
  const descriptionInput = document.getElementById("deskripsi-materi");
  const sourceInput = document.getElementById("sumber-materi");
  const popupTitle = document.getElementById("pbtm-title");
  const submitButton = form.querySelector(".pbtm-submit");
  const textFields = [titleInput, descriptionInput, sourceInput];
  const levelInputs = Array.from(
    form.querySelectorAll('input[name="kategori-jlpt"]'),
  );
  let editingCard = null;
  let returnFocusTo = addButton;
  const focusableSelector =
    'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';

  textFields.forEach((field) => {
    field.addEventListener("input", () => field.setCustomValidity(""));
  });

  levelInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (levelInputs.some((level) => level.checked)) {
        levelInputs[0].setCustomValidity("");
      }
    });
  });

  function openPopup() {
    editingCard = null;
    returnFocusTo = addButton;
    resetForm();
    popup.hidden = false;
    document.body.classList.add("popup-open");
    titleInput.focus();
  }

  function openEditPopup(card, trigger) {
    editingCard = card;
    returnFocusTo = trigger;
    titleInput.value = card.querySelector("judul-materi").textContent.trim();
    descriptionInput.value = card
      .querySelector("deskripsi-materi")
      .textContent.trim();
    sourceInput.value = card.querySelector("blm-sumber").textContent.trim();

    const levelOrder = ["N5", "N4", "N3", "N2", "N1"];
    const selectedLevels = new Set();
    const levelText = card
      .querySelector("golongan-JLPT")
      .textContent.trim();
    levelText.split(",").forEach((group) => {
      const range = group.match(/N([1-5])\s*-\s*N([1-5])/);
      if (range) {
        const firstIndex = levelOrder.indexOf(`N${range[1]}`);
        const lastIndex = levelOrder.indexOf(`N${range[2]}`);
        levelOrder
          .slice(Math.min(firstIndex, lastIndex), Math.max(firstIndex, lastIndex) + 1)
          .forEach((level) => selectedLevels.add(level));
        return;
      }

      (group.match(/N[1-5]/g) || []).forEach((level) =>
        selectedLevels.add(level),
      );
    });
    levelInputs.forEach((input) => {
      input.checked = selectedLevels.has(input.value);
    });

    popupTitle.textContent = "Edit Materi";
    submitButton.textContent = "Simpan Perubahan";
    popup.hidden = false;
    document.body.classList.add("popup-open");
    titleInput.focus();
  }

  function resetForm() {
    form.reset();
    textFields.forEach((field) => field.setCustomValidity(""));
    levelInputs.forEach((input) => input.setCustomValidity(""));
    popupTitle.textContent = "Tambah Materi";
    submitButton.textContent = "Simpan Materi";
  }

  function closePopup() {
    popup.hidden = true;
    document.body.classList.remove("popup-open");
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

  function createActionButton(label, className, title, iconPaths) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `materi-item-action ${className}`;
    button.setAttribute("aria-label", `${label} ${title}`);

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    iconPaths.forEach((pathData) => {
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute("d", pathData);
      icon.append(path);
    });

    const text = document.createElement("span");
    text.textContent = label;
    button.append(icon, text);
    return button;
  }

  function createMaterialCard(title, description, source, levels) {
    const card = document.createElement("materi");
    const layout = document.createElement("layout-materi");
    const content = document.createElement("isi-materi");
    const titleElement = document.createElement("judul-materi");
    const descriptionElement = document.createElement("deskripsi-materi");
    const sourceElement = document.createElement("blm-sumber");
    const footer = document.createElement("bottom-layout-materi");
    const actions = document.createElement("div");
    const date = document.createElement("blm-tanggal");
    const jlpt = document.createElement("golongan-JLPT");

    titleElement.textContent = title;
    descriptionElement.textContent = description;
    sourceElement.textContent = source;
    actions.className = "materi-item-actions";
    actions.append(
      createActionButton("Edit", "edit-materi", title, [
        "M12 20h9",
        "m16.5 3.5 4 4L8 20l-5 1 1-5z",
      ]),
      createActionButton("Hapus", "delete-materi", title, [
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
    jlpt.textContent = levels.join(", ");

    footer.append(actions, date);
    content.append(titleElement, descriptionElement, sourceElement, footer);
    layout.append(content, jlpt);
    card.append(layout);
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

    const selectedLevels = levelInputs
      .filter((input) => input.checked)
      .map((input) => input.value);
    if (selectedLevels.length === 0) {
      levelInputs[0].setCustomValidity("Pilih setidaknya satu kategori JLPT.");
      levelInputs[0].reportValidity();
      return;
    }

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const source = sourceInput.value.trim();

    if (editingCard) {
      editingCard.querySelector("judul-materi").textContent = title;
      editingCard.querySelector("deskripsi-materi").textContent = description;
      editingCard.querySelector("blm-sumber").textContent = source;
      editingCard.querySelector("golongan-JLPT").textContent =
        selectedLevels.join(", ");
      editingCard
        .querySelector(".edit-materi")
        .setAttribute("aria-label", `Edit ${title}`);
      editingCard
        .querySelector(".delete-materi")
        .setAttribute("aria-label", `Hapus ${title}`);
    } else {
      materialList.prepend(
        createMaterialCard(title, description, source, selectedLevels),
      );
      materialList.scrollTop = 0;
    }
    closePopup();
  });

  addButton.addEventListener("click", openPopup);
  closeButton.addEventListener("click", closePopup);

  materialList.addEventListener("click", (event) => {
    const button = event.target.closest(".materi-item-action");
    if (!button) {
      return;
    }

    const card = button.closest("materi");
    if (button.classList.contains("edit-materi")) {
      openEditPopup(card, button);
      return;
    }

    if (
      button.classList.contains("delete-materi") &&
      window.confirm(
        `Hapus materi "${card.querySelector("judul-materi").textContent.trim()}"?`,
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
