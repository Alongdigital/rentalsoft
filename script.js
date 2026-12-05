
/* ==============================
   ALONG DIGITAL
   RENTAL MANAGEMENT SYSTEM
   DASHBOARD JAVASCRIPT
============================== */


// ELEMENTS
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");


// SIDEBAR TOGGLE
menuBtn.addEventListener("click", function () {

    sidebar.classList.toggle("show");

});


// CLOSE SIDEBAR ON OUTSIDE CLICK
document.addEventListener("click", function (event) {

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedMenuButton = menuBtn.contains(event.target);

    if (!clickedInsideSidebar && !clickedMenuButton) {
        sidebar.classList.remove("show");
    }

});


// CLOSE SIDEBAR AFTER NAVIGATION
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        sidebar.classList.remove("show");

    });

});


// ESCAPE KEY
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        sidebar.classList.remove("show");
    }

});


// DASHBOARD BACKEND PLACEHOLDER
// Google Apps Script integration will be added later.

console.log("Rental Management Dashboar
            d Loaded Successfully.");
