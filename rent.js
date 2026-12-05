
/* =========================================
   ALONG DIGITAL
   RENT MANAGEMENT SYSTEM
   GOOGLE SHEETS BACKEND
========================================= */


// =========================================
// 1. BACKEND CONFIGURATION
// =========================================

// Apna Google Apps Script Web App URL yahan add karna.

const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";


// =========================================
// 2. ELEMENTS
// =========================================

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const paidRooms = document.getElementById("paidRooms");
const rentReceived = document.getElementById("rentReceived");

const rentRecords = document.getElementById("rentRecords");
const rentSearch = document.getElementById("rentSearch");


// Store backend records
let allRentRecords = [];


// =========================================
// 3. SIDEBAR
// =========================================

function openSidebar() {

    sidebar.classList.add("show");
    menuBtn.innerHTML = "✕";

}

function closeSidebar() {

    sidebar.classList.remove("show");
    menuBtn.innerHTML = "☰";

}


menuBtn.addEventListener("click", function (event) {

    event.stopPropagation();

    if (sidebar.classList.contains("show")) {
        closeSidebar();
    } else {
        openSidebar();
    }

});


document.addEventListener("click", function (event) {

    if (
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        closeSidebar();
    }

});


document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeSidebar();
    }

});


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", closeSidebar);

});


// =========================================
// 4. CURRENCY FORMAT
// =========================================

function formatCurrency(amount) {

    return "₹ " + Number(amount || 0).toLocaleString("en-IN");

}


// =========================================
// 5. LOAD RENT STATISTICS
// =========================================

function updateRentStatistics(data) {

    paidRooms.textContent = data.paidRooms ?? 0;

    rentReceived.textContent =
        formatCurrency(data.rentReceived);

}


// =========================================
// 6. DISPLAY RENT RECORDS
// =========================================

function displayRentRecords(records) {

    rentRecords.innerHTML = "";

    if (!records || records.length === 0) {

        rentRecords.innerHTML = `
            <tr>
                <td colspan="3" class="loading-text">
                    No rent records found.
                </td>
            </tr>
        `;

        return;
    }


    records.forEach(record => {

        const row = document.createElement("tr");

        const roomCell = document.createElement("td");
        const dateCell = document.createElement("td");
        const amountCell = document.createElement("td");

        roomCell.textContent = record.room ?? "--";
        dateCell.textContent = record.date ?? "--";

        amountCell.textContent =
            formatCurrency(record.amount);

        row.appendChild(roomCell);
        row.appendChild(dateCell);
        row.appendChild(amountCell);

        rentRecords.appendChild(row);

    });

}


// =========================================
// 7. SEARCH RENT RECORDS
// =========================================

rentSearch.addEventListener("input", function () {

    const searchValue = this.value.toLowerCase().trim();

    const filteredRecords = allRentRecords.filter(record => {

        const room = String(record.room ?? "").toLowerCase();
        const date = String(record.date ?? "").toLowerCase();
        const amount = String(record.amount ?? "").toLowerCase();

        return (
            room.includes(searchValue) ||
            date.includes(searchValue) ||
            amount.includes(searchValue)
        );

    });

    displayRentRecords(filteredRecords);

});


// =========================================
// 8. FETCH GOOGLE SHEETS DATA
// =========================================

async function loadRentData() {

    if (
        !API_URL ||
        API_URL === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
    ) {

        rentRecords.innerHTML = `
            <tr>
                <td colspan="3" class="loading-text">
                    Backend URL not configured.
                </td>
            </tr>
        `;

        console.log("Add Google Apps Script URL first.");

        return;
    }


    try {

        rentRecords.innerHTML = `
            <tr>
                <td colspan="3" class="loading-text">
                    Loading rent records...
                </td>
            </tr>
        `;


        const response = await fetch(
            API_URL + "?action=getRentDashboard",
            {
                method: "GET",
                cache: "no-store"
            }
        );


        if (!response.ok) {
            throw new Error("Backend connection failed.");
        }


        const data = await response.json();


        if (data.success !== true) {
            throw new Error(
                data.message || "Unable to load rent data."
            );
        }


        // Update statistics
        updateRentStatistics(data);


        // Save backend records
        allRentRecords = Array.isArray(data.records)
            ? data.records
            : [];


        // Display records
        displayRentRecords(allRentRecords);


        console.log("Rent data loaded successfully.");

    }

    catch (error) {

        console.error("Rent Backend Error:", error);

        rentRecords.innerHTML = `
            <tr>
                <td colspan="3" class="loading-text">
                    Unable to load rent records.
                </td>
            </tr>
        `;

    }

}


// =========================================
// 9. INITIALIZE
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    loadRentData();

});


// =========================================
// END
// =========================================
                                       
