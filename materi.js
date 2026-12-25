(() => {
  const addButton = document.querySelector(".add-materi");
  const popup = document.getElementById("popup-tambah-materi");
  const closeButton = popup.querySelector(".pbtm-cancel");
  const form = document.getElementById("form-tambah-materi");
  const materialList = document.querySelector(".material-list");
  const titleInput = document.getElementById("judul-materi");
  const descriptionInput = document.getElementById("deskripsi-materi");
  const sourceInput = document.getElementById("sumber-materi");
  const textFields = [titleInput, descriptionInput, sourceInput];
  const levelInputs = Array.from(
    form.querySelectorAll('input[name="kategori-jlpt"]'),
  );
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
    popup.hidden = false;
    document.body.classList.add("popup-open");
    popup.querySelector("#judul-materi").focus();
  }

  function closePopup() {
    popup.hidden = true;
    document.body.classList.remove("popup-open");
    addButton.focus();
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

    materialList.prepend(
      createMaterialCard(
        titleInput.value.trim(),
        descriptionInput.value.trim(),
        sourceInput.value.trim(),
        selectedLevels,
      ),
    );
    materialList.scrollTop = 0;
    form.reset();
    textFields.forEach((field) => field.setCustomValidity(""));
    levelInputs.forEach((input) => input.setCustomValidity(""));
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
