
/* =================================
   BILL ENTRY SYSTEM
   Along Digital
================================= */

// Electricity rate
const RATE_PER_UNIT = 8;

// Store added bills
let billList = [];


// =================================
// SIDEBAR
// =================================

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});


// =================================
// HTML ELEMENTS
// =================================

const billMonth = document.getElementById("billMonth");

const roomSelect = document.getElementById("roomSelect");

const previousReading = document.getElementById("previousReading");

const currentReading = document.getElementById("currentReading");

const totalUnits = document.getElementById("totalUnits");

const amountPayable = document.getElementById("amountPayable");

const addBillButton = document.getElementById("addBillButton");

const billTableBody = document.getElementById("billTableBody");

const billCount = document.getElementById("billCount");

const grandTotalUnits = document.getElementById("grandTotalUnits");

const grandTotalAmount = document.getElementById("grandTotalAmount");

const generateBillsButton = document.getElementById("generateBillsButton");


// =================================
// READING CALCULATION
// =================================

function calculateBill() {

    const previous = previousReading.value;
    const current = currentReading.value;

    if (previous === "" || current === "") {

        totalUnits.textContent = "0";
        amountPayable.textContent = "₹0";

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

        totalUnits.textContent = "Invalid";
        amountPayable.textContent = "₹0";

        return;
    }

    const units = currentValue - previousValue;

    const amount = units * RATE_PER_UNIT;

    totalUnits.textContent = units;

    amountPayable.textContent = "₹" + amount;

}


// =================================
// INPUT EVENTS
// =================================

previousReading.addEventListener("input", calculateBill);

currentReading.addEventListener("input", calculateBill);


// =================================
// SELECT ROOM
// =================================

roomSelect.addEventListener("change", () => {

    previousReading.value = "";

    currentReading.value = "";

    totalUnits.textContent = "0";

    amountPayable.textContent = "₹0";

});


// =================================
// ADD BILL TO LIST
// =================================

addBillButton.addEventListener("click", () => {

    const month = billMonth.value;

    const room = roomSelect.value;

    const previous = previousReading.value;

    const current = currentReading.value;


    if (!month) {
        alert("Please select bill month.");
        return;
    }

    if (!room) {
        alert("Please select room or unit.");
        return;
    }

    if (previous === "" || current === "") {
        alert("Please enter both meter readings.");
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

        alert("Please enter valid meter readings.");
        return;
    }


    const units = currentValue - previousValue;

    const amount = units * RATE_PER_UNIT;


    // Prevent duplicate unit in same month

    const alreadyExists = billList.some(bill =>
        bill.room === room && bill.month === month
    );

    if (alreadyExists) {

        alert("This unit is already added for this month.");

        return;
    }


    // Create bill object

    const bill = {

        month: month,

        room: room,

        previous: previousValue,

        current: currentValue,

        units: units,

        amount: amount

    };


    billList.push(bill);

    renderBills();

    resetForm();

});


// =================================
// RESET FORM
// =================================

function resetForm() {

    roomSelect.value = "";

    previousReading.value = "";

    currentReading.value = "";

    totalUnits.textContent = "0";

    amountPayable.textContent = "₹0";

}


// =================================
// RENDER BILL TABLE
// =================================

function renderBills() {

    billTableBody.innerHTML = "";


    if (billList.length === 0) {

        billTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No bills added yet.
                </td>
            </tr>
        `;

        generateBillsButton.disabled = true;

        updateSummary();

        return;
    }


    billList.forEach((bill, index) => {

        const row = document.createElement("tr");


        const values = [

            bill.room,

            bill.previous,

            bill.current,

            bill.units,

            "₹" + bill.amount

        ];


        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Delete button

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Remove";

        deleteButton.className = "delete-button";


        deleteButton.addEventListener("click", () => {

            removeBill(index);

        });


        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        billTableBody.appendChild(row);

    });


    generateBillsButton.disabled = false;

    updateSummary();

}


// =================================
// REMOVE BILL
// =================================

function removeBill(index) {

    billList.splice(index, 1);

    renderBills();

}


// =================================
// UPDATE SUMMARY
// =================================

function updateSummary() {

    const totalUnitsValue = billList.reduce(
        (sum, bill) => sum + bill.units,
        0
    );


    const totalAmountValue = billList.reduce(
        (sum, bill) => sum + bill.amount,
        0
    );


    grandTotalUnits.textContent = totalUnitsValue;

    grandTotalAmount.textContent = "₹" + totalAmountValue;

    billCount.textContent = billList.length + " Bills";

}


// =================================
// GENERATE MONTHLY BILLS
// =================================

generateBillsButton.addEventListener("click", () => {

    if (billList.length === 0) {

        alert("Please add bills first.");

        return;
    }


    const month = billMonth.value;


    const confirmed = confirm(

        "Generate " + billList.length +

        " electricity bills for " + month + "?"

    );


    if (!confirmed) {

        return;
    }


    // Backend will be connected later.
    // This currently does not save data permanently.

    alert(

        "Bill preview is ready.\n\n" +

        "Google Sheets backend is not connected yet."

    );

});


// =================================
// INITIAL PAGE STATE
// =================================

renderBills();
      
