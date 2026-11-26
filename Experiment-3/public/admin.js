/**
 * GRAND TABLE - EXPERIMENT 3 ADMIN PANEL SCRIPT
 * Manages administrative operations on Experiment-3/data/admin-bookings.json.
 * Features:
 * - Independent storage operations (Experiment-2 is strictly untouched)
 * - Dashboard metrics
 * - Real-time search
 * - View details (standard + arbitrary dynamic custom keys)
 * - Edit standard fields + add/edit/delete dynamic custom fields
 * - Delete booking from admin copy
 * - Import new bookings from Experiment-2 without overwriting modified records
 */

// Global state
let allBookings = [];
let currentFilter = "";
let currentEditingCustomFields = {};
let currentDeletedCustomKeys = [];

// Standard reserved keys that belong to the base system schema
const STANDARD_KEYS = new Set([
    "customerId",
    "reqId",
    "id",
    "customerName",
    "username",
    "name",
    "phone",
    "hallDimension",
    "hallLength",
    "hallBreadth",
    "tables",
    "numberOfTables",
    "chairs",
    "chairsPerTable",
    "totalChairs",
    "eventDate",
    "tableShape",
    "tableSize",
    "remarks",
    "layout",
    "editCount",
    "createdAt",
    "updatedAt"
]);

// DOM Elements - Metrics
const totalBookingsEl = document.getElementById("totalBookings");
const todayBookingsEl = document.getElementById("todayBookings");
const totalTablesEl = document.getElementById("totalTables");
const totalChairsEl = document.getElementById("totalChairs");
const recordCountBadge = document.getElementById("recordCountBadge");

// DOM Elements - Table & Controls
const bookingsTableBody = document.getElementById("bookingsTableBody");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const importBtn = document.getElementById("importBtn");
const refreshBtn = document.getElementById("refreshBtn");
const alertBanner = document.getElementById("alertBanner");
const addNewBookingBtn = document.getElementById("addNewBookingBtn");

// DOM Elements - Add Modal (Exp-3 JSON)
const addBookingModal = document.getElementById("addBookingModal");
const addBookingForm = document.getElementById("addBookingForm");
const closeAddModalBtn = document.getElementById("closeAddModalBtn");
const cancelAddBtn = document.getElementById("cancelAddBtn");
const addCustomerName = document.getElementById("addCustomerName");
const addPhone = document.getElementById("addPhone");
const addHallLength = document.getElementById("addHallLength");
const addHallBreadth = document.getElementById("addHallBreadth");
const addNumberOfTables = document.getElementById("addNumberOfTables");
const addChairsPerTable = document.getElementById("addChairsPerTable");
const addEventDate = document.getElementById("addEventDate");
const addTableShape = document.getElementById("addTableShape");
const addRemarks = document.getElementById("addRemarks");

// DOM Elements - Edit Modal
const editModal = document.getElementById("editModal");
const editBookingForm = document.getElementById("editBookingForm");
const closeEditModalBtn = document.getElementById("closeEditModalBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const saveEditBtn = document.getElementById("saveEditBtn");

// Edit Standard Inputs
const editCustomerId = document.getElementById("editCustomerId");
const editCustomerName = document.getElementById("editCustomerName");
const editPhone = document.getElementById("editPhone");
const editHallLength = document.getElementById("editHallLength");
const editHallBreadth = document.getElementById("editHallBreadth");
const editNumberOfTables = document.getElementById("editNumberOfTables");
const editChairsPerTable = document.getElementById("editChairsPerTable");
const editEventDate = document.getElementById("editEventDate");
const editTableShape = document.getElementById("editTableShape");
const editRemarks = document.getElementById("editRemarks");

// Dynamic Fields Controls
const newFieldKeyInput = document.getElementById("newFieldKey");
const newFieldValueInput = document.getElementById("newFieldValue");
const addFieldBtn = document.getElementById("addFieldBtn");
const customFieldsContainer = document.getElementById("customFieldsContainer");

// DOM Elements - View Modal
const viewModal = document.getElementById("viewModal");
const closeViewModalBtn = document.getElementById("closeViewModalBtn");
const closeViewBtn = document.getElementById("closeViewBtn");
const viewDetailsContainer = document.getElementById("viewDetailsContainer");
const viewCustomFieldsContainer = document.getElementById("viewCustomFieldsContainer");
const layoutDetailsContainer = document.getElementById("layoutDetailsContainer");

// DOM Elements - Edit Count Modal
const editCountModal = document.getElementById("editCountModal");
const closeEditCountModalBtn = document.getElementById("closeEditCountModalBtn");
const closeEditCountBtn = document.getElementById("closeEditCountBtn");
const modalEditCountNumber = document.getElementById("modalEditCountNumber");
const modalEditCountName = document.getElementById("modalEditCountName");
const modalEditCountId = document.getElementById("modalEditCountId");
const modalEditCountTotal = document.getElementById("modalEditCountTotal");

// DOM Elements - Thank You Modal
const thankYouModal = document.getElementById("thankYouModal");
const thankYouMessageText = document.getElementById("thankYouMessageText");
const closeThankYouBtn = document.getElementById("closeThankYouBtn");

// =========================================================
// HELPER: DATA PARSING & FORMATTING
// =========================================================

function getCustomerId(booking) {
    return booking.customerId || booking.reqId || booking.id || "N/A";
}

function getEditCount(booking) {
    return typeof booking.editCount === "number" && !Number.isNaN(booking.editCount)
        ? booking.editCount
        : 0;
}

function getTableCount(booking) {
    const val = booking.tables !== undefined ? booking.tables : booking.numberOfTables;
    return parseInt(val, 10) || 0;
}

function getChairCount(booking) {
    const val = booking.chairsPerTable !== undefined ? booking.chairsPerTable : booking.chairs;
    return parseInt(val, 10) || 0;
}

function getTotalChairs(booking) {
    if (booking.totalChairs !== undefined && !Number.isNaN(Number(booking.totalChairs))) {
        return Number(booking.totalChairs);
    }
    return getTableCount(booking) * getChairCount(booking);
}

function getTableShape(booking) {
    return booking.tableShape || booking.tableSize || "round";
}

function parseDimensions(booking) {
    if (typeof booking.hallDimension === "object" && booking.hallDimension !== null) {
        return {
            length: booking.hallDimension.length || 0,
            breadth: booking.hallDimension.breadth || 0,
            text: `${booking.hallDimension.length || 0} × ${booking.hallDimension.breadth || 0} ft`
        };
    }
    if (typeof booking.hallDimension === "string") {
        const match = booking.hallDimension.match(/(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)/);
        if (match) {
            return {
                length: parseFloat(match[1]),
                breadth: parseFloat(match[2]),
                text: booking.hallDimension
            };
        }
        return { length: 0, breadth: 0, text: booking.hallDimension };
    }
    return { length: 30, breadth: 20, text: "30 × 20 ft" };
}

function formatDate(dateStr) {
    if (!dateStr) return "-";
    try {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    } catch {
        return dateStr;
    }
}

function formatDateTime(dateStr) {
    if (!dateStr) return "-";
    try {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        return d.toLocaleString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch {
        return dateStr;
    }
}

function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showAlert(message, type = "success") {
    alertBanner.textContent = message;
    alertBanner.className = `alert-banner ${type}`;
    alertBanner.classList.remove("hidden");

    setTimeout(() => {
        alertBanner.classList.add("hidden");
    }, 5000);
}

// Extract dynamic custom fields from a booking object
function extractCustomFields(booking) {
    const customFields = {};
    for (const [key, value] of Object.entries(booking)) {
        if (!STANDARD_KEYS.has(key)) {
            customFields[key] = value;
        }
    }
    return customFields;
}

// =========================================================
// API: FETCH BOOKINGS (GET /api/bookings)
// =========================================================

async function fetchBookings() {
    try {
        bookingsTableBody.innerHTML = `
            <tr>
                <td colspan="12" class="loading-state">Loading registrations from admin-bookings.json...</td>
            </tr>
        `;

        const response = await fetch("/api/bookings");
        if (!response.ok) {
            throw new Error(`Failed to load bookings (Status ${response.status})`);
        }

        const data = await response.json();
        allBookings = Array.isArray(data) ? data : data.bookings || [];

        updateDashboardMetrics(allBookings);
        applyFilterAndRender();
    } catch (error) {
        console.error("Error loading bookings:", error);
        showAlert(error.message, "error");
        bookingsTableBody.innerHTML = `
            <tr>
                <td colspan="12" class="empty-state">
                    ⚠️ Error loading registrations: ${escapeHtml(error.message)}
                </td>
            </tr>
        `;
    }
}

// =========================================================
// DASHBOARD METRICS CALCULATION
// =========================================================

function updateDashboardMetrics(bookings) {
    const totalCount = bookings.length;
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    let todayCount = 0;
    let tablesSum = 0;
    let chairsSum = 0;

    bookings.forEach((b) => {
        if (b.eventDate) {
            const dateStr = String(b.eventDate).split("T")[0];
            if (dateStr === todayStr) {
                todayCount++;
            }
        }
        tablesSum += getTableCount(b);
        chairsSum += getTotalChairs(b);
    });

    totalBookingsEl.textContent = totalCount;
    todayBookingsEl.textContent = todayCount;
    totalTablesEl.textContent = tablesSum;
    totalChairsEl.textContent = chairsSum;
}

// =========================================================
// RENDER TABLE WITH DYNAMIC CUSTOM FIELDS
// =========================================================

function applyFilterAndRender() {
    const term = currentFilter.trim().toLowerCase();

    let filtered = allBookings;
    if (term) {
        filtered = allBookings.filter((b) => {
            const id = String(getCustomerId(b)).toLowerCase();
            const name = String(b.customerName || "").toLowerCase();
            const phone = String(b.phone || "").toLowerCase();
            return id.includes(term) || name.includes(term) || phone.includes(term);
        });
    }

    renderTable(filtered);
}

function renderTable(bookings) {
    recordCountBadge.textContent = `${bookings.length} of ${allBookings.length} records`;

    if (bookings.length === 0) {
        bookingsTableBody.innerHTML = `
            <tr>
                <td colspan="13" class="empty-state">
                    ${currentFilter ? "No registrations matched your search." : "No bookings found in Experiment-3 admin-bookings.json."}
                </td>
            </tr>
        `;
        return;
    }

    bookingsTableBody.innerHTML = bookings
        .map((booking) => {
            const custId = getCustomerId(booking);
            const dim = parseDimensions(booking);
            const shape = getTableShape(booking).toLowerCase();
            const remarks = String(booking.remarks || "No").trim();
            const remarksClass = remarks.toLowerCase() === "yes" ? "tag-yes" : "tag-no";

            let shapeClass = "tag-round";
            if (shape.includes("rect")) shapeClass = "tag-rectangular";
            if (shape.includes("square")) shapeClass = "tag-square";

            // Render custom field pills
            const customFields = extractCustomFields(booking);
            const customKeys = Object.keys(customFields);
            let customFieldsHtml = `<span style="color:#666;">None</span>`;

            if (customKeys.length > 0) {
                customFieldsHtml = `
                    <div class="custom-tags-container">
                        ${customKeys.map((k) => `<span class="custom-field-pill">${escapeHtml(k)}: ${escapeHtml(customFields[k])}</span>`).join("")}
                    </div>
                `;
            }

            return `
                <tr>
                    <td class="cell-id">${escapeHtml(custId)}</td>
                    <td><strong>${escapeHtml(booking.customerName || "-")}</strong></td>
                    <td>${escapeHtml(booking.phone || "-")}</td>
                    <td>${escapeHtml(dim.text)}</td>
                    <td>${getTableCount(booking)}</td>
                    <td>${getChairCount(booking)}</td>
                    <td>${formatDate(booking.eventDate)}</td>
                    <td><span class="cell-tag ${remarksClass}">${escapeHtml(remarks)}</span></td>
                    <td><span class="cell-tag ${shapeClass}">${escapeHtml(shape)}</span></td>
                    <td><span class="badge-edit-count" title="Total Successful Profile Edits">${getEditCount(booking)}</span></td>
                    <td>${customFieldsHtml}</td>
                    <td>${formatDateTime(booking.createdAt)}</td>
                    <td class="actions-col">
                        <button type="button" class="btn btn-action btn-view" onclick="openViewModal('${escapeHtml(custId)}')">VIEW</button>
                        <button type="button" class="btn btn-action btn-edit" onclick="openEditModal('${escapeHtml(custId)}')">EDIT</button>
                        <button type="button" class="btn btn-action btn-count" onclick="openEditCountModal('${escapeHtml(custId)}')" title="View profile edit count and history">EDIT COUNT</button>
                        <button type="button" class="btn btn-action btn-delete" onclick="handleDeleteBooking('${escapeHtml(custId)}')">DELETE</button>
                    </td>
                </tr>
            `;
        })
        .join("");
}

// =========================================================
// SEARCH, CLEAR, REFRESH, & IMPORT ACTIONS
// =========================================================

searchBtn.addEventListener("click", () => {
    currentFilter = searchInput.value;
    applyFilterAndRender();
});

searchInput.addEventListener("input", () => {
    currentFilter = searchInput.value;
    applyFilterAndRender();
});

searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        currentFilter = searchInput.value;
        applyFilterAndRender();
    }
});

clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    currentFilter = "";
    applyFilterAndRender();
});

refreshBtn.addEventListener("click", () => {
    fetchBookings();
    showAlert("Data reloaded from Experiment-3 admin-bookings.json.", "success");
});

// IMPORT NEW BOOKINGS (Source: Experiment-2 -> Target: Experiment-3)
importBtn.addEventListener("click", async () => {
    importBtn.disabled = true;
    importBtn.textContent = "Importing...";

    try {
        const response = await fetch("/api/bookings/import", {
            method: "POST"
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to import bookings.");
        }

        showAlert(result.message, result.importedCount > 0 ? "success" : "info");
        await fetchBookings();
    } catch (err) {
        console.error("Import error:", err);
        showAlert(err.message, "error");
    } finally {
        importBtn.disabled = false;
        importBtn.innerHTML = `<span>📥</span> Import New Bookings`;
    }
});

// =========================================================
// MODAL: VIEW DETAILS (STANDARD + ARBITRARY CUSTOM FIELDS)
// =========================================================

window.openViewModal = function (customerId) {
    const booking = allBookings.find((b) => getCustomerId(b).toLowerCase() === customerId.toLowerCase());
    if (!booking) {
        showAlert("Booking details could not be found.", "error");
        return;
    }

    const dim = parseDimensions(booking);
    const shape = getTableShape(booking);
    const totalChairs = getTotalChairs(booking);

    // 1. Standard Details
    viewDetailsContainer.innerHTML = `
        <div class="detail-item">
            <div class="label">Customer ID</div>
            <div class="value cell-id">${escapeHtml(getCustomerId(booking))}</div>
        </div>
        <div class="detail-item">
            <div class="label">Customer Name</div>
            <div class="value">${escapeHtml(booking.customerName || "-")}</div>
        </div>
        <div class="detail-item">
            <div class="label">Phone Number</div>
            <div class="value">${escapeHtml(booking.phone || "-")}</div>
        </div>
        <div class="detail-item">
            <div class="label">Event / Booking Date</div>
            <div class="value">${formatDate(booking.eventDate)}</div>
        </div>
        <div class="detail-item">
            <div class="label">Hall Dimensions</div>
            <div class="value">${escapeHtml(dim.text)}</div>
        </div>
        <div class="detail-item">
            <div class="label">Table Shape</div>
            <div class="value" style="text-transform: capitalize;">${escapeHtml(shape)}</div>
        </div>
        <div class="detail-item">
            <div class="label">Number of Tables</div>
            <div class="value">${getTableCount(booking)} tables</div>
        </div>
        <div class="detail-item">
            <div class="label">Chairs Per Table</div>
            <div class="value">${getChairCount(booking)} chairs</div>
        </div>
        <div class="detail-item">
            <div class="label">Total Chairs</div>
            <div class="value">${totalChairs} chairs</div>
        </div>
        <div class="detail-item">
            <div class="label">Remarks</div>
            <div class="value">${escapeHtml(booking.remarks || "No")}</div>
        </div>
        <div class="detail-item">
            <div class="label">Registration Created At</div>
            <div class="value">${formatDateTime(booking.createdAt)}</div>
        </div>
        <div class="detail-item">
            <div class="label">Last Modified At</div>
            <div class="value">${formatDateTime(booking.updatedAt)}</div>
        </div>
        <div class="detail-item">
            <div class="label">Total Profile Edits</div>
            <div class="value" style="color: var(--accent-gold); font-weight: 700;">${getEditCount(booking)}</div>
        </div>
    `;

    // 2. Dynamic Custom Fields
    const customFields = extractCustomFields(booking);
    const customKeys = Object.keys(customFields);

    if (customKeys.length === 0) {
        viewCustomFieldsContainer.innerHTML = `
            <div class="detail-item" style="grid-column: span 2;">
                <div class="value" style="color: #777; font-style: italic;">No custom fields added yet. (Click EDIT to add custom fields).</div>
            </div>
        `;
    } else {
        viewCustomFieldsContainer.innerHTML = customKeys
            .map((key) => `
                <div class="detail-item">
                    <div class="label">${escapeHtml(key)}</div>
                    <div class="value" style="color: var(--accent-gold);">${escapeHtml(String(customFields[key]))}</div>
                </div>
            `)
            .join("");
    }

    // 3. Layout Data
    if (booking.layout && Object.keys(booking.layout).length > 0) {
        layoutDetailsContainer.textContent = JSON.stringify(booking.layout, null, 2);
    } else {
        layoutDetailsContainer.textContent = "No visual arrangement layout data present for this booking.";
    }

    viewModal.classList.remove("hidden");
};

function closeViewModal() {
    viewModal.classList.add("hidden");
}
closeViewModalBtn.addEventListener("click", closeViewModal);
closeViewBtn.addEventListener("click", closeViewModal);

// =========================================================
// MODAL: EDIT COUNT / PROFILE EDIT HISTORY
// =========================================================

window.openEditCountModal = function (customerId) {
    const booking = allBookings.find((b) => getCustomerId(b).toLowerCase() === customerId.toLowerCase());
    if (!booking) {
        showAlert("Booking could not be found.", "error");
        return;
    }

    const count = getEditCount(booking);
    const name = booking.customerName || "-";
    const id = getCustomerId(booking);

    modalEditCountNumber.textContent = count;
    modalEditCountName.textContent = name;
    modalEditCountId.textContent = id;
    modalEditCountTotal.textContent = count;

    editCountModal.classList.remove("hidden");
};

function closeEditCountModal() {
    editCountModal.classList.add("hidden");
}
if (closeEditCountModalBtn) closeEditCountModalBtn.addEventListener("click", closeEditCountModal);
if (closeEditCountBtn) closeEditCountBtn.addEventListener("click", closeEditCountModal);

// =========================================================
// MODAL: PERSONALIZED THANK-YOU
// =========================================================

function showThankYouModal(customerName) {
    thankYouMessageText.textContent = `Thank you, ${customerName}! Your profile has been updated successfully.`;
    thankYouModal.classList.remove("hidden");
}

function closeThankYouModal() {
    thankYouModal.classList.add("hidden");
}
if (closeThankYouBtn) closeThankYouBtn.addEventListener("click", closeThankYouModal);

// =========================================================
// MODAL: EDIT & MANAGE ARBITRARY DYNAMIC CUSTOM FIELDS
// =========================================================

window.openEditModal = function (customerId) {
    const booking = allBookings.find((b) => getCustomerId(b).toLowerCase() === customerId.toLowerCase());
    if (!booking) {
        showAlert("Booking could not be found for editing.", "error");
        return;
    }

    const dim = parseDimensions(booking);

    // Standard fields
    editCustomerId.value = getCustomerId(booking);
    editCustomerName.value = booking.customerName || "";
    editPhone.value = booking.phone || "";
    editHallLength.value = dim.length > 0 ? dim.length : 30;
    editHallBreadth.value = dim.breadth > 0 ? dim.breadth : 20;
    editNumberOfTables.value = getTableCount(booking) || 1;
    editChairsPerTable.value = getChairCount(booking) || 1;

    if (booking.eventDate) {
        editEventDate.value = String(booking.eventDate).split("T")[0];
    } else {
        editEventDate.value = "";
    }

    const shape = getTableShape(booking).toLowerCase();
    editTableShape.value = ["round", "square", "rectangular"].includes(shape) ? shape : "round";
    editRemarks.value = String(booking.remarks).toLowerCase() === "yes" ? "Yes" : "No";

    // Dynamic custom fields initialization
    currentEditingCustomFields = { ...extractCustomFields(booking) };
    currentDeletedCustomKeys = [];
    newFieldKeyInput.value = "";
    newFieldValueInput.value = "";

    renderCustomFieldsList();
    editModal.classList.remove("hidden");
};

// Render the current list of dynamic custom fields in Edit Modal
function renderCustomFieldsList() {
    const keys = Object.keys(currentEditingCustomFields);

    if (keys.length === 0) {
        customFieldsContainer.innerHTML = `
            <div style="color: #666; font-size: 13px; font-style: italic; padding: 6px 0;">
                No custom fields attached yet. Use the inputs above to add keys like Age, Email, Address, etc.
            </div>
        `;
        return;
    }

    customFieldsContainer.innerHTML = keys
        .map((key) => `
            <div class="custom-field-item" data-key="${escapeHtml(key)}">
                <span class="custom-key-label">${escapeHtml(key)}:</span>
                <input 
                    type="text" 
                    class="custom-value-input" 
                    value="${escapeHtml(String(currentEditingCustomFields[key]))}"
                    onchange="updateCustomFieldValue('${escapeHtml(key)}', this.value)"
                >
                <button 
                    type="button" 
                    class="btn-remove-field" 
                    onclick="removeCustomField('${escapeHtml(key)}')"
                    title="Delete field"
                >✕</button>
            </div>
        `)
        .join("");
}

// Add New Dynamic Field
addFieldBtn.addEventListener("click", () => {
    const rawKey = newFieldKeyInput.value.trim();
    const rawVal = newFieldValueInput.value.trim();

    if (!rawKey) {
        alert("Please enter a Field / Key name (e.g. Age, Email, Address).");
        newFieldKeyInput.focus();
        return;
    }

    if (!rawVal) {
        alert("Please enter a Value for this field.");
        newFieldValueInput.focus();
        return;
    }

    // Convert key to lowercase or clean format
    const cleanKey = rawKey.replace(/\s+/g, "_");
    const lowerKey = cleanKey.toLowerCase();

    if (STANDARD_KEYS.has(cleanKey) || lowerKey === "customerid" || lowerKey === "username" || lowerKey === "customername" || lowerKey === "name") {
        alert(`'${rawKey}' is a reserved system field and cannot be updated.`);
        return;
    }

    // Type casting helper (numbers or booleans)
    let parsedVal = rawVal;
    if (!Number.isNaN(Number(rawVal)) && rawVal !== "") {
        parsedVal = Number(rawVal);
    } else if (rawVal.toLowerCase() === "true") {
        parsedVal = true;
    } else if (rawVal.toLowerCase() === "false") {
        parsedVal = false;
    }

    currentEditingCustomFields[cleanKey] = parsedVal;

    // Remove from deleted list if re-added
    currentDeletedCustomKeys = currentDeletedCustomKeys.filter((k) => k !== cleanKey);

    newFieldKeyInput.value = "";
    newFieldValueInput.value = "";
    renderCustomFieldsList();
});

// Update value of existing dynamic field
window.updateCustomFieldValue = function (key, value) {
    let parsedVal = value.trim();
    if (!Number.isNaN(Number(parsedVal)) && parsedVal !== "") {
        parsedVal = Number(parsedVal);
    }
    currentEditingCustomFields[key] = parsedVal;
};

// Remove dynamic field
window.removeCustomField = function (key) {
    delete currentEditingCustomFields[key];
    if (!currentDeletedCustomKeys.includes(key)) {
        currentDeletedCustomKeys.push(key);
    }
    renderCustomFieldsList();
};

function closeEditModal() {
    editModal.classList.add("hidden");
    editBookingForm.reset();
}
closeEditModalBtn.addEventListener("click", closeEditModal);
cancelEditBtn.addEventListener("click", closeEditModal);

// Submit Edit Form (PUT /api/bookings/:customerId)
editBookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const customerId = editCustomerId.value.trim();
    const customerName = editCustomerName.value.trim();
    const phone = editPhone.value.trim();
    const hallLength = parseFloat(editHallLength.value);
    const hallBreadth = parseFloat(editHallBreadth.value);
    const tables = parseInt(editNumberOfTables.value, 10);
    const chairsPerTable = parseInt(editChairsPerTable.value, 10);
    const eventDate = editEventDate.value;
    const tableShape = editTableShape.value;
    const remarks = editRemarks.value;

    // Basic validation
    if (!customerName) {
        alert("Customer Name cannot be empty.");
        editCustomerName.focus();
        return;
    }

    const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
    if (!phonePattern.test(phone)) {
        alert("Please enter a valid 10-digit Indian phone number.");
        editPhone.focus();
        return;
    }

    saveEditBtn.disabled = true;
    saveEditBtn.textContent = "Saving to Admin File...";

    try {
        // Build payload including both standard fields and dynamic custom keys
        const payload = {
            customerName,
            phone,
            hallLength,
            hallBreadth,
            tables,
            chairsPerTable,
            eventDate,
            tableShape,
            remarks,
            deletedKeys: currentDeletedCustomKeys,
            ...currentEditingCustomFields
        };

        const response = await fetch(`/api/bookings/${encodeURIComponent(customerId)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update booking in Experiment-3.");
        }

        showAlert("✓ Booking and dynamic fields saved permanently in Experiment-3 admin-bookings.json!", "success");
        closeEditModal();
        await fetchBookings();

        // Personalized Thank-You Modal with customer's latest saved name
        const savedName = (result.booking && result.booking.customerName) ? result.booking.customerName : customerName;
        const currentCount = (result.booking && result.booking.editCount) ? result.booking.editCount : 1;

        // Trigger Experiment 4 React.js Component (Module 4 PPT Slide 13 & 15: useState + props)
        if (typeof window.onCustomerUpdateClick === "function") {
            window.onCustomerUpdateClick({
                customerId: customerId,
                customerName: savedName,
                count: currentCount
            });
        } else {
            showThankYouModal(savedName);
        }
    } catch (err) {
        console.error("Save edit error:", err);
        showAlert(err.message, "error");
    } finally {
        saveEditBtn.disabled = false;
        saveEditBtn.textContent = "Save Changes to Admin File";
    }
});

// =========================================================
// MODAL: ADD BOOKING (DIRECTLY TO EXPERIMENT-3 JSON)
// =========================================================
if (addNewBookingBtn) {
    addNewBookingBtn.addEventListener("click", () => {
        if (addBookingForm) addBookingForm.reset();
        const today = new Date().toISOString().split("T")[0];
        if (addEventDate) addEventDate.value = today;
        if (addBookingModal) addBookingModal.classList.remove("hidden");
    });
}

function closeAddBookingModal() {
    if (addBookingModal) addBookingModal.classList.add("hidden");
    if (addBookingForm) addBookingForm.reset();
}

if (closeAddModalBtn) closeAddModalBtn.addEventListener("click", closeAddBookingModal);
if (cancelAddBtn) cancelAddBtn.addEventListener("click", closeAddBookingModal);

if (addBookingForm) {
    addBookingForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = addCustomerName.value.trim();
        const ph = addPhone.value.trim();
        if (!name) {
            alert("Customer name is required.");
            addCustomerName.focus();
            return;
        }
        if (!ph) {
            alert("Phone number is required.");
            addPhone.focus();
            return;
        }

        const payload = {
            customerName: name,
            phone: ph,
            hallLength: parseFloat(addHallLength.value) || 40,
            hallBreadth: parseFloat(addHallBreadth.value) || 30,
            tables: parseInt(addNumberOfTables.value, 10) || 5,
            chairsPerTable: parseInt(addChairsPerTable.value, 10) || 6,
            eventDate: addEventDate.value,
            tableShape: addTableShape.value,
            remarks: addRemarks.value
        };

        try {
            const res = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Failed to add booking.");
            }
            showAlert(`✓ New booking created in Experiment-3 JSON: ${data.booking.customerId}`, "success");
            closeAddBookingModal();
            await fetchBookings();
        } catch (err) {
            console.error("Add booking error:", err);
            showAlert(err.message, "error");
        }
    });
}

// =========================================================
// ACTION: DELETE BOOKING (DELETE /api/bookings/:customerId)
// =========================================================

window.handleDeleteBooking = async function (customerId) {
    const booking = allBookings.find((b) => getCustomerId(b).toLowerCase() === customerId.toLowerCase());
    const name = booking ? booking.customerName : customerId;

    const confirmed = window.confirm(
        `Are you sure you want to delete registration '${customerId}' (${name}) from Experiment-3?\n\nIMPORTANT: This deletes the record from Experiment-3 and Experiment-2 if present.`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/bookings/${encodeURIComponent(customerId)}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete booking.");
        }

        showAlert(result.message, "success");
        await fetchBookings();
    } catch (err) {
        console.error("Delete error:", err);
        showAlert(err.message, "error");
    }
};

// Backdrop & Escape key dismissal
window.addEventListener("click", (e) => {
    if (e.target === editModal) closeEditModal();
    if (e.target === viewModal) closeViewModal();
    if (e.target === editCountModal) closeEditCountModal();
    if (e.target === thankYouModal) closeThankYouModal();
    if (e.target === addBookingModal) closeAddBookingModal();
});

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (!editModal.classList.contains("hidden")) closeEditModal();
        if (!viewModal.classList.contains("hidden")) closeViewModal();
        if (!editCountModal.classList.contains("hidden")) closeEditCountModal();
        if (!thankYouModal.classList.contains("hidden")) closeThankYouModal();
        if (addBookingModal && !addBookingModal.classList.contains("hidden")) closeAddBookingModal();
    }
});

// Initial Load on Startup
fetchBookings();