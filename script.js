
/* =====================================
   ALONG DIGITAL
   RENTAL MANAGEMENT SYSTEM
   MAIN DASHBOARD
===================================== */


// =====================================
// 1. ELEMENTS
// =====================================

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");


// =====================================
// 2. SIDEBAR NAVIGATION
// =====================================

function closeSidebar() {
    sidebar.classList.remove("show");
    menuBtn.innerHTML = "☰";
    menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.setAttribute("aria-expanded", "false");

menuBtn.addEventListener("click", function (event) {

    event.stopPropagation();

    const isOpen = sidebar.classList.toggle("show");

    menuBtn.innerHTML = isOpen ? "✕" : "☰";
    menuBtn.setAttribute("aria-expanded", isOpen);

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


const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {
        closeSidebar();
    });

});


// =====================================
// 3. GOOGLE SHEETS API CONFIGURATION
// =====================================

// Apps Script Web App URL yahan add hoga.

const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";


// =====================================
// 4. DASHBOARD DATA FETCH
// =====================================

async function loadDashboardData() {

    const total = document.getElementById("totalRooms");
    const vacant = document.getElementById("vacantRooms");
    const occupied = document.getElementById("occupiedRooms");
    const booked = document.getElementById("bookedRooms");

    // Loading state

    total.textContent = "...";
    vacant.textContent = "...";
    occupied.textContent = "...";
    booked.textContent = "...";

    try {

        if (API_URL.includes("YOUR_GOOGLE")) {
            throw new Error("Backend URL not configured");
        }

        const response = await fetch(API_URL, {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Server response error");
        }

        const data = await response.json();

        if (data.success !== true) {
            throw new Error("Invalid backend response");
        }

        // Display backend data

        total.textContent = data.totalRooms;
        vacant.textContent = data.vacantRooms;
        occupied.textContent = data.occupiedRooms;
        booked.textContent = data.bookedRooms;

        console.log("Dashboard data loaded:", data);

    }

    catch (error) {

        console.error("Dashboard Error:", error);

        total.textContent = "--";
        vacant.textContent = "--";
        occupied.textContent = "--";
        booked.textContent = "--";

    }

}


// =====================================
// 5. INITIALIZE DASHBOARD
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    loadDashboardData();

});


// =====================================
// END
// =====================================
