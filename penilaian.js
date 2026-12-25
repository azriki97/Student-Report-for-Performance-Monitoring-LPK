const categoryDialog = document.getElementById("category-dialog");
const categoryForm = document.getElementById("category-form");
const categoryFormMessage = document.getElementById("category-form-message");

document
  .getElementById("open-category-dialog")
  .addEventListener("click", () => {
    categoryFormMessage.textContent = "";
    categoryFormMessage.className = "category-form-message";
    categoryDialog.showModal();
  });

document
  .getElementById("close-category-dialog")
  .addEventListener("click", () => {
    categoryDialog.close();
  });

categoryDialog.addEventListener("close", () => {
  categoryForm.reset();
  categoryForm
    .querySelectorAll('input[name="kategori-jlpt"]')
    .forEach((checkbox) => {
      const percentageInput =
        categoryForm.elements[`persentase-${checkbox.value}`];
      percentageInput.disabled = true;
      percentageInput.required = false;
    });
  categoryFormMessage.textContent = "";
  categoryFormMessage.className = "category-form-message";
});

categoryDialog.addEventListener("click", (event) => {
  if (event.target === categoryDialog) {
    categoryDialog.close();
  }
});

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

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedLevels = [
    ...categoryForm.querySelectorAll('input[name="kategori-jlpt"]:checked'),
  ];

  if (selectedLevels.length === 0) {
    categoryFormMessage.textContent = "Pilih minimal satu kategori JLPT.";
    categoryFormMessage.className = "category-form-message error";
    return;
  }

  const totalPercentage = selectedLevels.reduce((total, checkbox) => {
    return (
      total +
      Number(categoryForm.elements[`persentase-${checkbox.value}`].value)
    );
  }, 0);

  if (Math.abs(totalPercentage - 100) > 0.001) {
    categoryFormMessage.textContent =
      "Total persentase kategori yang dipilih harus berjumlah 100%.";
    categoryFormMessage.className = "category-form-message error";
    return;
  }

  categoryFormMessage.textContent =
    "Data valid. Penyimpanan kategori belum dihubungkan.";
  categoryFormMessage.className = "category-form-message success";
});

const assessmentDialog = document.getElementById("assessment-dialog");
const assessmentForm = document.getElementById("assessment-form");
const assessmentFormMessage = document.getElementById(
  "assessment-form-message",
);

document
  .getElementById("open-assessment-dialog")
  .addEventListener("click", () => {
    assessmentFormMessage.textContent = "";
    assessmentFormMessage.className = "category-form-message";
    assessmentDialog.showModal();
  });

document
  .getElementById("close-assessment-dialog")
  .addEventListener("click", () => {
    assessmentDialog.close();
  });

assessmentDialog.addEventListener("close", () => {
  assessmentForm.reset();
  assessmentFormMessage.textContent = "";
  assessmentFormMessage.className = "category-form-message";
});

assessmentDialog.addEventListener("click", (event) => {
  if (event.target === assessmentDialog) {
    assessmentDialog.close();
  }
});

assessmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  assessmentFormMessage.textContent =
    "Data nilai siap dikirim. Penyimpanan belum dihubungkan.";
  assessmentFormMessage.className = "category-form-message success";
});
