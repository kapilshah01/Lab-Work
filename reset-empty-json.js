/**
 * Reset all JSON data files to empty array []
 * Grand Table Dining Hall Management System
 */
const fs = require('fs');
const path = require('path');

const filesToReset = [
    path.join(__dirname, 'Experiment-2', 'data', 'bookings.json'), // Master JSON file
    path.join(__dirname, 'Experiment-3', 'data', 'admin-bookings.json'),
    path.join(__dirname, 'Experiment-4', 'data', 'admin-bookings.json')
];

console.log('==================================================');
console.log('    RESETTING ALL EXPERIMENT JSON FILES TO []     ');
console.log('==================================================');

filesToReset.forEach((filePath) => {
    try {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf8');
        console.log(`[CLEARED] ${path.relative(__dirname, filePath)} -> []`);
    } catch (err) {
        console.error(`[ERROR] Could not clear ${filePath}:`, err.message);
    }
});

console.log('==================================================');
console.log('All JSON databases are now completely EMPTY.');
console.log('Ready for clean demonstration!');
console.log('==================================================');

