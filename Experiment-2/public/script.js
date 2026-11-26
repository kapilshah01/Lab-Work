/**
 * GRAND TABLE - EXPERIMENT 2
 * Client-side script for dining hall booking and virtual arrangement.
 * Sends booking requests to Express backend (PORT 3000).
 */

// ======================================================
// GET HTML ELEMENTS
// ======================================================
const customerNameInput = document.getElementById("customerName");
const phoneInput = document.getElementById("phone");
const hallLengthInput = document.getElementById("hallLength");
const hallBreadthInput = document.getElementById("hallBreadth");
const numberOfTablesInput = document.getElementById("numberOfTables");
const chairsPerTableInput = document.getElementById("chairsPerTable");
const eventDateInput = document.getElementById("eventDate");
const tableShapeInput = document.getElementById("tableShape");
const phoneError = document.getElementById("phoneError");
const dateError = document.getElementById("dateError");

const drawButton = document.getElementById("drawButton");
const saveButton = document.getElementById("saveButton");

const floorPlan = document.getElementById("floorPlan");
const requestId = document.getElementById("requestId");
const roomSize = document.getElementById("roomSize");
const gridSize = document.getElementById("gridSize");
const tablesDrawn = document.getElementById("tablesDrawn");
const chairsProvided = document.getElementById("chairsProvided");
const fitMessage = document.getElementById("fitMessage");
const planStatus = document.getElementById("planStatus");
const topDimension = document.getElementById("topDimension");
const sideDimension = document.getElementById("sideDimension");

// State
let currentLayout = null;

// Button Events
drawButton.addEventListener("click", drawArrangement);
saveButton.addEventListener("click", saveBooking);

// ======================================================
// REAL-TIME VALIDATION LISTENERS
// ======================================================
phoneInput.addEventListener("input", () => {
    const val = phoneInput.value.trim();
    if (!val) {
        clearFieldError(phoneInput, phoneError);
        phoneInput.classList.remove("input-valid");
        return;
    }
    const err = validatePhoneNumber(val);
    if (err) {
        setFieldError(phoneInput, phoneError, err);
    } else {
        clearFieldError(phoneInput, phoneError);
    }
});

eventDateInput.addEventListener("change", () => {
    const val = eventDateInput.value.trim();
    if (!val) {
        clearFieldError(eventDateInput, dateError);
        eventDateInput.classList.remove("input-valid");
        return;
    }
    const err = validateEventDate(val);
    if (err) {
        setFieldError(eventDateInput, dateError, err);
    } else {
        clearFieldError(eventDateInput, dateError);
    }
});

// ======================================================
// HELPER: FIELD ERROR STYLING
// ======================================================
function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("active");
    }
    if (inputEl) {
        inputEl.classList.add("input-error");
        inputEl.classList.remove("input-valid");
    }
}

function clearFieldError(inputEl, errorEl) {
    if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.remove("active");
    }
    if (inputEl) {
        inputEl.classList.remove("input-error");
        inputEl.classList.add("input-valid");
    }
}

// ======================================================
// VALIDATION HELPERS
// ======================================================
function validatePhoneNumber(phone) {
    if (!phone || !phone.trim()) {
        return "Please enter the phone number.";
    }
    const clean = phone.trim();
    const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
    if (!phonePattern.test(clean)) {
        return "Please enter a valid 10-digit Indian phone number (starting with 6, 7, 8, or 9).";
    }
    return null;
}

function validateEventDate(eventDate) {
    if (!eventDate || !eventDate.trim()) {
        return "Please select the event date.";
    }
    const selectedDate = new Date(eventDate.trim() + "T00:00:00");
    if (Number.isNaN(selectedDate.getTime())) {
        return "Please enter a valid event date.";
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
        return "Event date cannot be in the past.";
    }
    return null;
}

function getRemarks() {
    const selected = document.querySelector('input[name="remarks"]:checked');
    return selected ? selected.value : "No";
}

function getInputValues() {
    return {
        customerName: customerNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        hallLength: Number(hallLengthInput.value),
        hallBreadth: Number(hallBreadthInput.value),
        numberOfTables: Number(numberOfTablesInput.value),
        chairsPerTable: Number(chairsPerTableInput.value),
        eventDate: eventDateInput.value,
        tableShape: tableShapeInput ? tableShapeInput.value : "round",
        remarks: getRemarks()
    };
}

function validateInputs(values) {
    if (!values.customerName) {
        return "Please enter the customer name.";
    }

    const phoneErrorMsg = validatePhoneNumber(values.phone);
    if (phoneErrorMsg) {
        setFieldError(phoneInput, phoneError, phoneErrorMsg);
        return phoneErrorMsg;
    } else {
        clearFieldError(phoneInput, phoneError);
    }

    if (!Number.isFinite(values.hallLength) || values.hallLength <= 0) {
        return "Please enter a valid hall length.";
    }

    if (!Number.isFinite(values.hallBreadth) || values.hallBreadth <= 0) {
        return "Please enter a valid hall breadth.";
    }

    if (!Number.isInteger(values.numberOfTables) || values.numberOfTables <= 0) {
        return "Please enter a valid number of tables.";
    }

    if (!Number.isInteger(values.chairsPerTable) || values.chairsPerTable <= 0) {
        return "Please enter a valid number of chairs per table.";
    }

    if (values.chairsPerTable > 12) {
        return "Maximum 12 chairs per table are allowed.";
    }

    const dateErrorMsg = validateEventDate(values.eventDate);
    if (dateErrorMsg) {
        setFieldError(eventDateInput, dateError, dateErrorMsg);
        return dateErrorMsg;
    } else {
        clearFieldError(eventDateInput, dateError);
    }

    return null;
}

// ======================================================
// DRAW ARRANGEMENT
// ======================================================
function drawArrangement() {
    const values = getInputValues();
    const error = validateInputs(values);

    if (error) {
        showError(error);
        return;
    }

    const totalTables = values.numberOfTables;
    const seatsPerTable = values.chairsPerTable;
    const totalChairs = totalTables * seatsPerTable;

    const columns = Math.ceil(Math.sqrt(totalTables));
    const rows = Math.ceil(totalTables / columns);

    // Update Summary
    roomSize.textContent = `${values.hallLength} × ${values.hallBreadth} ft`;
    gridSize.textContent = `${columns} cols × ${rows} rows`;
    tablesDrawn.textContent = totalTables;
    chairsProvided.textContent = totalChairs;

    topDimension.textContent = `${values.hallLength} ft`;
    sideDimension.textContent = `${values.hallBreadth} ft`;

    // Clear Canvas
    floorPlan.innerHTML = "";

    const horizontalGap = 100 / (columns + 1);
    const verticalGap = 100 / (rows + 1);

    for (let index = 0; index < totalTables; index++) {
        const row = Math.floor(index / columns);
        const column = index % columns;

        const left = horizontalGap * (column + 1);
        const top = verticalGap * (row + 1);

        createTable(index + 1, seatsPerTable, left, top, values.tableShape);
    }

    currentLayout = {
        hallLength: values.hallLength,
        hallBreadth: values.hallBreadth,
        numberOfTables: totalTables,
        chairsPerTable: seatsPerTable,
        totalChairs: totalChairs,
        tableShape: values.tableShape,
        columns: columns,
        rows: rows
    };

    fitMessage.textContent = "✓ Layout is possible. All requested tables and chairs are arranged.";
    fitMessage.className = "fit-message success";

    planStatus.textContent = "READY";
    planStatus.className = "plan-status ready";
}

// ======================================================
// CREATE TABLE ON CANVAS
// ======================================================
function createTable(tableNumber, seats, left, top, shape) {
    const group = document.createElement("div");
    group.className = "table-group";
    group.style.left = `${left}%`;
    group.style.top = `${top}%`;

    const table = document.createElement("div");
    table.className = `table ${shape || "round"}`;
    table.title = `Table ${tableNumber}: ${seats} chairs`;

    const label = document.createElement("div");
    label.className = "table-label";
    label.textContent = `T${tableNumber}`;

    const seatText = document.createElement("div");
    seatText.className = "seat-count";
    seatText.textContent = `${seats} seats`;

    table.appendChild(label);
    table.appendChild(seatText);
    group.appendChild(table);

    addChairs(group, seats, shape);
    floorPlan.appendChild(group);
}

// ======================================================
// ADD CHAIRS AROUND TABLE
// ======================================================
function addChairs(group, seats, shape) {
    const centerX = 75;
    const centerY = 75;
    const radius = shape === "rectangular" ? 64 : 58;

    for (let i = 0; i < seats; i++) {
        const angle = (360 / seats) * i - 90;
        const radians = (angle * Math.PI) / 180;

        const x = centerX + Math.cos(radians) * radius;
        const y = centerY + Math.sin(radians) * radius;

        const chair = document.createElement("div");
        chair.className = "chair";
        chair.style.left = `${x - 9}px`;
        chair.style.top = `${y - 9}px`;
        chair.title = "Chair";

        group.appendChild(chair);
    }
}

// ======================================================
// SAVE BOOKING (POST TO EXPRESS BACKEND)
// ======================================================
async function saveBooking() {
    const values = getInputValues();
    const error = validateInputs(values);

    if (error) {
        showError(error);
        return;
    }

    if (!currentLayout) {
        showError("Please click 'Draw Arrangement' before saving.");
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving to Server...";

    try {
        const bookingData = {
            customerName: values.customerName,
            phone: values.phone,
            hallLength: values.hallLength,
            hallBreadth: values.hallBreadth,
            numberOfTables: values.numberOfTables,
            chairsPerTable: values.chairsPerTable,
            eventDate: values.eventDate,
            tableShape: values.tableShape,
            remarks: values.remarks,
            layout: currentLayout
        };

        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bookingData)
        });

        const responseText = await response.text();
        let result = {};

        if (responseText.trim()) {
            try {
                result = JSON.parse(responseText);
            } catch (jsonError) {
                throw new Error("Server returned invalid JSON response.");
            }
        }

        if (!response.ok) {
            throw new Error(result.message || `Server error: ${response.status}`);
        }

        const savedBooking = result.booking;
        const assignedId = savedBooking.customerId || savedBooking.reqId;

        requestId.textContent = assignedId;
        fitMessage.textContent = `✓ Booking saved successfully to Experiment-2! Customer ID: ${assignedId}`;
        fitMessage.className = "fit-message success";

        planStatus.textContent = "SAVED";
        planStatus.className = "plan-status ready";

    } catch (error) {
        console.error("Save error:", error);
        showError(error.message || "Unable to save booking.");
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Booking to Server";
    }
}

function showError(message) {
    fitMessage.textContent = message;
    fitMessage.className = "fit-message error";
    planStatus.textContent = "ERROR";
    planStatus.className = "plan-status error";
}

function setMinimumDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    eventDateInput.min = `${year}-${month}-${day}`;
}

setMinimumDate();