(() => {
  const categoryDialog = document.getElementById("category-dialog");
  const categoryForm = document.getElementById("category-form");
  const categoryFormMessage = document.getElementById("category-form-message");
  const categoryNameInput = document.getElementById("kategori-nilai");
  const assessmentDialog = document.getElementById("assessment-dialog");
  const assessmentForm = document.getElementById("assessment-form");
  const assessmentFormMessage = document.getElementById(
    "assessment-form-message",
  );
  const assessmentCategory = document.getElementById("assessment-category");
  const assessmentEntryBody = assessmentForm.querySelector(
    ".assessment-entry-table tbody",
  );
  const scoreTable = document.querySelector(".data-siswa");
  const scoreHeader = scoreTable.querySelector(".row-materi");
  const categoryHeader = scoreTable.querySelector(".row-kategori-jlpt");
  const averageHeader = scoreTable.querySelector(".row-rata-rata");
  const scoreBody = scoreTable.querySelector("tbody");
  const editScoreDialog = document.getElementById("edit-score-dialog");
  const editScoreForm = document.getElementById("edit-score-form");
  const editScoreName = document.getElementById("edit-score-name");
  const editScoreFields = document.getElementById("edit-score-fields");
  let editingRow = null;

  function getCategoryHeaders() {
    return Array.from(scoreHeader.cells).slice(2, -1);
  }

  function findCategoryColumn(categoryName) {
    return Array.from(scoreHeader.cells).findIndex(
      (cell, index, cells) =>
        index >= 2 &&
        index < cells.length - 1 &&
        cell.textContent.trim() === categoryName,
    );
  }

  function setMessage(element, text, type) {
    element.textContent = text;
    element.className = `category-form-message${type ? ` ${type}` : ""}`;
  }

  function syncAssessmentCategories(selectedCategory = "") {
    const placeholder = assessmentCategory.options[0];
    assessmentCategory.replaceChildren(placeholder);

    getCategoryHeaders().forEach((header) => {
      const category = header.textContent.trim();
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      assessmentCategory.append(option);
    });

    if (selectedCategory && findCategoryColumn(selectedCategory) >= 0) {
      assessmentCategory.value = selectedCategory;
    }
  }

  function renderAssessmentEntries(categoryName = assessmentCategory.value) {
    assessmentEntryBody.replaceChildren();
    const categoryColumn = findCategoryColumn(categoryName);

    Array.from(scoreBody.rows).forEach((scoreRow, index) => {
      const entryRow = document.createElement("tr");
      const numberCell = document.createElement("td");
      const nameCell = document.createElement("th");
      const scoreCell = document.createElement("td");
      const scoreInput = document.createElement("input");

      numberCell.textContent = scoreRow.cells[0].textContent.trim();
      nameCell.scope = "row";
      nameCell.textContent = scoreRow.cells[1].textContent.trim();
      scoreInput.type = "number";
      scoreInput.min = "0";
      scoreInput.max = "100";
      scoreInput.step = "0.01";
      scoreInput.dataset.rowIndex = String(index);
      scoreInput.setAttribute(
        "aria-label",
        `Nilai ${nameCell.textContent}, baris ${numberCell.textContent}`,
      );

      if (categoryColumn >= 0) {
        scoreInput.value = scoreRow.cells[categoryColumn].textContent.trim();
      }

      scoreCell.append(scoreInput);
      entryRow.append(numberCell, nameCell, scoreCell);
      assessmentEntryBody.append(entryRow);
    });
  }

  function formatAverage(values) {
    if (values.length === 0) {
      return "—";
    }

    const average =
      values.reduce((total, value) => total + value, 0) / values.length;
    return String(Number(average.toFixed(2)));
  }

  function updateAverages() {
    getCategoryHeaders().forEach((header, categoryOffset) => {
      const columnIndex = categoryOffset + 2;
      const values = Array.from(scoreBody.rows)
        .map((row) => row.cells[columnIndex].textContent.trim())
        .filter((value) => value !== "")
        .map(Number)
        .filter((value) => Number.isFinite(value) && value >= 0 && value <= 100);
      averageHeader.cells[categoryOffset + 1].textContent =
        formatAverage(values);
    });
  }

  function updateRowNumbers() {
    Array.from(scoreBody.rows).forEach((row, index) => {
      row.cells[0].textContent = String(index + 1);
    });
  }

  function addCategoryToTable(name, distribution) {
    const headerCell = document.createElement("th");
    headerCell.scope = "col";
    headerCell.textContent = name;
    scoreHeader.insertBefore(headerCell, scoreHeader.lastElementChild);

    const distributionCell = document.createElement("th");
    distributionCell.scope = "col";
    distributionCell.textContent = distribution;
    categoryHeader.append(distributionCell);

    const averageCell = document.createElement("th");
    averageCell.scope = "col";
    averageCell.textContent = "—";
    averageHeader.append(averageCell);

    Array.from(scoreBody.rows).forEach((row) => {
      const scoreCell = document.createElement("td");
      scoreCell.textContent = "";
      row.insertBefore(scoreCell, row.lastElementChild);
    });

    syncAssessmentCategories(name);
    renderAssessmentEntries(name);
  }

  function closeOnBackdrop(dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  document
    .getElementById("open-category-dialog")
    .addEventListener("click", () => {
      setMessage(categoryFormMessage, "");
      categoryDialog.showModal();
    });

  document
    .getElementById("close-category-dialog")
    .addEventListener("click", () => categoryDialog.close());

  categoryDialog.addEventListener("close", () => {
    categoryForm.reset();
    categoryNameInput.setCustomValidity("");
    categoryForm
      .querySelectorAll('input[name="kategori-jlpt"]')
      .forEach((checkbox) => {
        const percentageInput =
          categoryForm.elements[`persentase-${checkbox.value}`];
        percentageInput.disabled = true;
        percentageInput.required = false;
      });
    setMessage(categoryFormMessage, "");
  });
  closeOnBackdrop(categoryDialog);

  categoryForm
    .querySelectorAll('input[name="kategori-jlpt"]')
    .forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const percentageInput =
          categoryForm.elements[`persentase-${checkbox.value}`];
        percentageInput.disabled = !checkbox.checked;
        percentageInput.required = checkbox.checked;
        if (!checkbox.checked) {
          percentageInput.value = "";
        }
      });
    });

  categoryNameInput.addEventListener("input", () => {
    categoryNameInput.setCustomValidity("");
  });

  categoryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = categoryNameInput.value.trim();
    if (!name) {
      categoryNameInput.setCustomValidity("Nama kategori wajib diisi.");
      categoryNameInput.reportValidity();
      return;
    }
    const existingNames = getCategoryHeaders().map((header) =>
      header.textContent.trim().toLocaleLowerCase(),
    );

    if (existingNames.includes(name.toLocaleLowerCase())) {
      categoryNameInput.setCustomValidity("Kategori ini sudah ada.");
      categoryNameInput.reportValidity();
      return;
    }

    const selectedLevels = Array.from(
      categoryForm.querySelectorAll('input[name="kategori-jlpt"]:checked'),
    );
    if (selectedLevels.length === 0) {
      setMessage(
        categoryFormMessage,
        "Pilih minimal satu kategori JLPT.",
        "error",
      );
      return;
    }

    const totalPercentage = selectedLevels.reduce((total, checkbox) => {
      return (
        total +
        Number(categoryForm.elements[`persentase-${checkbox.value}`].value)
      );
    }, 0);

    if (Math.abs(totalPercentage - 100) > 0.001) {
      setMessage(
        categoryFormMessage,
        "Total persentase kategori yang dipilih harus berjumlah 100%.",
        "error",
      );
      return;
    }

    const distribution = selectedLevels
      .map((checkbox) => {
        const percentage =
          categoryForm.elements[`persentase-${checkbox.value}`].value;
        return `${checkbox.value} (${Number(percentage)}%)`;
      })
      .join(" ");

    addCategoryToTable(name, distribution);
    setMessage(
      categoryFormMessage,
      `Kategori "${name}" berhasil ditambahkan ke tabel.`,
      "success",
    );
  });

  document
    .getElementById("open-assessment-dialog")
    .addEventListener("click", () => {
      syncAssessmentCategories();
      renderAssessmentEntries();
      setMessage(assessmentFormMessage, "");
      assessmentDialog.showModal();
    });

  document
    .getElementById("close-assessment-dialog")
    .addEventListener("click", () => assessmentDialog.close());

  assessmentDialog.addEventListener("close", () => {
    assessmentForm.reset();
    renderAssessmentEntries("");
    setMessage(assessmentFormMessage, "");
  });
  closeOnBackdrop(assessmentDialog);

  assessmentCategory.addEventListener("change", () => {
    renderAssessmentEntries(assessmentCategory.value);
    setMessage(assessmentFormMessage, "");
  });

  assessmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const categoryName = assessmentCategory.value;
    const categoryColumn = findCategoryColumn(categoryName);
    const scoreInputs = Array.from(
      assessmentEntryBody.querySelectorAll('input[type="number"]'),
    );
    const completedInputs = scoreInputs.filter(
      (input) => input.value.trim() !== "",
    );

    if (categoryColumn < 0) {
      setMessage(assessmentFormMessage, "Pilih kategori nilai.", "error");
      return;
    }
    if (completedInputs.length === 0) {
      setMessage(
        assessmentFormMessage,
        "Isi minimal satu nilai untuk menyimpan penilaian.",
        "error",
      );
      return;
    }

    completedInputs.forEach((input) => {
      const row = scoreBody.rows[Number(input.dataset.rowIndex)];
      row.cells[categoryColumn].textContent = input.value;
    });
    updateAverages();
    setMessage(
      assessmentFormMessage,
      `Nilai kategori "${categoryName}" berhasil diperbarui.`,
      "success",
    );
  });

  function openEditScoreDialog(row) {
    editingRow = row;
    editScoreName.value = row.cells[1].textContent.trim();
    editScoreFields.replaceChildren();

    getCategoryHeaders().forEach((header, offset) => {
      const columnIndex = offset + 2;
      const field = document.createElement("label");
      const input = document.createElement("input");
      field.className = "category-field";
      field.textContent = header.textContent.trim();
      input.type = "number";
      input.min = "0";
      input.max = "100";
      input.step = "0.01";
      input.value = row.cells[columnIndex].textContent.trim();
      input.dataset.columnIndex = String(columnIndex);
      input.setAttribute(
        "aria-label",
        `Nilai ${header.textContent.trim()}`,
      );
      field.append(input);
      editScoreFields.append(field);
    });

    editScoreDialog.showModal();
    editScoreName.focus();
  }

  editScoreName.addEventListener("input", () => {
    editScoreName.setCustomValidity("");
  });

  scoreBody.addEventListener("click", (event) => {
    const button = event.target.closest(".action-button");
    if (!button) {
      return;
    }

    const row = button.closest("tr");
    if (button.classList.contains("edit-button")) {
      openEditScoreDialog(row);
      return;
    }

    if (
      button.classList.contains("delete-button") &&
      window.confirm(`Hapus data penilaian ${row.cells[1].textContent.trim()}?`)
    ) {
      row.remove();
      updateRowNumbers();
      updateAverages();
    }
  });

  document
    .getElementById("close-edit-score-dialog")
    .addEventListener("click", () => editScoreDialog.close());
  closeOnBackdrop(editScoreDialog);

  editScoreForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!editingRow) {
      return;
    }

    const studentName = editScoreName.value.trim();
    if (!studentName) {
      editScoreName.setCustomValidity("Nama siswa wajib diisi.");
      editScoreName.reportValidity();
      return;
    }

    editingRow.cells[1].textContent = studentName;
    editScoreFields.querySelectorAll("input").forEach((input) => {
      editingRow.cells[Number(input.dataset.columnIndex)].textContent =
        input.value;
    });
    editingRow
      .querySelector(".edit-button")
      .setAttribute("aria-label", `Edit ${studentName}`);
    editingRow
      .querySelector(".delete-button")
      .setAttribute("aria-label", `Hapus ${studentName}`);
    updateAverages();
    editScoreDialog.close();
  });

  editScoreDialog.addEventListener("close", () => {
    editScoreForm.reset();
    editScoreFields.replaceChildren();
    editingRow = null;
  });

  function csvCell(value) {
    const text = String(value);
    const spreadsheetSafeValue = /^[\s]*[=+\-@\t\r]/.test(text)
      ? `'${text}`
      : text;
    const safeValue = spreadsheetSafeValue.replace(/"/g, '""');
    return `"${safeValue}"`;
  }

  document
    .getElementById("download-assessments")
    .addEventListener("click", () => {
      const headers = Array.from(scoreHeader.cells)
        .slice(0, -1)
        .map((cell) => cell.textContent.trim());
      const rows = Array.from(scoreBody.rows, (row) =>
        Array.from(row.cells)
          .slice(0, -1)
          .map((cell) => cell.textContent.trim()),
      );
      const csv = [headers, ...rows]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");
      const file = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8",
      });
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "data-penilaian.csv";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    });

  syncAssessmentCategories();
  renderAssessmentEntries("");
  updateAverages();
})();
