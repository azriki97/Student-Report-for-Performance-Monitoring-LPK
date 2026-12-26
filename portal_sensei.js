(() => {
    const tableBody = document.querySelector(".data-siswa tbody");
    const studentDialog = document.querySelector(".student-dialog");
    const studentForm = document.getElementById("student-form");
    const studentDialogTitle = document.getElementById("student-dialog-title");
    const addStudentButton = document.querySelector(".add-student-button");
    const csvExportButton = document.querySelector(".csv-export-button");
    const messageDialog = document.querySelector(".message-dialog");
    const messageForm = document.getElementById("message-form");
    const messageSubject = document.getElementById("message-subject");
    const messageNotice = document.querySelector(".message-notice");
    const studentFields = {
        name: document.getElementById("student-name"),
        status: document.getElementById("student-status"),
        session: document.getElementById("student-session"),
        role: document.getElementById("student-role"),
        occupation: document.getElementById("student-occupation")
    };
    let editingRow = null;
    let studentDialogReturnFocus = addStudentButton;
    let messageDialogReturnFocus = null;

    function createIcon(pathData) {
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("aria-hidden", "true");
        icon.setAttribute("viewBox", "0 0 24 24");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathData);
        icon.append(path);
        return icon;
    }

    function createActionButton(label, className, studentName, iconPath) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `action-button ${className}`;
        button.setAttribute("aria-label", `${label} ${studentName}`);
        button.append(createIcon(iconPath));
        const text = document.createElement("span");
        text.textContent = label;
        button.append(text);
        return button;
    }

    function createStatusPill(status) {
        const pill = document.createElement("span");
        pill.className = `status-pill status-${status.toLowerCase()}`;
        pill.textContent = status;
        return pill;
    }

    function createStudentRow(student, number) {
        const row = document.createElement("tr");
        const numberCell = document.createElement("td");
        numberCell.textContent = String(number);
        row.append(numberCell);

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;
        row.append(nameCell);

        const statusCell = document.createElement("td");
        statusCell.append(createStatusPill(student.status));
        row.append(statusCell);

        [student.session, student.role, student.occupation].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "student-actions";
        actions.append(
            createActionButton("Edit", "edit-button", student.name, "M12 20h9m-4.5-16.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"),
            createActionButton("Hapus", "delete-button", student.name, "M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v5m4-5v5")
        );
        actionsCell.append(actions);
        row.append(actionsCell);
        return row;
    }

    function readStudentFromRow(row) {
        const cells = row.cells;
        return {
            name: cells[1].textContent.trim(),
            status: cells[2].textContent.trim(),
            session: cells[3].textContent.trim(),
            role: cells[4].textContent.trim(),
            occupation: cells[5].textContent.trim()
        };
    }

    function refreshRowNumbers() {
        Array.from(tableBody.rows).forEach((row, index) => {
            row.cells[0].textContent = String(index + 1);
        });
    }

    const initialStudents = Array.from(tableBody.rows, readStudentFromRow);
    tableBody.replaceChildren(...initialStudents.map((student, index) => createStudentRow(student, index + 1)));

    const messageNames = document.querySelectorAll(".message .content-message td");
    messageNames.forEach(cell => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "message-open";
        button.textContent = cell.textContent.trim();
        button.setAttribute("aria-label", `Buat pesan untuk ${button.textContent}`);
        cell.replaceChildren(button);
    });

    function openStudentDialog(row, opener) {
        editingRow = row;
        studentDialogReturnFocus = opener;
        studentForm.reset();
        studentDialogTitle.textContent = row ? "Edit Data Siswa" : "Tambah Data Siswa";

        if (row) {
            const student = readStudentFromRow(row);
            Object.keys(studentFields).forEach(key => {
                studentFields[key].value = student[key];
            });
        }

        studentDialog.showModal();
        studentFields.name.focus();
    }

    document.querySelector(".data-siswa tbody").addEventListener("click", event => {
        const action = event.target.closest(".action-button");
        if (!action) {
            return;
        }

        const row = action.closest("tr");
        if (action.classList.contains("edit-button")) {
            openStudentDialog(row, action);
        } else if (action.classList.contains("delete-button")
            && window.confirm(`Hapus data ${readStudentFromRow(row).name}?`)) {
            row.remove();
            refreshRowNumbers();
        }
    });

    addStudentButton.addEventListener("click", () => {
        openStudentDialog(null, addStudentButton);
    });

    studentForm.querySelector(".dialog-close").addEventListener("click", () => {
        studentDialog.close();
    });

    studentDialog.addEventListener("close", () => {
        studentDialogReturnFocus.focus();
        editingRow = null;
    });

    studentForm.addEventListener("submit", event => {
        event.preventDefault();
        const student = Object.fromEntries(
            Object.entries(studentFields).map(([key, field]) => [key, field.value.trim()])
        );

        if (editingRow) {
            editingRow.cells[1].textContent = student.name;
            editingRow.cells[2].replaceChildren(createStatusPill(student.status));
            editingRow.cells[3].textContent = student.session;
            editingRow.cells[4].textContent = student.role;
            editingRow.cells[5].textContent = student.occupation;
            editingRow.querySelector(".edit-button").setAttribute("aria-label", `Edit ${student.name}`);
            editingRow.querySelector(".delete-button").setAttribute("aria-label", `Hapus ${student.name}`);
        } else {
            tableBody.append(createStudentRow(student, tableBody.rows.length + 1));
        }

        studentDialog.close();
    });

    function makeSpreadsheetSafe(value) {
        const text = String(value);
        return /^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    }

    function toCsvCell(value) {
        return `"${makeSpreadsheetSafe(value).replace(/"/g, '""')}"`;
    }

    csvExportButton.addEventListener("click", () => {
        const headers = Array.from(document.querySelectorAll(".data-siswa thead th"))
            .slice(0, 6)
            .map(header => header.textContent.trim());
        const rows = Array.from(tableBody.rows, row =>
            Array.from(row.cells)
                .slice(0, 6)
                .map(cell => cell.textContent.trim())
        );
        const csv = [headers, ...rows]
            .map(row => row.map(toCsvCell).join(","))
            .join("\r\n");
        const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
        const downloadUrl = URL.createObjectURL(file);
        const downloadLink = document.createElement("a");
        downloadLink.href = downloadUrl;
        downloadLink.download = "data-siswa.csv";
        document.body.append(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    });

    document.querySelector(".message tbody").addEventListener("click", event => {
        const opener = event.target.closest(".message-open");
        if (!opener) {
            return;
        }

        messageDialogReturnFocus = opener;
        messageForm.reset();
        messageNotice.textContent = "";
        messageSubject.value = `Pesan untuk ${opener.textContent.trim()}`;
        messageDialog.showModal();
        messageSubject.focus();
    });

    messageForm.querySelector(".dialog-close").addEventListener("click", () => {
        messageDialog.close();
    });

    messageDialog.addEventListener("close", () => {
        if (messageDialogReturnFocus && messageDialogReturnFocus.isConnected) {
            messageDialogReturnFocus.focus();
        }
    });

    messageForm.addEventListener("submit", event => {
        event.preventDefault();
        messageNotice.textContent = "Pesan belum dikirim karena halaman ini belum terhubung ke layanan pengiriman.";
    });
})();
