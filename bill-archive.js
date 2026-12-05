
/* =========================================
   ALONG DIGITAL
   PREVIOUS MONTH ARCHIVE
========================================= */

// ELEMENTS

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");


// OPEN SIDEBAR

function openSidebar() {
    sidebar.classList.add("show");
    menuBtn.innerHTML = "✕";
}


// CLOSE SIDEBAR

function closeSidebar() {
    sidebar.classList.remove("show");
    menuBtn.innerHTML = "☰";
}


// MENU BUTTON

menuBtn.addEventListener("click", function (event) {

    event.stopPropagation();

    if (sidebar.classList.contains("show")) {
        closeSidebar();
    } else {
        openSidebar();
    }

});


// OUTSIDE CLICK

document.addEventListener("click", function (event) {

    if (
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        closeSidebar();
    }

});


// ESCAPE KEY

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeSidebar();
    }

});


// NAVIGATION

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", closeSidebar);

});


console.log("P
      revious Month Archive Loaded.");
