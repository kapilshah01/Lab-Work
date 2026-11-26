/**
 * GRAND TABLE - EXPERIMENT 1
 * Client-side Dining Hall Table Arrangement Planner
 * Demonstrates HTML, CSS, JavaScript, DOM manipulation,
 * client-side form validation, and dynamic floor-plan rendering.
 * (No server or database required).
 */

// DOM Elements - Inputs
const customerNameInput = document.getElementById("customerName");
const phoneInput = document.getElementById("phone");
const hallLengthInput = document.getElementById("hallLength");
const hallBreadthInput = document.getElementById("hallBreadth");
const numberOfTablesInput = document.getElementById("numberOfTables");
const chairsPerTableInput = document.getElementById("chairsPerTable");
const eventDateInput = document.getElementById("eventDate");
const tableShapeInput = document.getElementById("tableShape");
const drawButton = document.getElementById("drawButton");

// DOM Elements - Error Labels
const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const lengthError = document.getElementById("lengthError");
const breadthError = document.getElementById("breadthError");
const dateError = document.getElementById("dateError");

// DOM Elements - Summary & Canvas
const roomSize = document.getElementById("roomSize");
const gridSize = document.getElementById("gridSize");
const tablesDrawn = document.getElementById("tablesDrawn");
const chairsProvided = document.getElementById("chairsProvided");
const fitMessage = document.getElementById("fitMessage");
const planStatus = document.getElementById("planStatus");
const topDimension = document.getElementById("topDimension");
const sideDimension = document.getElementById("sideDimension");
const floorPlan = document.getElementById("floorPlan");

// =========================================================
// HELPER: FIELD ERROR STYLING
// =========================================================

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

// =========================================================
// VALIDATION LOGIC
// =========================================================

function validatePhoneNumber(phone) {
    if (!phone || !phone.trim()) {
        return "Phone number is required.";
    }
    const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
    if (!phonePattern.test(phone.trim())) {
        return "Enter a valid 10-digit Indian mobile number (starts with 6-9).";
    }
    return null;
}

function validateEventDate(dateStr) {
    if (!dateStr || !dateStr.trim()) {
        return "Booking date is required.";
    }
    const selectedDate = new Date(dateStr.trim() + "T00:00:00");
    if (Number.isNaN(selectedDate.getTime())) {
        return "Enter a valid date format.";
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
        return "Booking date cannot be in the past.";
    }
    return null;
}

// Real-time listener for phone input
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

// Real-time listener for date input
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

// =========================================================
// DRAW ARRANGEMENT HANDLER
// =========================================================

drawButton.addEventListener("click", drawArrangement);

function drawArrangement() {
    const name = customerNameInput.value.trim();
    const phone = phoneInput.value.trim();
    const length = parseFloat(hallLengthInput.value);
    const breadth = parseFloat(hallBreadthInput.value);
    const tables = parseInt(numberOfTablesInput.value, 10);
    const chairs = parseInt(chairsPerTableInput.value, 10);
    const date = eventDateInput.value;
    const shape = tableShapeInput.value;

    let hasError = false;

    // Validate Customer Name
    if (!name) {
        setFieldError(customerNameInput, nameError, "Customer name is required.");
        hasError = true;
    } else {
        clearFieldError(customerNameInput, nameError);
    }

    // Validate Phone Number
    const phoneErr = validatePhoneNumber(phone);
    if (phoneErr) {
        setFieldError(phoneInput, phoneError, phoneErr);
        hasError = true;
    } else {
        clearFieldError(phoneInput, phoneError);
    }

    // Validate Hall Dimensions
    if (Number.isNaN(length) || length <= 0) {
        setFieldError(hallLengthInput, lengthError, "Length must be > 0.");
        hasError = true;
    } else {
        clearFieldError(hallLengthInput, lengthError);
    }

    if (Number.isNaN(breadth) || breadth <= 0) {
        setFieldError(hallBreadthInput, breadthError, "Breadth must be > 0.");
        hasError = true;
    } else {
        clearFieldError(hallBreadthInput, breadthError);
    }

    // Validate Tables
    if (Number.isNaN(tables) || tables <= 0) {
        alert("Number of tables must be a positive integer.");
        numberOfTablesInput.focus();
        hasError = true;
    }

    // Validate Chairs
    if (Number.isNaN(chairs) || chairs <= 0) {
        alert("Chairs per table must be a positive integer.");
        chairsPerTableInput.focus();
        hasError = true;
    }

    // Validate Date
    const dateErr = validateEventDate(date);
    if (dateErr) {
        setFieldError(eventDateInput, dateError, dateErr);
        hasError = true;
    } else {
        clearFieldError(eventDateInput, dateError);
    }

    if (hasError) {
        planStatus.textContent = "ERROR";
        planStatus.className = "plan-status error";
        fitMessage.textContent = "Please fix the form errors highlighted above before drawing.";
        fitMessage.className = "fit-message error";
        return;
    }

    // =====================================================
    // FIT & AREA CALCULATION
    // =====================================================
    const hallArea = length * breadth;
    // Standard banquet clearance requires ~40 sq ft per table setup
    const requiredArea = tables * 40;
    const totalChairs = tables * chairs;

    const columns = Math.ceil(Math.sqrt(tables));
    const rows = Math.ceil(tables / columns);

    // Update Dimension labels & summary
    topDimension.textContent = `${length} ft`;
    sideDimension.textContent = `${breadth} ft`;
    roomSize.textContent = `${length} × ${breadth} ft (${hallArea} sq ft)`;
    gridSize.textContent = `${columns} cols × ${rows} rows`;
    tablesDrawn.textContent = tables;
    chairsProvided.textContent = totalChairs;

    // Clear Canvas
    floorPlan.innerHTML = "";

    // Fit assessment
    if (requiredArea > hallArea) {
        fitMessage.textContent = `⚠️ Overcrowding Warning: Hall area (${hallArea} sq ft) is very compact for ${tables} tables (${requiredArea} sq ft needed). Arrangement might be tight.`;
        fitMessage.className = "fit-message error";
        planStatus.textContent = "TIGHT FIT";
        planStatus.className = "plan-status error";
    } else {
        fitMessage.textContent = `✓ Layout fits comfortably. All ${totalChairs} chairs and ${tables} tables arranged for ${name}.`;
        fitMessage.className = "fit-message success";
        planStatus.textContent = "READY";
        planStatus.className = "plan-status ready";
    }

    // =====================================================
    // RENDER VIRTUAL TABLES AND CHAIRS
    // =====================================================
    const colStep = 100 / (columns + 1);
    const rowStep = 100 / (rows + 1);

    for (let i = 0; i < tables; i++) {
        const r = Math.floor(i / columns);
        const c = i % columns;

        const posX = colStep * (c + 1);
        const posY = rowStep * (r + 1);

        renderTableWithChairs(i + 1, posX, posY, chairs, shape);
    }
}

function renderTableWithChairs(tableNumber, leftPercent, topPercent, chairsCount, shape) {
    const tableGroup = document.createElement("div");
    tableGroup.className = "table-group";
    tableGroup.style.left = `${leftPercent}%`;
    tableGroup.style.top = `${topPercent}%`;

    // Table Surface
    const surface = document.createElement("div");
    surface.className = `table-surface shape-${shape}`;
    surface.innerHTML = `
        <span class="table-num">T-${tableNumber}</span>
        <span class="table-chairs-count">${chairsCount} chairs</span>
    `;
    tableGroup.appendChild(surface);

    // Chairs around table
    const radius = shape === "rectangular" ? 54 : 48;
    const centerX = 70;
    const centerY = 70;

    for (let c = 0; c < chairsCount; c++) {
        const angle = (360 / chairsCount) * c - 90;
        const rad = (angle * Math.PI) / 180;
        const chairX = centerX + Math.cos(rad) * radius;
        const chairY = centerY + Math.sin(rad) * radius;

        const chair = document.createElement("div");
        chair.className = "chair-node";
        chair.style.left = `${chairX}px`;
        chair.style.top = `${chairY}px`;
        chair.title = `Table ${tableNumber} - Chair ${c + 1}`;
        tableGroup.appendChild(chair);
    }

    floorPlan.appendChild(tableGroup);
}

// Set Minimum Date to Today
function initializeMinDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    eventDateInput.min = `${yyyy}-${mm}-${dd}`;
    eventDateInput.value = `${yyyy}-${mm}-${dd}`;
}

initializeMinDate();

