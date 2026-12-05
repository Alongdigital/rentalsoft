
/* =========================================
   CURRENT ELECTRICITY BILL
   GOOGLE SHEETS BACKEND
========================================= */


// BACKEND URL

const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";


// ELEMENTS

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const billRecords = document.getElementById("billRecords");
const recordCount = document.getElementById("recordCount");

let electricityRecords = [];


// SIDEBAR

function openSidebar() {
    sidebar.classList.add("show");
    menuBtn.innerHTML = "✕";
}

function closeSidebar() {
    sidebar.classList.remove("show");
    menuBtn.innerHTML = "☰";
}

menuBtn.addEventListener("click", function(event) {

    event.stopPropagation();

    if (sidebar.classList.contains("show")) {
        closeSidebar();
    } else {
        openSidebar();
    }

});

document.addEventListener("click", function(event) {

    if (
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        closeSidebar();
    }

});

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        closeSidebar();
    }

});

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", closeSidebar);
});


// CURRENCY

function formatCurrency(value) {
    return "₹ " + Number(value || 0).toLocaleString("en-IN");
}


// DISPLAY RECORDS

function displayRecords(records) {

    billRecords.innerHTML = "";

    recordCount.textContent =
        records.length + " Records";

    if (!records.length) {

        billRecords.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    No electricity records found.
                </td>
            </tr>
        `;

        return;
    }

    records.forEach(record => {

        const row = document.createElement("tr");

        const values = [
            record.room,
            record.currentReading,
            record.previousReading,
            record.unitsConsumed,
            formatCurrency(record.charge)
        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "--";

            if (index === 0) {
                cell.className = "room-name";
            }

            row.appendChild(cell);

        });


        // STATUS CELL

        const statusCell = document.createElement("td");

        const statusButton = document.createElement("button");

        const isPaid = record.status === "Paid";

        statusButton.textContent = isPaid ? "Paid" : "Unpaid";

        statusButton.className =
            "status-btn " +
            (isPaid ? "status-paid" : "status-unpaid");

        statusButton.type = "button";

        statusButton.addEventListener("click", function() {

            updatePaymentStatus(
                record,
                isPaid ? "Unpaid" : "Paid",
                statusButton
            );

        });

        statusCell.appendChild(statusButton);
        row.appendChild(statusCell);

        billRecords.appendChild(row);

    });

}


// LOAD BACKEND DATA

async function loadElectricityRecords() {

    if (
        !API_URL ||
        API_URL === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
    ) {

        billRecords.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    Backend URL not configured.
                </td>
            </tr>
        `;

        return;
    }

    try {

        billRecords.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    Loading electricity records...
                </td>
            </tr>
        `;

        const response = await fetch(
            API_URL + "?action=getElectricityBills",
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error("Server connection failed.");
        }

        const data = await response.json();

        if (data.success !== true) {
            throw new Error(
                data.message || "Unable to load records."
            );
        }

        electricityRecords = Array.isArray(data.records)
            ? data.records
            : [];

        displayRecords(electricityRecords);

    }

    catch (error) {

        console.error(error);

        billRecords.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    Unable to load electricity records.
                </td>
            </tr>
        `;

    }

}


// UPDATE PAYMENT STATUS

async function updatePaymentStatus(record, newStatus, button) {

    if (
        !API_URL ||
        API_URL === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
    ) {
        alert("Backend URL not configured.");
        return;
    }

    const confirmed = confirm(
        "Change payment status to " + newStatus + "?"
    );

    if (!confirmed) return;

    button.disabled = true;
    button.textContent = "Updating...";

    try {

        const payload = {

            action: "updateElectricityStatus",

            room: record.room,

            status: newStatus

        };

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify(payload)

        });

        if (!response.ok) {
            throw new Error("Server connection failed.");
        }

        const result = await response.json();

        if (result.success !== true) {
            throw new Error(
                result.message || "Status update failed."
            );
        }

        // Update screen only after backend confirms

        record.status = newStatus;

        displayRecords(electricityRecords);

    }

    catch (error) {

        alert(error.message || "Unable to update status.");

        console.error(error);

        button.disabled = false;
        button.textContent = record.status || "Unpaid";

    }

}


// INITIALIZE

document.addEventListener("DOMContentLoaded", function() {

    loadElectricityRecords();

});

      
