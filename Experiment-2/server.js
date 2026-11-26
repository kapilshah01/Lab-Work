/**
 * GRAND TABLE - EXPERIMENT 2 SERVER
 * Node.js + Express.js backend for dining hall booking management.
 * Runs on Port 3000.
 * Saves bookings ONLY to Experiment-2/data/bookings.json.
 */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Path to Experiment 2 data directory & JSON file
const dataFolder = path.join(__dirname, "data");
const dataFile = path.join(dataFolder, "bookings.json");

// Ensure data folder and file exist safely
if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
}
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]", "utf8");
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// =========================================================
// HELPER: READ BOOKINGS
// =========================================================
function readBookings() {
    try {
        if (!fs.existsSync(dataFile)) {
            return [];
        }
        const data = fs.readFileSync(dataFile, "utf8");
        if (!data || !data.trim()) {
            return [];
        }
        const bookings = JSON.parse(data);
        return Array.isArray(bookings) ? bookings : [];
    } catch (error) {
        console.error("Error reading bookings.json:", error.message);
        return [];
    }
}

// =========================================================
// HELPER: SAVE BOOKINGS
// =========================================================
function saveBookings(bookings) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(bookings, null, 2), "utf8");
        return true;
    } catch (error) {
        console.error("Error writing bookings.json:", error.message);
        return false;
    }
}

// =========================================================
// HELPER: GENERATE UNIQUE CUSTOMER ID (CUST-00001, CUST-00002...)
// =========================================================
function generateCustomerId(bookings) {
    let highestNumber = 0;
    for (const b of bookings) {
        const id = String(b.customerId || "");
        const match = id.match(/^CUST-(\d+)$/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > highestNumber) {
                highestNumber = num;
            }
        }
    }
    const nextNumber = highestNumber + 1;
    return `CUST-${String(nextNumber).padStart(5, "0")}`;
}

// =========================================================
// API: GET ALL BOOKINGS
// =========================================================
app.get("/api/bookings", (req, res) => {
    try {
        const bookings = readBookings();
        return res.status(200).json(bookings);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve bookings."
        });
    }
});

// =========================================================
// API: CREATE BOOKING (POST /api/bookings)
// =========================================================
app.post("/api/bookings", (req, res) => {
    try {
        const {
            customerName,
            phone,
            hallLength,
            hallBreadth,
            numberOfTables,
            tables,
            chairsPerTable,
            chairs,
            eventDate,
            tableShape,
            remarks,
            layout
        } = req.body;

        // 1. Validate Customer Name
        if (!customerName || typeof customerName !== "string" || !customerName.trim()) {
            return res.status(400).json({
                message: "Customer name is required."
            });
        }

        // 2. Validate Phone Number (10-digit Indian Mobile Number)
        if (!phone || typeof phone !== "string" || !phone.trim()) {
            return res.status(400).json({
                message: "Phone number is required."
            });
        }

        const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
        if (!phonePattern.test(phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit Indian phone number (starting with 6, 7, 8, or 9)."
            });
        }

        // 3. Validate Hall Dimensions
        const numLength = Number(hallLength);
        const numBreadth = Number(hallBreadth);
        if (!Number.isFinite(numLength) || numLength <= 0) {
            return res.status(400).json({
                message: "Hall length must be a positive number greater than 0."
            });
        }
        if (!Number.isFinite(numBreadth) || numBreadth <= 0) {
            return res.status(400).json({
                message: "Hall breadth must be a positive number greater than 0."
            });
        }

        // 4. Validate Tables
        const numTables = Number(numberOfTables !== undefined ? numberOfTables : tables);
        if (!Number.isInteger(numTables) || numTables <= 0) {
            return res.status(400).json({
                message: "Number of tables must be a positive whole number."
            });
        }

        // 5. Validate Chairs Per Table
        const numChairs = Number(chairsPerTable !== undefined ? chairsPerTable : chairs);
        if (!Number.isInteger(numChairs) || numChairs <= 0) {
            return res.status(400).json({
                message: "Chairs per table must be a positive whole number."
            });
        }
        if (numChairs > 12) {
            return res.status(400).json({
                message: "Maximum 12 chairs per table are allowed."
            });
        }

        // 6. Validate Event Date
        if (!eventDate || typeof eventDate !== "string" || !eventDate.trim()) {
            return res.status(400).json({
                message: "Event date is required."
            });
        }

        const selectedDate = new Date(eventDate.trim() + "T00:00:00");
        if (Number.isNaN(selectedDate.getTime())) {
            return res.status(400).json({
                message: "Please enter a valid event date."
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
            return res.status(400).json({
                message: "Event date cannot be in the past."
            });
        }

        // Read Existing Bookings
        const bookings = readBookings();

        // Generate Server-Side Customer ID (Format: CUST-00001, CUST-00002...)
        const customerId = generateCustomerId(bookings);

        // Create booking record matching required specification
        const booking = {
            customerId: customerId,
            customerName: customerName.trim(),
            phone: phone.trim(),
            hallDimension: {
                length: numLength,
                breadth: numBreadth
            },
            tables: numTables,
            chairsPerTable: numChairs,
            eventDate: eventDate.trim(),
            tableShape: tableShape || "round",
            remarks: remarks === "Yes" ? "Yes" : "No",
            layout: layout || {},
            createdAt: new Date().toISOString()
        };

        bookings.push(booking);

        const saved = saveBookings(bookings);
        if (!saved) {
            return res.status(500).json({
                message: "Server error: Unable to save booking to file."
            });
        }

        return res.status(201).json({
            message: "Booking saved successfully",
            booking: booking
        });

    } catch (error) {
        console.error("Booking error:", error);
        return res.status(500).json({
            message: "Internal server error while saving booking."
        });
    }
});

// =========================================================
// START SERVER
// =========================================================
app.listen(PORT, () => {
    console.log("==================================================");
    console.log("       GRAND TABLE - EXPERIMENT 2 SERVER          ");
    console.log("==================================================");
    console.log(` Server running at: http://localhost:${PORT}`);
    console.log(` Data storage file: ${dataFile}`);
    console.log("==================================================");
});