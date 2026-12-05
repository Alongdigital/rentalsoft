
/* =========================================
   ALONG DIGITAL
   ELECTRICITY ENTRY
========================================= */

// BACKEND URL - connect later
const API_URL = "";

// FIXED ELECTRICITY RATE
const RATE_PER_UNIT = 8;

// ELEMENTS
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const form = document.getElementById("electricityForm");
const room = document.getElementById("room");
const currentReading = document.getElementById("currentReading");
const previousReading = document.getElementById("previousReading");

const unitsDisplay = document.getElementById("unitsConsumed");
const amountDisplay = document.getElementById("billAmount");

const saveBtn = document.getElementById("saveBtn");
const message = document.getElementById("message");
const readingInfo = document.getElementById("readingInfo");


// CREATE ROOM OPTIONS
for (let i = 1; i <= 31; i++) {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = "Room " + i;
    room.appendChild(option);
}

[
    { value: "Small Shop", label: "Small Shop" },
    { value: "Third Floor", label: "Third Floor" }
].forEach(item => {
    const option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label;
    room.appendChild(option);
});


// SIDEBAR
function closeSidebar() {
    sidebar.classList.remove("show");
    menuBtn.textContent = "☰";
}

menuBtn.addEventListener("click", function(event) {
    event.stopPropagation();

    const isOpen = sidebar.classList.toggle("show");
    menuBtn.textContent = isOpen ? "✕" : "☰";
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
    if (event.key === "Escape") closeSidebar();
});

document.querySelectorAll(".sidebar a").forEach(link => {
    link.addEventListener("click", closeSidebar);
});


// CALCULATE BILL
function calculateBill() {

    const current = Number(currentReading.value);
    const previous = Number(previousReading.value);

    if (
        currentReading.value === "" ||
        previousReading.value === "" ||
        !Number.isFinite(current) ||
        !Number.isFinite(previous) ||
        current < previous ||
        current < 0 ||
        previous < 0
    ) {
        unitsDisplay.textContent = "--";
        amountDisplay.textContent = "₹0";
        return null;
    }

    const units = current - previous;
    const amount = units * RATE_PER_UNIT;

    unitsDisplay.textContent = units.toLocaleString("en-IN");
    amountDisplay.textContent = "₹" + amount.toLocaleString("en-IN");

    return { units, amount };
}

currentReading.addEventListener("input", calculateBill);
previousReading.addEventListener("input", calculateBill);


// FETCH PREVIOUS READING
// Backend action will be connected later.
room.addEventListener("change", async function() {

    previousReading.value = "";
    currentReading.value = "";
    readingInfo.textContent =
        "Previous reading backend se connect hone ke baad automatically aayegi.";

    calculateBill();

    if (!room.value || !API_URL) return;

    try {
        const url = new URL(API_URL);
        url.searchParams.set("action", "getPreviousReading");
        url.searchParams.set("room", room.value);

        const response = await fetch(url);
        const result = await response.json();

        if (result.success && result.previousReading !== undefined) {
            previousReading.value = result.previousReading;
            readingInfo.textContent = "Previous reading loaded from Google Sheets.";
            calculateBill();
        }
    } catch (error) {
        console.error("Previous reading error:", error);
        readingInfo.textContent = "Previous reading load nahi ho saki.";
    }
});


// SAVE ENTRY
form.addEventListener("submit", async function(event) {

    event.preventDefault();
    message.textContent = "";
    message.className = "message";

    if (!room.value) {
        message.textContent = "Please select a room.";
        message.classList.add("error");
        return;
    }

    const calculation = calculateBill();

    if (!calculation) {
        message.textContent = "Please enter valid meter readings. Current reading previous reading se kam nahi ho sakti.";
        message.classList.add("error");
        return;
    }

    if (!API_URL) {
        message.textContent =
            "Calculation ready hai. Google Sheets backend abhi connect nahi hua, isliye entry save nahi hui.";
        message.classList.add("error");
        return;
    }

    const payload = {
        action: "addElectricityBill",
        room: room.value,
        currentReading: Number(currentReading.value),
        previousReading: Number(previousReading.value),
        unitsConsumed: calculation.units,
        ratePerUnit: RATE_PER_UNIT,
        charge: calculation.amount,
        status: "Unpaid"
    };

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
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

        if (!result.success) {
            throw new Error(result.message || "Entry save nahi hui.");
        }

        message.textContent = "Electricity bill successfully saved!";
        message.classList.add("success");

        form.reset();
        unitsDisplay.textContent = "--";
        amountDisplay.textContent = "₹0";

    } catch (error) {
        message.textContent = error.message;
        message.classList.add("error");
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Electricity Entry";
    }
});

console.log("Electricity Entry Page Ready.");
      
