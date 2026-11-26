/**
 * Seed 5 clean records into Experiment-2/data/bookings.json
 * Uses clean sequential IDs (CUST-00001 to CUST-00005)
 * No random strings, no UUIDs, no encryption-like keys.
 */
const fs = require('fs');
const path = require('path');

const exp2FilePath = path.join(__dirname, 'Experiment-2', 'data', 'bookings.json');

const sampleFiveRecords = [
    {
        customerId: "CUST-00001",
        customerName: "Kapil Shah",
        phone: "9876543210",
        hallDimension: {
            length: 30,
            breadth: 20
        },
        tables: 5,
        chairsPerTable: 8,
        totalChairs: 40,
        eventDate: "2026-11-01",
        tableShape: "round",
        remarks: "Yes",
        layout: {
            hallLength: 30,
            hallBreadth: 20,
            numberOfTables: 5,
            chairsPerTable: 8,
            totalChairs: 40,
            tableShape: "round",
            columns: 3,
            rows: 2
        },
        createdAt: new Date().toISOString()
    },
    {
        customerId: "CUST-00002",
        customerName: "Anita Sharma",
        phone: "9812233455",
        hallDimension: {
            length: 40,
            breadth: 25
        },
        tables: 6,
        chairsPerTable: 6,
        totalChairs: 36,
        eventDate: "2026-11-02",
        tableShape: "rectangular",
        remarks: "No",
        layout: {
            hallLength: 40,
            hallBreadth: 25,
            numberOfTables: 6,
            chairsPerTable: 6,
            totalChairs: 36,
            tableShape: "rectangular",
            columns: 3,
            rows: 2
        },
        createdAt: new Date().toISOString()
    },
    {
        customerId: "CUST-00003",
        customerName: "Rahul Verma",
        phone: "9845112233",
        hallDimension: {
            length: 35,
            breadth: 20
        },
        tables: 4,
        chairsPerTable: 10,
        totalChairs: 40,
        eventDate: "2026-11-03",
        tableShape: "square",
        remarks: "Yes",
        layout: {
            hallLength: 35,
            hallBreadth: 20,
            numberOfTables: 4,
            chairsPerTable: 10,
            totalChairs: 40,
            tableShape: "square",
            columns: 2,
            rows: 2
        },
        createdAt: new Date().toISOString()
    },
    {
        customerId: "CUST-00004",
        customerName: "Pooja Hegde",
        phone: "9899221100",
        hallDimension: {
            length: 50,
            breadth: 30
        },
        tables: 8,
        chairsPerTable: 6,
        totalChairs: 48,
        eventDate: "2026-11-04",
        tableShape: "round",
        remarks: "No",
        layout: {
            hallLength: 50,
            hallBreadth: 30,
            numberOfTables: 8,
            chairsPerTable: 6,
            totalChairs: 48,
            tableShape: "round",
            columns: 4,
            rows: 2
        },
        createdAt: new Date().toISOString()
    },
    {
        customerId: "CUST-00005",
        customerName: "Arjun Reddy",
        phone: "9741556677",
        hallDimension: {
            length: 45,
            breadth: 25
        },
        tables: 7,
        chairsPerTable: 8,
        totalChairs: 56,
        eventDate: "2026-11-05",
        tableShape: "rectangular",
        remarks: "Yes",
        layout: {
            hallLength: 45,
            hallBreadth: 25,
            numberOfTables: 7,
            chairsPerTable: 8,
            totalChairs: 56,
            tableShape: "rectangular",
            columns: 4,
            rows: 2
        },
        createdAt: new Date().toISOString()
    }
];

try {
    const dir = path.dirname(exp2FilePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(exp2FilePath, JSON.stringify(sampleFiveRecords, null, 2), 'utf8');

    console.log('==================================================');
    console.log('   POPULATED 5 CLEAN RECORDS IN EXPERIMENT-2 JSON  ');
    console.log('==================================================');
    console.log(`Saved to: ${exp2FilePath}`);
    console.log('\nCustomer Records Added:');
    sampleFiveRecords.forEach((r, idx) => {
        console.log(`  [${idx + 1}] ${r.customerId} | ${r.customerName} | Phone: ${r.phone} | Event: ${r.eventDate}`);
    });
    console.log('==================================================');
    console.log('Next step: Start Experiment 3 or Experiment 4 to see');
    console.log('these 5 records automatically loaded and ready to alter!');
    console.log('==================================================');
} catch (err) {
    console.error('Error seeding records:', err.message);
}

