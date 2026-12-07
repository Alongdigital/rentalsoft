"use strict";

/* SETTINGS */

const RATE_PER_UNIT = 8;
const TOTAL_UNITS = 33;

let billEntries = [];


/* UNIT LIST */

const unitList = [];

for (let i = 1; i <= 31; i++) {
    unitList.push("Room " + i);
}

unitList.push("Small Shop");
unitList.push("Third Floor");


/* GET ELEMENTS */

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");

const form = document.getElementById("electricityForm");
const billMonth = document.getElementById("billMonth");
const roomSelect = document.getElementById("room");

const currentReading = document.getElementById("currentReading");
const previousReading = document.getElementById("previousReading");

const unitsConsumed = document.getElementById("unitsConsumed");
const billAmount = document.getElementById("billAmount");

const description = document.getElementById("description");
const paymentStatus = document.getElementById("paymentStatus");

const message = document.getElementById("message");
const registerBody = document.getElementById("registerBody");

const entryCount = document.getElementById("entryCount");
const totalUnitsDisplay = document.getElementById("totalUnits");
const totalAmountDisplay = document.getElementById("totalAmount");
const paidCount = document.getElementById("paidCount");
const unpaidCount = document.getElementById("unpaidCount");

const downloadPdfBtn = document.getElementById("downloadPdfBtn");
const pdfNote = document.getElementById("pdfNote");


/* SIDEBAR */

menuBtn.addEventListener("click", function () {
    sidebar.classList.toggle("open");
});


/* LOAD DROPDOWN */

unitList.forEach(function (unit) {
    const option = document.createElement("option");
    option.value = unit;
    option.textContent = unit;
    roomSelect.appendChild(option);
});


/* MESSAGE */

function showMessage(text) {
    message.textContent = text;
}


/* CALCULATE */

function calculateBill() {
    const previous = previousReading.value;
    const current = currentReading.value;

    if (previous === "" || current === "") {
        unitsConsumed.textContent = "0";
        billAmount.textContent = "₹0";
        return;
    }

    const previousValue = Number(previous);
    const currentValue = Number(current);

    if (
        !Number.isFinite(previousValue) ||
        !Number.isFinite(currentValue) ||
        previousValue < 0 ||
        currentValue < previousValue
    ) {
        unitsConsumed.textContent = "Invalid";
        billAmount.textContent = "₹0";
        return;
    }

    const consumed = currentValue - previousValue;
    const amount = consumed * RATE_PER_UNIT;

    unitsConsumed.textContent = consumed;
    billAmount.textContent = "₹" + amount;
}

currentReading.addEventListener("input", calculateBill);
previousReading.addEventListener("input", calculateBill);


/* RESET FORM */

function resetForm() {
    form.reset();

    unitsConsumed.textContent = "0";
    billAmount.textContent = "₹0";
}


/* ADD ENTRY */

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const month = billMonth.value;
    const room = roomSelect.value;
    const previous = previousReading.value;
    const current = currentReading.value;

    if (!month) {
        showMessage("Please select bill month.");
        return;
    }

    if (!room) {
        showMessage("Please select a room or unit.");
        return;
    }

    if (previous === "" || current === "") {
        showMessage("Enter both meter readings.");
        return;
    }

    const previousValue = Number(previous);
    const currentValue = Number(current);

    if (
        !Number.isFinite(previousValue) ||
        !Number.isFinite(currentValue) ||
        previousValue < 0 ||
        currentValue < previousValue
    ) {
        showMessage("Please enter valid meter readings.");
        return;
    }

    const alreadyAdded = billEntries.some(function (entry) {
        return entry.room === room;
    });

    if (alreadyAdded) {
        showMessage("This unit is already added.");
        return;
    }

    const consumed = currentValue - previousValue;
    const amount = consumed * RATE_PER_UNIT;

    const entry = {
        room: room,
        current: currentValue,
        previous: previousValue,
        units: consumed,
        amount: amount,
        description: description.value.trim(),
        status: paymentStatus.value
    };

    billEntries.push(entry);

    billEntries.sort(function (a, b) {
        return unitList.indexOf(a.room) - unitList.indexOf(b.room);
    });

    renderRegister();
    resetForm();

    showMessage("Unit added successfully.");
});


/* RENDER REGISTER */

function renderRegister() {
    registerBody.innerHTML = "";

    if (billEntries.length === 0) {
        registerBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-row">
                    No entries added yet.
                </td>
            </tr>
        `;
    }

    billEntries.forEach(function (entry, index) {
        const row = document.createElement("tr");

        function addCell(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
            return cell;
        }

        addCell(entry.room);
        addCell(entry.current);
        addCell(entry.previous);
        addCell(entry.units);
        addCell("₹" + entry.amount);
        addCell(entry.description || "-");

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        ["No Payment", "Full Payment"].forEach(function (status) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        statusSelect.value = entry.status;

        statusSelect.addEventListener("change", function () {
            billEntries[index].status = statusSelect.value;
            updateSummary();
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.className = "remove-btn";

        removeButton.addEventListener("click", function () {
            removeEntry(index);
        });

        actionCell.appendChild(removeButton);
        row.appendChild(actionCell);

        registerBody.appendChild(row);
    });

    updateSummary();
}


/* REMOVE ENTRY */

function removeEntry(index) {
    if (!confirm("Remove this unit entry?")) {
        return;
    }

    billEntries.splice(index, 1);
    renderRegister();

    showMessage("Unit removed.");
}


/* UPDATE SUMMARY */

function updateSummary() {
    const totalUnitsValue = billEntries.reduce(function (sum, entry) {
        return sum + entry.units;
    }, 0);

    const totalAmountValue = billEntries.reduce(function (sum, entry) {
        return sum + entry.amount;
    }, 0);

    const paid = billEntries.filter(function (entry) {
        return entry.status === "Full Payment";
    }).length;

    const unpaid = billEntries.filter(function (entry) {
        return entry.status === "No Payment";
    }).length;

    totalUnitsDisplay.textContent = totalUnitsValue;
    totalAmountDisplay.textContent = "₹" + totalAmountValue;
    paidCount.textContent = paid;
    unpaidCount.textContent = unpaid;

    entryCount.textContent =
        billEntries.length + " / " + TOTAL_UNITS + " Units";

    const allAdded = billEntries.length === TOTAL_UNITS;

    downloadPdfBtn.disabled = !allAdded;

    if (allAdded) {
        pdfNote.textContent =
            "All 33 units added. Monthly PDF is ready.";
    } else {
        pdfNote.textContent =
            (TOTAL_UNITS - billEntries.length) +
            " units remaining before PDF generation.";
    }
}


/* MONTH NAME */

function getMonthName(value) {
    const parts = value.split("-");

    const date = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        1
    );

    return date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });
}


/* PDF GENERATION */

downloadPdfBtn.addEventListener("click", generatePDF);

function generatePDF() {
    if (billEntries.length !== TOTAL_UNITS) {
        alert("Please add all 33 units first.");
        return;
    }

    if (!billMonth.value) {
        alert("Please select bill month.");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library load nahi hui. Internet connection check karo.");
        return;
    }

    const jsPDF = window.jspdf.jsPDF;

    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });

    const pageWidth = 297;
    const pageHeight = 210;
    const margin = 8;

    const headers = [
        "Room",
        "Current",
        "Previous",
        "Units",
        "Payment Due",
        "Description",
        "Status"
    ];

    const widths = [25, 27, 27, 18, 28, 105, 43];

    const totalUnitsValue = billEntries.reduce(function (sum, entry) {
        return sum + entry.units;
    }, 0);

    const totalAmountValue = billEntries.reduce(function (sum, entry) {
        return sum + entry.amount;
    }, 0);

    const paid = billEntries.filter(function (entry) {
        return entry.status === "Full Payment";
    }).length;

    const unpaid = billEntries.length - paid;

    const monthText = getMonthName(billMonth.value);

    function drawHeader() {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(17);
        doc.text("ALONG DIGITAL", margin, 13);

        doc.setFontSize(10);
        doc.text("ELECTRICITY BILL REGISTER", margin, 20);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        doc.text(
            "Bill Month: " + monthText,
            pageWidth - margin,
            13,
            { align: "right" }
        );

        doc.text(
            "Rate Per Unit: Rs. 8",
            pageWidth - margin,
            20,
            { align: "right" }
        );

        doc.line(margin, 25, pageWidth - margin, 25);
    }

    function drawTableHeader(y) {
        let x = margin;
        const height = 10;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);

        headers.forEach(function (header, index) {
            doc.rect(x, y, widths[index], height);

            const lines = doc.splitTextToSize(
                header,
                widths[index] - 2
            );

            doc.text(lines, x + 1, y + 6);
            x += widths[index];
        });

        return y + height;
    }

    drawHeader();

    let y = drawTableHeader(29);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    billEntries.forEach(function (entry) {
        const values = [
            entry.room,
            String(entry.current),
            String(entry.previous),
            String(entry.units),
            "Rs. " + entry.amount,
            entry.description || "-",
            entry.status
        ];

        const wrapped = values.map(function (value, index) {
            return doc.splitTextToSize(
                String(value),
                widths[index] - 2
            );
        });

        const maxLines = Math.max.apply(
            null,
            wrapped.map(function (lines) {
                return lines.length;
            })
        );

        const rowHeight = Math.max(9, maxLines * 4 + 3);

        if (y + rowHeight > pageHeight - 15) {
            doc.addPage();
            drawHeader();
            y = drawTableHeader(29);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
        }

        let x = margin;

        widths.forEach(function (width, index) {
            doc.rect(x, y, width, rowHeight);

            doc.text(wrapped[index], x + 1, y + 4);

            x += width;
        });

        y += rowHeight;
    });

    if (y + 25 > pageHeight - 10) {
        doc.addPage();
        drawHeader();
        y = 32;
    }

    y += 8;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);

    doc.text(
        "TOTAL UNITS: " + totalUnitsValue,
        margin,
        y
    );

    doc.text(
        "TOTAL BILL: Rs. " + totalAmountValue,
        90,
        y
    );

    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text("Full Payment: " + paid, margin, y);
    doc.text("No Payment: " + unpaid, 65, y);

    const pageCount = doc.internal.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);

        doc.setFontSize(8);

        doc.text(
            "Along Digital | All Rights Reserved",
            pageWidth / 2,
            pageHeight - 6,
            { align: "center" }
        );
    }

    const filename =
        "Electricity-Bill-Register-" +
        billMonth.value +
        ".pdf";

    doc.save(filename);
}


/* INITIAL PAGE */

renderRegister();
