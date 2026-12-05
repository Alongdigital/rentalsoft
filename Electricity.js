
/* =========================================
   ALONG DIGITAL
   RENTAL MANAGEMENT SYSTEM
   ELECTRICITY BILL MANAGER
========================================= */


// =========================================
// 1. ELEMENTS
// =========================================

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");


// =========================================
// 2. BACKEND CONFIGURATION
// =========================================

// Google Apps Script Web App URL
// Backend ready hone par URL add karna.

const API_URL = "";


// =========================================
// 3. SIDEBAR FUNCTIONS
// =========================================

function openSidebar() {

    sidebar.classList.add("show");

    menuBtn.innerHTML = "✕";

    menuBtn.setAttribute("aria-expanded", "true");

}


function closeSidebar() {

    sidebar.classList.remove("show");

    menuBtn.innerHTML = "☰";

    menuBtn.setAttribute("aria-expanded", "false");

}


menuBtn.addEventListener("click", function (event) {

    event.stopPropagation();

    if (sidebar.classList.contains("show")) {
        closeSidebar();
    } else {
        openSidebar();
    }

});


// Close sidebar outside click

document.addEventListener("click", function (event) {

    if (
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        closeSidebar();
    }

});


// Close sidebar after navigation

document.querySelectorAll(".nav-link").forEach(function (link) {

    link.addEventListener("click", closeSidebar);

});


// Close sidebar using ESC

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeSidebar();
    }

});


// =========================================
// 4. FORMAT CURRENCY
// =========================================

function formatCurrency(amount) {

    return "₹ " + Number(amount || 0).toLocaleString("en-IN");

}


// =========================================
// 5. UPDATE DASHBOARD CARDS
// =========================================

function updateElectricityDashboard(data) {

    document.getElementById("billAmount").textContent =
        formatCurrency(data.billAmount);

    document.getElementById("receivedAmount").textContent =
        formatCurrency(data.receivedAmount);

    document.getElementById("dueRooms").textContent =
        data.dueRooms ?? "--";

    document.getElementById("paidRooms").textContent =
        data.paidRooms ?? "--";

    document.getElementById("onlineReceived").textContent =
        formatCurrency(data.onlineReceived);

    document.getElementById("partialRooms").textContent =
        data.partialRooms ?? "--";

}


// =========================================
// 6. FETCH GOOGLE SHEETS DATA
// =========================================

async function loadElectricityData() {

    if (!API_URL) {
        console.log("Google Sheets backend URL is pending.");
        return;
    }

    try {

        const response = await fetch(API_URL, {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Backend connection failed.");
        }

        const data = await response.json();

        if (data.success !== true) {
            throw new Error("Invalid backend response.");
        }

        updateElectricityDashboard(data);

        console.log("Electricity data loaded successfully.");

    }

    catch (error) {

        console.error("Electricity Dashboard Error:", error);

    }

}


// =========================================
// 7. INITIALIZE
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    loadElectricityData();

    console.log("Electricity Bill Manager Loaded.");

});


// =========================================
// END OF FILE
// =========================================
