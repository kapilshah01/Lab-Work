/**
 * =====================================================================
 * GRAND TABLE - EXPERIMENT 4 SERVER (REACT.JS APPLICATION)
 * =====================================================================
 * Node.js + Express.js backend running on Port 3002.
 * 
 * DATA STORAGE ARCHITECTURE (RESPECTIVELY):
 * 1. Experiment-2 (bookings.json):
 *    -> Master data source. All edited standard booking data is updated
 *       and seen here.
 * 
 * 2. Experiment-3 (admin-bookings.json):
 *    -> When new dynamic custom fields (Age, Email, VIP, etc.) are added,
 *       the data with those new fields is saved here.
 * 
 * 3. Experiment-4 (admin-bookings.json):
 *    -> Stores and displays ONLY EDITED DATA (records where editCount > 0).
 *       Unedited records remain in Experiment-2 master file only.
 * 
 * Demonstrates:
 * - Module 4 PPT Slide 13: useState Hook
 * - Module 4 PPT Slide 15: React Properties (props)
 * - Pure React.js Single Page Application architecture
 * =====================================================================
 */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3002;

// Data file paths
const exp4DataDir = path.join(__dirname, "data");
const exp4File = path.join(exp4DataDir, "admin-bookings.json");
const masterFile = path.resolve(__dirname, "..", "Experiment-2", "data", "bookings.json");
const exp3File = path.resolve(__dirname, "..", "Experiment-3", "data", "admin-bookings.json");

// Ensure Experiment-4 data directory exists
if (!fs.existsSync(exp4DataDir)) {
    fs.mkdirSync(exp4DataDir, { recursive: true });
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prevent HTTP caching so updates are immediately visible in browser
app.use((req, res, next) => {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
    next();
});

app.use(express.static(path.join(__dirname, "public")));

// =========================================================
// DATA INITIALIZATION: ONLY EDITED DATA IN EXPERIMENT-4
// =========================================================
function initializeExp4Data() {
    try {
        if (!fs.existsSync(exp4File)) {
            // Check master file for any previously edited records
            let onlyEdited = [];
            if (fs.existsSync(masterFile)) {
                const masterContent = fs.readFileSync(masterFile, "utf8").trim();
                if (masterContent) {
                    const parsed = JSON.parse(masterContent);
                    if (Array.isArray(parsed)) {
                        onlyEdited = parsed.filter((b) => typeof b.editCount === "number" && b.editCount > 0);
                    }
                }
            }
            fs.writeFileSync(exp4File, JSON.stringify(onlyEdited, null, 2), "utf8");
            console.log(`[Init] Created Experiment-4 admin-bookings.json with ${onlyEdited.length} edited record(s).`);
        } else {
            // Ensure exp4File contains ONLY edited records (where editCount > 0)
            const raw = fs.readFileSync(exp4File, "utf8").trim();
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    const onlyEdited = parsed.filter((b) => typeof b.editCount === "number" && b.editCount > 0);
                    if (onlyEdited.length !== parsed.length) {
                        fs.writeFileSync(exp4File, JSON.stringify(onlyEdited, null, 2), "utf8");
                        console.log(`[Init] Filtered Experiment-4 admin-bookings.json to keep only edited records (${onlyEdited.length} record(s)).`);
                    }
                }
            }
        }
    } catch (err) {
        console.error("[Init Error] Failed to initialize Experiment-4 data:", err.message);
    }
}
initializeExp4Data();

// =========================================================
// FILE I/O HELPERS
// =========================================================
function readExp4Bookings() {
    try {
        if (!fs.existsSync(exp4File)) {
            return [];
        }
        const data = fs.readFileSync(exp4File, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Error reading Experiment-4 admin-bookings.json:", err.message);
        return [];
    }
}

function saveExp4Bookings(bookings) {
    try {
        // Enforce: ONLY records that have actually been edited (editCount > 0) are saved in Experiment-4
        const onlyEdited = bookings.filter((b) => typeof b.editCount === "number" && b.editCount > 0);
        fs.writeFileSync(exp4File, JSON.stringify(onlyEdited, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error writing Experiment-4 admin-bookings.json:", err.message);
        return false;
    }
}

function readMasterBookings() {
    try {
        if (!fs.existsSync(masterFile)) {
            return [];
        }
        const data = fs.readFileSync(masterFile, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Error reading Master bookings.json:", err.message);
        return [];
    }
}

function saveMasterBookings(bookings) {
    try {
        fs.writeFileSync(masterFile, JSON.stringify(bookings, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error writing Master bookings.json:", err.message);
        return false;
    }
}

function readExp3Bookings() {
    try {
        if (!fs.existsSync(exp3File)) {
            return [];
        }
        const data = fs.readFileSync(exp3File, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Error reading Experiment-3 admin-bookings.json:", err.message);
        return [];
    }
}

function saveExp3Bookings(bookings) {
    try {
        fs.writeFileSync(exp3File, JSON.stringify(bookings, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error writing Experiment-3 admin-bookings.json:", err.message);
        return false;
    }
}

// Sequential Customer ID Generator (CUST-00001, CUST-00002...)
function generateNextCustomerId() {
    const masterBookings = readMasterBookings();
    const exp4Bookings = readExp4Bookings();
    const combined = [...masterBookings, ...exp4Bookings];

    let maxNum = 0;
    combined.forEach((b) => {
        const id = String(b.customerId || b.reqId || "").trim();
        const match = id.match(/CUST-(\d+)/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    });
    return `CUST-${String(maxNum + 1).padStart(5, "0")}`;
}

// Standard reserved keys that belong to the base system schema
const RESERVED_KEYS = new Set([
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

// =========================================================
// API ROUTES
// =========================================================

// 1. GET BOOKINGS FOR EXPERIMENT-4
// Returns all bookings merged with latest edits from Exp-2, Exp-3, and Exp-4
// If ?view=edited: returns ONLY edited data (editCount > 0)
app.get("/api/bookings", (req, res) => {
    try {
        const masterBookings = readMasterBookings();
        const exp3Bookings = readExp3Bookings();
        const exp4Bookings = readExp4Bookings();

        if (req.query.view === "edited") {
            const onlyEdited = exp4Bookings.filter((b) => typeof b.editCount === "number" && b.editCount > 0);
            return res.status(200).json(onlyEdited);
        }

        // Merge records across Exp-2, Exp-3, and Exp-4 by customerId
        const mergedMap = new Map();

        // 1. Master registrations from Experiment-2
        masterBookings.forEach((b) => {
            const id = String(b.customerId || b.reqId || "").trim().toLowerCase();
            mergedMap.set(id, { ...b, editCount: typeof b.editCount === "number" ? b.editCount : 0 });
        });

        // 2. Dynamic custom fields & edits from Experiment-3
        exp3Bookings.forEach((b) => {
            const id = String(b.customerId || b.reqId || "").trim().toLowerCase();
            if (mergedMap.has(id)) {
                mergedMap.set(id, { ...mergedMap.get(id), ...b });
            } else {
                mergedMap.set(id, b);
            }
        });

        // 3. Latest profile edits & editCounts from Experiment-4
        exp4Bookings.forEach((b) => {
            const id = String(b.customerId || b.reqId || "").trim().toLowerCase();
            if (mergedMap.has(id)) {
                mergedMap.set(id, { ...mergedMap.get(id), ...b });
            } else {
                mergedMap.set(id, b);
            }
        });

        const allBookings = Array.from(mergedMap.values());
        return res.status(200).json(allBookings);
    } catch (err) {
        return res.status(500).json({
            message: "Failed to read bookings in Experiment-4."
        });
    }
});

// 2. GET SINGLE BOOKING BY CUSTOMER ID
// Searches in Experiment-4 first; if unedited, falls back to Master bookings
app.get("/api/bookings/:customerId", (req, res) => {
    try {
        const searchId = req.params.customerId.trim().toLowerCase();
        const exp4Bookings = readExp4Bookings();

        let booking = exp4Bookings.find((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            const rId = String(b.reqId || "").trim().toLowerCase();
            return cId === searchId || rId === searchId;
        });

        if (!booking) {
            const masterBookings = readMasterBookings();
            booking = masterBookings.find((b) => {
                const cId = String(b.customerId || "").trim().toLowerCase();
                const rId = String(b.reqId || "").trim().toLowerCase();
                return cId === searchId || rId === searchId;
            });
        }

        if (!booking) {
            return res.status(404).json({
                message: `Booking with Customer ID '${req.params.customerId}' was not found.`
            });
        }

        return res.status(200).json(booking);
    } catch (err) {
        return res.status(500).json({
            message: "Error retrieving booking details."
        });
    }
});

// 3. ADD NEW BOOKING
app.post("/api/bookings", (req, res) => {
    try {
        const {
            customerName,
            phone,
            hallLength,
            hallBreadth,
            tables,
            chairsPerTable,
            eventDate,
            tableShape,
            remarks
        } = req.body;

        if (!customerName || !customerName.trim()) {
            return res.status(400).json({ message: "Customer name is required." });
        }
        if (!phone || !phone.trim()) {
            return res.status(400).json({ message: "Phone number is required." });
        }

        const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
        if (!phonePattern.test(phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit Indian phone number."
            });
        }

        const customerId = generateNextCustomerId();
        const numTables = Number(tables) || 1;
        const numChairs = Number(chairsPerTable) || 1;

        const newBooking = {
            customerId: customerId,
            customerName: customerName.trim(),
            phone: phone.trim(),
            hallDimension: {
                length: Number(hallLength) || 30,
                breadth: Number(hallBreadth) || 20
            },
            tables: numTables,
            chairsPerTable: numChairs,
            totalChairs: numTables * numChairs,
            eventDate: eventDate || new Date().toISOString().split("T")[0],
            tableShape: tableShape || "round",
            remarks: remarks === "Yes" ? "Yes" : "No",
            layout: {
                hallLength: Number(hallLength) || 30,
                hallBreadth: Number(hallBreadth) || 20,
                numberOfTables: numTables,
                chairsPerTable: numChairs,
                totalChairs: numTables * numChairs,
                tableShape: tableShape || "round"
            },
            createdAt: new Date().toISOString(),
            editCount: 0 // New booking starts at editCount 0
        };

        // Save new booking to Master JSON (Experiment-2)
        const masterBookings = readMasterBookings();
        masterBookings.push(newBooking);
        saveMasterBookings(masterBookings);

        return res.status(201).json({
            message: "New booking added successfully to Master JSON (Experiment-2).",
            booking: newBooking
        });
    } catch (err) {
        console.error("POST /api/bookings error:", err);
        return res.status(500).json({ message: "Failed to add booking." });
    }
});

// 4. UPDATE / EDIT BOOKING (PUT /api/bookings/:customerId)
// Requirements:
// - "The edited data should be seen in experiment-2"
// - "and when added new fields the data should be saved in experiment-3"
// - "and only edited data should be seen in experiment-4 respectively"
app.put("/api/bookings/:customerId", (req, res) => {
    try {
        const searchId = req.params.customerId.trim().toLowerCase();
        const updateData = req.body || {};

        // Find existing record: check Experiment-4 edited records first, else Experiment-2 master
        const exp4Bookings = readExp4Bookings();
        const masterBookings = readMasterBookings();

        let existing = exp4Bookings.find((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            const rId = String(b.reqId || "").trim().toLowerCase();
            return cId === searchId || rId === searchId;
        });

        if (!existing) {
            existing = masterBookings.find((b) => {
                const cId = String(b.customerId || "").trim().toLowerCase();
                const rId = String(b.reqId || "").trim().toLowerCase();
                return cId === searchId || rId === searchId;
            });
        }

        if (!existing) {
            return res.status(404).json({
                message: `Booking with Customer ID '${req.params.customerId}' not found.`
            });
        }

        // Protect primary key and username
        const lockedCustomerId = existing.customerId || existing.reqId || req.params.customerId;
        const lockedCustomerName = existing.customerName; // Strictly immutable

        // Base updated record with all existing fields preserved
        const updatedBooking = { ...existing };

        // Increment customer-wise edit count (Module 4 Slide 13)
        const currentEditCount = typeof existing.editCount === "number" && !Number.isNaN(existing.editCount)
            ? existing.editCount
            : 0;
        updatedBooking.editCount = currentEditCount + 1;

        // Detect if new dynamic custom fields are added
        const customFields = {};
        for (const [k, v] of Object.entries(updateData)) {
            if (!RESERVED_KEYS.has(k)) {
                customFields[k] = v;
            }
        }
        const hasNewFields = Object.keys(customFields).length > 0;

        // Handle deletion of custom keys if requested
        if (Array.isArray(updateData.deletedKeys)) {
            for (const key of updateData.deletedKeys) {
                if (!RESERVED_KEYS.has(key)) {
                    delete updatedBooking[key];
                }
            }
            delete updateData.deletedKeys;
        }

        // Apply fields (standard + dynamic custom fields)
        for (const [key, value] of Object.entries(updateData)) {
            if (key === "customerId" || key === "customerName" || key === "username" || key === "name" || key === "editCount") {
                continue;
            }

            if (key === "tables" || key === "numberOfTables") {
                const num = Number(value);
                if (!Number.isNaN(num)) {
                    updatedBooking.tables = num;
                    if (updatedBooking.numberOfTables !== undefined) updatedBooking.numberOfTables = num;
                }
            } else if (key === "chairs" || key === "chairsPerTable") {
                const num = Number(value);
                if (!Number.isNaN(num)) {
                    updatedBooking.chairsPerTable = num;
                    if (updatedBooking.chairs !== undefined) updatedBooking.chairs = num;
                }
            } else if (key === "hallLength" || key === "hallBreadth") {
                const len = Number(updateData.hallLength || (existing.hallDimension && existing.hallDimension.length) || 30);
                const brd = Number(updateData.hallBreadth || (existing.hallDimension && existing.hallDimension.breadth) || 20);
                updatedBooking.hallDimension = { length: len, breadth: brd };
            } else if (key === "phone") {
                updatedBooking.phone = String(value).trim();
            } else if (key === "eventDate") {
                updatedBooking.eventDate = value;
            } else if (key === "tableShape") {
                updatedBooking.tableShape = value;
            } else if (key === "remarks") {
                updatedBooking.remarks = value;
            } else {
                updatedBooking[key] = value;
            }
        }

        // Recompute total chairs
        const tbl = Number(updatedBooking.tables || updatedBooking.numberOfTables || 0);
        const chr = Number(updatedBooking.chairsPerTable || updatedBooking.chairs || 0);
        if (tbl > 0 && chr > 0) {
            updatedBooking.totalChairs = tbl * chr;
        }

        updatedBooking.customerId = lockedCustomerId;
        updatedBooking.customerName = lockedCustomerName;
        updatedBooking.updatedAt = new Date().toISOString();

        // =========================================================================
        // 1. EXPERIMENT 4: ONLY EDITED DATA SHOULD BE SEEN IN EXPERIMENT-4
        // =========================================================================
        const e4Idx = exp4Bookings.findIndex((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            return cId === searchId;
        });
        if (e4Idx !== -1) {
            exp4Bookings[e4Idx] = updatedBooking;
        } else {
            exp4Bookings.push(updatedBooking);
        }
        saveExp4Bookings(exp4Bookings);

        // =========================================================================
        // 2. EXPERIMENT 2: THE EDITED DATA SHOULD BE SEEN IN EXPERIMENT-2
        // =========================================================================
        try {
            const mIdx = masterBookings.findIndex((b) => {
                const cId = String(b.customerId || "").trim().toLowerCase();
                return cId === searchId;
            });
            if (mIdx !== -1) {
                masterBookings[mIdx] = {
                    ...masterBookings[mIdx],
                    phone: updatedBooking.phone,
                    hallDimension: updatedBooking.hallDimension,
                    tables: updatedBooking.tables,
                    chairsPerTable: updatedBooking.chairsPerTable,
                    totalChairs: updatedBooking.totalChairs,
                    eventDate: updatedBooking.eventDate,
                    tableShape: updatedBooking.tableShape,
                    remarks: updatedBooking.remarks,
                    editCount: updatedBooking.editCount,
                    updatedAt: updatedBooking.updatedAt
                };
                saveMasterBookings(masterBookings);
            }
        } catch (mErr) {
            console.error("Notice: Could not sync update to Experiment-2:", mErr.message);
        }

        // =========================================================================
        // 3. EXPERIMENT 3: EDITED DATA & NEW FIELDS SAVED IN EXPERIMENT-3
        // =========================================================================
        try {
            const exp3Bookings = readExp3Bookings();
            const e3Idx = exp3Bookings.findIndex((b) => {
                const cId = String(b.customerId || "").trim().toLowerCase();
                return cId === searchId;
            });
            if (e3Idx !== -1) {
                exp3Bookings[e3Idx] = {
                    ...exp3Bookings[e3Idx],
                    ...updatedBooking
                };
            } else {
                exp3Bookings.push(updatedBooking);
            }
            saveExp3Bookings(exp3Bookings);
            console.log(`[Sync] Saved updated record into Experiment-3/data/admin-bookings.json`);
        } catch (e3Err) {
            console.error("Notice: Could not save update to Experiment-3:", e3Err.message);
        }

        return res.status(200).json({
            message: "Booking updated successfully.",
            booking: updatedBooking
        });
    } catch (err) {
        console.error("PUT error:", err);
        return res.status(500).json({
            message: "Internal server error while updating booking."
        });
    }
});

// 5. DELETE BOOKING (DELETE /api/bookings/:customerId)
app.delete("/api/bookings/:customerId", (req, res) => {
    try {
        const searchId = req.params.customerId.trim().toLowerCase();

        // 1. Remove from Experiment-4 edited records
        const exp4Bookings = readExp4Bookings();
        const filteredExp4 = exp4Bookings.filter((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            return cId !== searchId;
        });
        saveExp4Bookings(filteredExp4);

        // 2. Remove from Experiment-2 Master JSON
        const masterBookings = readMasterBookings();
        const deletedBooking = masterBookings.find((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            return cId === searchId;
        });
        const filteredMaster = masterBookings.filter((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            return cId !== searchId;
        });
        saveMasterBookings(filteredMaster);

        // 3. Remove from Experiment-3 if present
        try {
            const exp3Bookings = readExp3Bookings();
            const filteredExp3 = exp3Bookings.filter((b) => {
                const cId = String(b.customerId || "").trim().toLowerCase();
                return cId !== searchId;
            });
            saveExp3Bookings(filteredExp3);
        } catch (e3Err) {
            console.error("Notice: Could not delete from Experiment-3:", e3Err.message);
        }

        return res.status(200).json({
            message: `Booking deleted successfully.`,
            deletedBooking: deletedBooking || { customerId: req.params.customerId }
        });
    } catch (err) {
        console.error("DELETE error:", err);
        return res.status(500).json({
            message: "Internal server error while deleting booking."
        });
    }
});

// Serve React admin app on all routes
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/admin.html", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
        message: "An unexpected server error occurred."
    });
});

// Start Server if executed directly
if (require.main === module) {
    app.listen(PORT, () => {
        console.log("==================================================");
        console.log("    GRAND TABLE - EXPERIMENT 4 (REACT.JS APP)     ");
        console.log("==================================================");
        console.log(` Admin URL: http://localhost:${PORT}`);
        console.log(` Exp-4 (Only Edited Data): ${exp4File}`);
        console.log(` Exp-2 (Master Data): ${masterFile}`);
        console.log(` Exp-3 (New Dynamic Fields): ${exp3File}`);
        console.log(" Framework: React.js (Module 4 Slides 13 & 15)");
        console.log("==================================================");
    });
}

module.exports = app;
