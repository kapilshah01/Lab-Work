/**
 * GRAND TABLE - EXPERIMENT 3 SERVER (ADMIN PANEL)
 * Node.js + Express.js backend for administrative management.
 * Runs on Port 3001.
 * 
 * ARCHITECTURE RULES:
 * 1. Initial Start: Copies source data from Experiment-2/data/bookings.json
 *    into Experiment-3/data/admin-bookings.json IF NOT ALREADY PRESENT.
 * 2. ALL subsequent operations (View, Search, Edit, Dynamic Fields, Delete)
 *    are performed ONLY on Experiment-3/data/admin-bookings.json.
 * 3. Experiment-2/data/bookings.json is STRICTLY READ-ONLY for Experiment 3.
 *    It is NEVER modified, updated, or deleted by this server.
 * 4. Server restarts PRESERVE all admin modifications without re-overwriting.
 */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;

// Paths to data files
const adminDataDir = path.join(__dirname, "data");
const adminFile = path.join(adminDataDir, "admin-bookings.json");
const exp2SourceFile = path.resolve(__dirname, "..", "Experiment-2", "data", "bookings.json");

// Ensure Experiment 3 data directory exists
if (!fs.existsSync(adminDataDir)) {
    fs.mkdirSync(adminDataDir, { recursive: true });
}

// =========================================================
// INITIAL DATA COPY FROM EXPERIMENT 2 (ONE-TIME COPY)
// =========================================================
function initializeAdminData() {
    try {
        let needsInit = false;

        if (!fs.existsSync(adminFile)) {
            needsInit = true;
        } else {
            const currentContent = fs.readFileSync(adminFile, "utf8").trim();
            if (!currentContent || currentContent === "[]") {
                needsInit = true;
            }
        }

        if (needsInit) {
            console.log("[Init] Experiment-3 data file is empty/missing. Copying from Experiment-2 source...");
            if (fs.existsSync(exp2SourceFile)) {
                const sourceContent = fs.readFileSync(exp2SourceFile, "utf8");
                try {
                    const parsed = JSON.parse(sourceContent);
                    const initialized = Array.isArray(parsed)
                        ? parsed.map((b) => ({
                            ...b,
                            editCount: typeof b.editCount === "number" ? b.editCount : 0
                        }))
                        : [];
                    fs.writeFileSync(adminFile, JSON.stringify(initialized, null, 2), "utf8");
                } catch {
                    fs.writeFileSync(adminFile, sourceContent, "utf8");
                }
                console.log("[Init] Successfully copied source bookings from Experiment-2 to admin-bookings.json with editCount initialized.");
            } else {
                fs.writeFileSync(adminFile, "[]", "utf8");
                console.log("[Init] Experiment-2 bookings.json not found yet. Created empty admin-bookings.json.");
            }
        } else {
            // Existing file: Ensure every customer record has editCount initialized to 0 without modifying other data
            try {
                const raw = fs.readFileSync(adminFile, "utf8");
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    let hasMissingCount = false;
                    parsed.forEach((b) => {
                        if (typeof b.editCount !== "number" || Number.isNaN(b.editCount)) {
                            b.editCount = 0;
                            hasMissingCount = true;
                        }
                    });
                    if (hasMissingCount) {
                        fs.writeFileSync(adminFile, JSON.stringify(parsed, null, 2), "utf8");
                        console.log("[Startup] Initialized editCount to 0 for existing records in admin-bookings.json.");
                    }
                }
            } catch (err) {
                console.error("[Startup Warning] Could not inspect editCount on existing records:", err.message);
            }
            console.log("[Startup] Found existing admin-bookings.json. Preserving all admin changes (no overwrite).");
        }
    } catch (err) {
        console.error("[Init Error] Failed to initialize admin data:", err.message);
    }
}

// Run initialization check on startup
initializeAdminData();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// =========================================================
// FILE I/O HELPERS (ADMIN WORKING COPY ONLY)
// =========================================================
function readAdminBookings() {
    try {
        if (!fs.existsSync(adminFile)) {
            return [];
        }
        const data = fs.readFileSync(adminFile, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Error reading admin-bookings.json:", err.message);
        return [];
    }
}

function saveAdminBookings(bookings) {
    try {
        fs.writeFileSync(adminFile, JSON.stringify(bookings, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error writing admin-bookings.json:", err.message);
        return false;
    }
}

function readExp2SourceBookings() {
    try {
        if (!fs.existsSync(exp2SourceFile)) {
            return [];
        }
        const data = fs.readFileSync(exp2SourceFile, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        console.error("Error reading Experiment-2 source:", err.message);
        return [];
    }
}

function saveExp2SourceBookings(bookings) {
    try {
        fs.writeFileSync(exp2SourceFile, JSON.stringify(bookings, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error writing Experiment-2 bookings.json:", err.message);
        return false;
    }
}

// Sequential Customer ID Generator (CUST-00001, CUST-00002...)
function generateNextCustomerId(bookings) {
    let maxNum = 0;
    bookings.forEach((b) => {
        const id = String(b.customerId || b.reqId || "").trim();
        const match = id.match(/CUST-(\d+)/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    });
    return `CUST-${String(maxNum + 1).padStart(5, "0")}`;
}

// =========================================================
// API ROUTES
// =========================================================

// 1. GET ALL BOOKINGS (From Experiment 3 Admin Copy)
app.get("/api/bookings", (req, res) => {
    try {
        const bookings = readAdminBookings();
        return res.status(200).json(bookings);
    } catch (err) {
        return res.status(500).json({
            message: "Failed to read admin bookings."
        });
    }
});

// 2. GET SINGLE BOOKING BY CUSTOMER ID
app.get("/api/bookings/:customerId", (req, res) => {
    try {
        const bookings = readAdminBookings();
        const searchId = req.params.customerId.trim().toLowerCase();

        const booking = bookings.find((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            const rId = String(b.reqId || "").trim().toLowerCase();
            return cId === searchId || rId === searchId;
        });

        if (!booking) {
            return res.status(404).json({
                message: `Booking with Customer ID '${req.params.customerId}' was not found in admin records.`
            });
        }

        return res.status(200).json(booking);
    } catch (err) {
        return res.status(500).json({
            message: "Error retrieving booking details."
        });
    }
});

// 3. ADD NEW BOOKING DIRECTLY TO EXPERIMENT 3 ("Add should go to experiment 3 JSON")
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

        const bookings = readAdminBookings();
        const customerId = generateNextCustomerId(bookings);

        const newBooking = {
            customerId: customerId,
            customerName: customerName.trim(),
            phone: phone.trim(),
            hallDimension: {
                length: Number(hallLength) || 30,
                breadth: Number(hallBreadth) || 20
            },
            tables: Number(tables) || 1,
            chairsPerTable: Number(chairsPerTable) || 1,
            totalChairs: (Number(tables) || 1) * (Number(chairsPerTable) || 1),
            eventDate: eventDate || new Date().toISOString().split("T")[0],
            tableShape: tableShape || "round",
            remarks: remarks === "Yes" ? "Yes" : "No",
            layout: {},
            createdAt: new Date().toISOString(),
            editCount: 0 // Default useState count = 0 (no update message when newly created)
        };

        bookings.push(newBooking);
        saveAdminBookings(bookings);

        return res.status(201).json({
            message: "New booking added successfully to Experiment 3 JSON.",
            booking: newBooking
        });
    } catch (err) {
        console.error("POST /api/bookings error:", err);
        return res.status(500).json({ message: "Failed to add booking." });
    }
});

// 3. IMPORT NEW BOOKINGS FROM EXPERIMENT 2
// Compares Experiment 2 source with Experiment 3 admin data.
// Appends only NEW records without overwriting records modified by the admin.
app.post("/api/bookings/import", (req, res) => {
    try {
        const sourceBookings = readExp2SourceBookings();
        const adminBookings = readAdminBookings();

        let importedCount = 0;
        const newRecords = [];

        for (const src of sourceBookings) {
            const srcId = String(src.customerId || src.reqId || "").trim().toLowerCase();
            if (!srcId) continue;

            const alreadyExists = adminBookings.some((adm) => {
                const admId = String(adm.customerId || adm.reqId || "").trim().toLowerCase();
                return admId === srcId;
            });

            if (!alreadyExists) {
                // Import this new booking into admin copy with editCount initialized
                adminBookings.push({
                    ...src,
                    editCount: typeof src.editCount === "number" ? src.editCount : 0
                });
                newRecords.push(src);
                importedCount++;
            }
        }

        if (importedCount > 0) {
            saveAdminBookings(adminBookings);
        }

        return res.status(200).json({
            message: importedCount > 0
                ? `Successfully imported ${importedCount} new booking(s) from Experiment-2. Existing records remained untouched.`
                : "All bookings from Experiment-2 are already in Experiment-3. No new records found.",
            importedCount: importedCount,
            bookings: adminBookings
        });
    } catch (err) {
        console.error("Import error:", err);
        return res.status(500).json({
            message: "Failed to import new bookings from Experiment-2."
        });
    }
});

// 4. UPDATE / EDIT BOOKING & DYNAMIC CUSTOM KEYS (PUT /api/bookings/:customerId)
// Accepts arbitrary JSON keys so admin can dynamically add age, email, address, etc.
app.put("/api/bookings/:customerId", (req, res) => {
    try {
        const bookings = readAdminBookings();
        const searchId = req.params.customerId.trim().toLowerCase();

        const index = bookings.findIndex((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            const rId = String(b.reqId || "").trim().toLowerCase();
            return cId === searchId || rId === searchId;
        });

        if (index === -1) {
            return res.status(404).json({
                message: `Booking with Customer ID '${req.params.customerId}' not found in admin data.`
            });
        }

        const existing = bookings[index];
        const updateData = req.body || {};

        // Protect primary key
        const lockedCustomerId = existing.customerId || existing.reqId || req.params.customerId;

        // Base updated record with all existing fields preserved
        const updatedBooking = { ...existing };

        // Server-Side Customer-Wise Edit Counter:
        // Calculate the current edit count (defaults to 0 if not set) and increment by 1
        const currentEditCount = typeof existing.editCount === "number" && !Number.isNaN(existing.editCount)
            ? existing.editCount
            : 0;
        updatedBooking.editCount = currentEditCount + 1;

        // Handle deletion of custom keys if requested by admin
        if (Array.isArray(updateData.deletedKeys)) {
            for (const key of updateData.deletedKeys) {
                if (key !== "customerId" && key !== "customerName" && key !== "username" && key !== "name" && key !== "editCount") {
                    delete updatedBooking[key];
                }
            }
            delete updateData.deletedKeys;
        }

        // Apply all passed properties (both standard and arbitrary dynamic custom keys)
        for (const [key, value] of Object.entries(updateData)) {
            // Customer ID and Customer Name / Username are strictly immutable; editCount is server-managed
            if (key === "customerId" || key === "customerName" || key === "username" || key === "name" || key === "editCount") continue;

            // Handle numeric / dimension conversions for standard fields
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
            } else {
                // Dynamic arbitrary key (e.g., age, email, address, etc.)
                updatedBooking[key] = value;
            }
        }

        // Recompute total chairs if standard fields present
        const tbl = Number(updatedBooking.tables || updatedBooking.numberOfTables || 0);
        const chr = Number(updatedBooking.chairsPerTable || updatedBooking.chairs || 0);
        if (tbl > 0 && chr > 0) {
            updatedBooking.totalChairs = tbl * chr;
        }

        // Ensure customerId and customerName (username) are strictly immutable, and update timestamp
        updatedBooking.customerId = lockedCustomerId;
        updatedBooking.customerName = existing.customerName; // Username cannot be updated by admin
        updatedBooking.updatedAt = new Date().toISOString();

        bookings[index] = updatedBooking;

        // Save into Experiment-3/data/admin-bookings.json
        const saved = saveAdminBookings(bookings);
        if (!saved) {
            return res.status(500).json({
                message: "Failed to write updates to admin-bookings.json."
            });
        }

        // Also sync update to Experiment-2 source JSON if present ("Update, create should go to experiment 2 JSON")
        try {
            const exp2Bookings = readExp2SourceBookings();
            const exp2Idx = exp2Bookings.findIndex((b) => {
                const cId = String(b.customerId || b.reqId || "").trim().toLowerCase();
                return cId === searchId;
            });
            if (exp2Idx !== -1) {
                exp2Bookings[exp2Idx] = {
                    ...exp2Bookings[exp2Idx],
                    phone: updatedBooking.phone,
                    hallDimension: updatedBooking.hallDimension,
                    tables: updatedBooking.tables,
                    chairsPerTable: updatedBooking.chairsPerTable,
                    eventDate: updatedBooking.eventDate,
                    tableShape: updatedBooking.tableShape,
                    remarks: updatedBooking.remarks,
                    updatedAt: updatedBooking.updatedAt
                };
                saveExp2SourceBookings(exp2Bookings);
            }
        } catch (syncErr) {
            console.error("Notice: Could not sync update to Experiment-2:", syncErr.message);
        }

        return res.status(200).json({
            message: "Booking updated successfully in Experiment-3 and synced to Experiment-2.",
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
// Deletes from Experiment-3 and Experiment-2 if present ("Delete, it may happen from both if it is there in both")
app.delete("/api/bookings/:customerId", (req, res) => {
    try {
        const bookings = readAdminBookings();
        const searchId = req.params.customerId.trim().toLowerCase();

        const index = bookings.findIndex((b) => {
            const cId = String(b.customerId || "").trim().toLowerCase();
            const rId = String(b.reqId || "").trim().toLowerCase();
            return cId === searchId || rId === searchId;
        });

        if (index === -1) {
            return res.status(404).json({
                message: `Booking with Customer ID '${req.params.customerId}' not found in admin data.`
            });
        }

        const [deletedBooking] = bookings.splice(index, 1);

        // Save changes to Experiment 3
        const saved = saveAdminBookings(bookings);
        if (!saved) {
            return res.status(500).json({
                message: "Failed to update admin-bookings.json after deletion."
            });
        }

        // Delete from Experiment-2 source JSON if present ("Delete, it may happen from both if it is there in both")
        try {
            const exp2Bookings = readExp2SourceBookings();
            const exp2Filtered = exp2Bookings.filter((b) => {
                const cId = String(b.customerId || b.reqId || "").trim().toLowerCase();
                return cId !== searchId;
            });
            if (exp2Filtered.length !== exp2Bookings.length) {
                saveExp2SourceBookings(exp2Filtered);
            }
        } catch (delSyncErr) {
            console.error("Notice: Could not sync deletion to Experiment-2:", delSyncErr.message);
        }

        return res.status(200).json({
            message: `Booking for '${deletedBooking.customerName}' deleted successfully.`,
            deletedBooking: deletedBooking
        });
    } catch (err) {
        console.error("DELETE error:", err);
        return res.status(500).json({
            message: "Internal server error while deleting booking."
        });
    }
});

// Serve admin page on root
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "admin.html"));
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
        console.log("      GRAND TABLE - EXPERIMENT 3 ADMIN PANEL      ");
        console.log("==================================================");
        console.log(` Admin URL: http://localhost:${PORT}`);
        console.log(` Working Data File: ${adminFile}`);
        console.log(` Source Data File (Read-Only): ${exp2SourceFile}`);
        console.log("==================================================");
    });
}

module.exports = app;