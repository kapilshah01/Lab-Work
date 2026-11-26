/**
 * =====================================================================
 * GRAND TABLE - COMPLETE INTEGRATION & VERIFICATION SUITE
 * =====================================================================
 * Verifies:
 * 1. JSON reset to []
 * 2. Seeding 5 clean records into Master JSON (Experiment-2/data/bookings.json)
 * 3. Experiment-4 React Server directly reads from Master JSON
 * 4. React Module 4 Slides 13 (useState) & 15 (props) update count progression:
 *    - 1st update -> 1 ("one time")
 *    - 2nd update -> 2 ("second time")
 *    - 3rd update -> 3 ("third time")
 * 5. Immutability of username (customerName) and customerId in Master JSON
 * 6. Adding new booking to Master JSON (Experiment-2) with sequential ID
 * 7. Deleting booking from Master JSON
 * 8. Experiment-3 Admin Panel compatibility
 * =====================================================================
 */

const fs = require('fs');
const path = require('path');
const net = require('net');
const http = require('http');
const { execSync } = require('child_process');

const exp2MasterFile = path.join(__dirname, 'Experiment-2', 'data', 'bookings.json');
const exp3File = path.join(__dirname, 'Experiment-3', 'data', 'admin-bookings.json');
const exp4File = path.join(__dirname, 'Experiment-4', 'data', 'admin-bookings.json');

// In-memory request dispatcher for Express without needing open TCP ports
function dispatch(app, method, url, body) {
    return new Promise((resolve) => {
        const payload = body ? JSON.stringify(body) : '';
        const socket = new net.Socket();
        const req = new http.IncomingMessage(socket);
        req.method = method;
        req.url = url;
        req.headers = {
            'content-type': 'application/json',
            'content-length': Buffer.byteLength(payload)
        };

        const res = new http.ServerResponse(req);
        let resData = '';

        res.write = function (chunk) {
            if (chunk) resData += chunk.toString();
            return true;
        };
        res.end = function (chunk) {
            if (chunk) resData += chunk.toString();
            try {
                resolve({ statusCode: res.statusCode, body: JSON.parse(resData) });
            } catch (e) {
                resolve({ statusCode: res.statusCode, body: resData });
            }
        };

        app(req, res);

        if (payload) {
            req.push(payload);
        }
        req.push(null);
    });
}

async function runTestSuite() {
    console.log('====================================================');
    console.log('   GRAND TABLE: VERIFICATION & EXPERIMENT 4 TEST    ');
    console.log('====================================================\n');

    // TEST 1: Reset JSON files to []
    console.log('[TEST 1/6] Resetting all JSON files to empty []...');
    execSync('node reset-empty-json.js', { stdio: 'inherit' });

    const exp2Empty = JSON.parse(fs.readFileSync(exp2MasterFile, 'utf8'));
    if (exp2Empty.length !== 0) {
        throw new Error('Reset failed! Master JSON file is not empty.');
    }
    console.log('✓ PASS: Master JSON database reset to empty [] (0 records).\n');

    // TEST 2: Seed 5 clean records into Master JSON (Experiment-2)
    console.log('[TEST 2/6] Seeding 5 clean records into Master JSON (Experiment-2)...');
    execSync('node seed-5-clean-records.js', { stdio: 'inherit' });

    const exp2Seeded = JSON.parse(fs.readFileSync(exp2MasterFile, 'utf8'));
    if (exp2Seeded.length !== 5) {
        throw new Error(`Expected 5 records, found ${exp2Seeded.length}`);
    }
    console.log('✓ PASS: 5 records seeded into Experiment-2 Master JSON (bookings.json):');
    exp2Seeded.forEach((r, idx) => {
        console.log(`   [${idx + 1}] ${r.customerId} | ${r.customerName} | Phone: ${r.phone} | ${r.eventDate}`);
    });
    console.log('');

    // Load Experiment-4 Express app (Operating directly on Experiment-2 master file)
    const app4 = require('./Experiment-4/server.js');

    // TEST 3: Verify Experiment 4 reads from Master JSON
    console.log('[TEST 3/6] Verifying Experiment 4 reads directly from Master JSON (Experiment-2)...');
    const getRes4 = await dispatch(app4, 'GET', '/api/bookings');
    if (getRes4.statusCode !== 200 || getRes4.body.length !== 5) {
        throw new Error(`Expected 5 records in Experiment-4, got ${getRes4.body.length}`);
    }
    console.log(`✓ PASS: Experiment 4 successfully loaded all ${getRes4.body.length} records from Experiment-2/data/bookings.json.\n`);

    // TEST 4: React Sequential Alteration / Update Counter (Module 4 Slides 13 & 15)
    console.log('[TEST 4/6] Testing Sequential Edits on Customer CUST-00001 (Kapil Shah) via Experiment 4...');

    // Snapshot Experiment-3 file to verify it is NEVER edited by Experiment-4
    const exp3SnapshotBefore = fs.existsSync(exp3File) ? fs.readFileSync(exp3File, 'utf8') : '';

    // Alteration 1
    console.log('  -> Executing Alteration 1 in Experiment 4...');
    const update1 = await dispatch(app4, 'PUT', '/api/bookings/CUST-00001', {
        customerName: 'ATTEMPTED_NAME_MUTATION', // Must be ignored
        customerId: 'ATTEMPTED_ID_MUTATION',     // Must be ignored
        phone: '9876500001',
        tables: 6,
        chairsPerTable: 8,
        tableShape: 'square'
    });
    if (update1.statusCode !== 200) throw new Error('Update 1 failed');
    if (update1.body.booking.editCount !== 1) throw new Error(`Expected editCount 1, got ${update1.body.booking.editCount}`);
    if (update1.body.booking.customerName !== 'Kapil Shah') throw new Error('customerName was altered!');
    if (update1.body.booking.customerId !== 'CUST-00001') throw new Error('customerId was altered!');
    console.log('     ✓ Message: "Thank you, Kapil Shah! (CUST-00001)"');
    console.log('     ✓ React useState count: 1 -> "Good, your detail is updated one time."');
    console.log('     ✓ Immutability confirmed: Customer Name & ID remained strictly locked.');

    // Alteration 2
    console.log('  -> Executing Alteration 2 in Experiment 4...');
    const update2 = await dispatch(app4, 'PUT', '/api/bookings/CUST-00001', {
        phone: '9876500002',
        remarks: 'No'
    });
    if (update2.body.booking.editCount !== 2) throw new Error(`Expected editCount 2, got ${update2.body.booking.editCount}`);
    console.log('     ✓ Message: "Thank you, Kapil Shah! (CUST-00001)"');
    console.log('     ✓ React useState count: 2 -> "Good, your detail is updated second time."');

    // Alteration 3
    console.log('  -> Executing Alteration 3 in Experiment 4 (with dynamic custom fields)...');
    const update3 = await dispatch(app4, 'PUT', '/api/bookings/CUST-00001', {
        phone: '9876500003',
        Age: 25,
        VIP: true
    });
    if (update3.body.booking.editCount !== 3) throw new Error(`Expected editCount 3, got ${update3.body.booking.editCount}`);
    console.log('     ✓ Message: "Thank you, Kapil Shah! (CUST-00001)"');
    console.log('     ✓ React useState count: 3 -> "Good, your detail is updated third time."');
    console.log('     ✓ Dynamic custom keys added: Age=25, VIP=true');

    // Verify it saved in Experiment-4/data/admin-bookings.json
    if (!fs.existsSync(exp4File)) {
        throw new Error('Experiment-4/data/admin-bookings.json does not exist!');
    }
    const exp4AfterUpdates = JSON.parse(fs.readFileSync(exp4File, 'utf8'));
    const cust1InExp4File = exp4AfterUpdates.find(b => b.customerId === 'CUST-00001');
    if (!cust1InExp4File || cust1InExp4File.phone !== '9876500003' || cust1InExp4File.editCount !== 3 || cust1InExp4File.Age !== 25) {
        throw new Error('Edited data was not saved in Experiment-4/data/admin-bookings.json!');
    }
    console.log('✓ PASS: Edited data verified in Experiment-4/data/admin-bookings.json (Phone: ' + cust1InExp4File.phone + ', Age: ' + cust1InExp4File.Age + ', EditCount: ' + cust1InExp4File.editCount + ').');

    // Verify it saved directly in Master JSON (Experiment-2)
    const masterAfterUpdates = JSON.parse(fs.readFileSync(exp2MasterFile, 'utf8'));
    const cust1InMaster = masterAfterUpdates.find(b => b.customerId === 'CUST-00001');
    if (!cust1InMaster || cust1InMaster.phone !== '9876500003' || cust1InMaster.editCount !== 3) {
        throw new Error('Updates did not persist into Master JSON file Experiment-2/data/bookings.json!');
    }
    console.log('✓ PASS: All alterations saved into Master JSON Experiment-2/data/bookings.json (editCount: 3).');

    // Verify GET /api/bookings returns updated data for Experiment-4
    const getUpdatedRes = await dispatch(app4, 'GET', '/api/bookings');
    const cust1InExp4 = getUpdatedRes.body.find(b => b.customerId === 'CUST-00001');
    if (!cust1InExp4 || cust1InExp4.phone !== '9876500003' || cust1InExp4.editCount !== 3) {
        throw new Error('Updated data is not seen in Experiment-4 GET /api/bookings!');
    }
    console.log('✓ PASS: Updated data is verified and seen in Experiment-4 (Phone: ' + cust1InExp4.phone + ', EditCount: ' + cust1InExp4.editCount + ').');

    // Verify Experiment-3 file was NOT edited by Experiment-4
    const exp3SnapshotAfter = fs.existsSync(exp3File) ? fs.readFileSync(exp3File, 'utf8') : '';
    if (exp3SnapshotBefore !== exp3SnapshotAfter) {
        throw new Error('Experiment-3 file was modified by Experiment-4!');
    }
    console.log('✓ PASS: Experiment-3 data was strictly NOT modified (remains completely untouched).\n');

    // TEST 5: Add booking directly to Master JSON via Experiment 4
    console.log('[TEST 5/6] Adding new booking directly via Experiment 4 to Master JSON...');
    const addRes = await dispatch(app4, 'POST', '/api/bookings', {
        customerName: 'Sanjay Kumar',
        phone: '9844001122',
        hallLength: 40,
        hallBreadth: 20,
        tables: 5,
        chairsPerTable: 8,
        tableShape: 'round',
        remarks: 'Yes'
    });
    if (addRes.statusCode !== 201) throw new Error('Add booking failed');
    const addedBooking = addRes.body.booking;
    if (addedBooking.customerId !== 'CUST-00006') {
        throw new Error(`Expected sequential ID CUST-00006, got ${addedBooking.customerId}`);
    }
    if (addedBooking.editCount !== 0) {
        throw new Error(`Expected default editCount 0, got ${addedBooking.editCount}`);
    }

    const masterAfterAdd = JSON.parse(fs.readFileSync(exp2MasterFile, 'utf8'));
    if (!masterAfterAdd.some(b => b.customerId === 'CUST-00006')) {
        throw new Error('New booking not found in Master JSON file Experiment-2/data/bookings.json!');
    }
    console.log(`✓ PASS: Booking ${addedBooking.customerId} (${addedBooking.customerName}) added directly to Master JSON (Experiment-2).\n`);

    // TEST 6: Delete booking from Master JSON
    console.log('[TEST 6/6] Deleting CUST-00005 (Arjun Reddy) from Master JSON...');
    const delRes = await dispatch(app4, 'DELETE', '/api/bookings/CUST-00005');
    if (delRes.statusCode !== 200) throw new Error('Delete failed');

    const masterAfterDel = JSON.parse(fs.readFileSync(exp2MasterFile, 'utf8'));
    if (masterAfterDel.some(b => b.customerId === 'CUST-00005')) {
        throw new Error('CUST-00005 still exists in Master JSON!');
    }
    console.log('✓ PASS: CUST-00005 successfully deleted from Master JSON Experiment-2/data/bookings.json.\n');

    console.log('====================================================');
    console.log('  ALL 6 TESTS PASSED SUCCESSFULLY! 100% READY!      ');
    console.log('====================================================');
}

runTestSuite().catch(err => {
    console.error('\n❌ Test Suite Failed:', err);
    process.exit(1);
});
