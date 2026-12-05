
/* =========================================
   ALONG DIGITAL
   RENT ENTRY
   GOOGLE SHEETS BACKEND
========================================= */


// =========================================
// 1. BACKEND CONFIGURATION
// =========================================

const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";


// =========================================
// 2. ELEMENTS
// =========================================

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const rentEntryForm = document.getElementById("rentEntryForm");

const roomNumber = document.getElementById("roomNumber");
const amount = document.getElementById("amount");
const paymentType = document.getElementById("paymentType");
const isPartial = document.getElementById("isPartial");

const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");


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
// 4. MESSAGE FUNCTION
// =========================================

function showMessage(message, type) {

    formMessage.textContent = message;
    formMessage.className = "form-message " + type;

}

function clearMessage() {

    formMessage.textContent = "";
    formMessage.className = "form-message";

}


// =========================================
// 5. SUBMIT RENT ENTRY
// =========================================

rentEntryForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    clearMessage();


    // Check backend URL

    if (
        !API_URL ||
        API_URL === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"
    ) {

        showMessage(
            "Backend URL abhi configure nahi hua hai.",
            "error"
        );

        return;
    }


    // Read form values

    const selectedRoom = roomNumber.value;
    const enteredAmount = Number(amount.value);
    const selectedPaymentType = paymentType.value;
    const partialPayment = isPartial.checked;


    // Validate room

    if (!selectedRoom) {

        showMessage("Please select a room.", "error");
        return;

    }


    // Validate amount

    if (
        !Number.isFinite(enteredAmount) ||
        enteredAmount <= 0
    ) {

        showMessage(
            "Please enter a valid amount.",
            "error"
        );

        return;

    }


    // Validate payment type

    if (
        selectedPaymentType !== "Online" &&
        selectedPaymentType !== "Offline"
    ) {

        showMessage(
            "Please select a payment type.",
            "error"
        );

        return;

    }


    // Prepare backend data

    const paymentData = {

        action: "addRentPayment",

        room: selectedRoom,

        amount: enteredAmount,

        paymentType: selectedPaymentType,

        isPartial: partialPayment

    };


    // Disable button while submitting

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";


    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify(paymentData)

        });


        if (!response.ok) {
            throw new Error("Server connection failed.");
        }


        const result = await response.json();


        if (result.success !== true) {

            throw new Error(
                result.message || "Payment entry failed."
            );

        }


        // Success

        showMessage(
            "Rent payment successfully saved in Google Sheets.",
            "success"
        );


        // Reset form after successful save

        rentEntryForm.reset();

        console.log("Rent payment saved:", result);


    }

    catch (error) {

        console.error("Rent Entry Error:", error);

        showMessage(
            error.message || "Unable to save payment.",
            "error"
        );

    }

    finally {

        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Entry";

    }

});


// =========================================
// 6. INITIALIZATION
// =========================================

console.log("Rent Entry Page Loaded.");

      
