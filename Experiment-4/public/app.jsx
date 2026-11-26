/**
 * =====================================================================
 * GRAND TABLE - EXPERIMENT 4 REACT.JS APPLICATION
 * =====================================================================
 * Features:
 * - Module 4 PPT Slide 13: useState Hook (State Management)
 * - Module 4 PPT Slide 15: React Properties (props) Data Flow
 * - Master JSON: Directly reads and saves to Experiment-2/data/bookings.json
 * - UI: Matches Grand Table Admin Panel theme with full table styling,
 *   badge counters, custom fields, and modals.
 * =====================================================================
 */

const { useState, useEffect, useMemo } = React;

// Format update count into natural ordinal words
function formatUpdateTimes(count) {
    if (count === 1) return 'one time';
    if (count === 2) return 'second time';
    if (count === 3) return 'third time';
    if (count === 4) return 'fourth time';
    if (count === 5) return 'fifth time';
    return `${count} times`;
}

// Format date for display
function formatDate(dateStr) {
    if (!dateStr) return '-';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch {
        return dateStr;
    }
}

// Format date-time for display
function formatDateTime(dtStr) {
    if (!dtStr) return '-';
    try {
        const d = new Date(dtStr);
        if (isNaN(d.getTime())) return dtStr;
        return d.toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dtStr;
    }
}

// Parse hall dimensions
function parseDimensions(booking) {
    if (booking.hallDimension) {
        if (typeof booking.hallDimension === 'object') {
            const l = Number(booking.hallDimension.length) || 30;
            const b = Number(booking.hallDimension.breadth) || 20;
            return { length: l, breadth: b, text: `${l} × ${b} ft` };
        }
        if (typeof booking.hallDimension === 'string') {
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
    }
    const len = Number(booking.hallLength) || 30;
    const brd = Number(booking.hallBreadth) || 20;
    return { length: len, breadth: brd, text: `${len} × ${brd} ft` };
}

// Helper: Shape tag class
function getShapeClass(shape) {
    const s = String(shape || 'round').toLowerCase();
    if (s.includes('rect')) return 'tag-rectangular';
    if (s.includes('square')) return 'tag-square';
    return 'tag-round';
}

// Helper: Remarks tag class
function getRemarksClass(remarks) {
    const r = String(remarks || 'No').trim().toLowerCase();
    return r === 'yes' ? 'tag-yes' : 'tag-no';
}

// Standard reserved system keys
const STANDARD_KEYS = new Set([
    'customerId', 'reqId', 'id',
    'customerName', 'username', 'name',
    'phone',
    'hallDimension', 'hallLength', 'hallBreadth',
    'tables', 'numberOfTables',
    'chairs', 'chairsPerTable', 'totalChairs',
    'eventDate', 'tableShape', 'tableSize',
    'remarks', 'layout',
    'editCount', 'createdAt', 'updatedAt'
]);

function extractCustomFields(booking) {
    const custom = {};
    for (const [key, value] of Object.entries(booking)) {
        if (!STANDARD_KEYS.has(key)) {
            custom[key] = value;
        }
    }
    return custom;
}

/**
 * =====================================================================
 * COMPONENT: CustomerUpdateCard (Module 4 Slides 13 & 15)
 * =====================================================================
 */
function CustomerUpdateCard({ customerName, customerId, count, onClose }) {
    const [updateCount, setUpdateCount] = useState(count || 1);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        if (count !== undefined) {
            setUpdateCount(count);
        }
    }, [count]);

    if (!visible || updateCount <= 0) return null;

    const timesWord = formatUpdateTimes(updateCount);

    return (
        <div className="react-update-overlay" role="dialog" aria-modal="true">
            <div className="react-update-modal">
                <div className="react-badge-header">
                    <span className="react-spin-icon">⚛</span>
                    <span>React.js Component &bull; Module 4 (useState &amp; props)</span>
                </div>

                <div className="react-success-circle">✓</div>

                <h3 className="react-modal-title">Profile Update Confirmed</h3>

                <p className="react-greeting-text">
                    Thank you, <strong className="react-highlight-name">{customerName}</strong>!
                </p>

                <div className="react-customer-id-box">
                    Customer ID: <span className="react-id-code">{customerId}</span>
                </div>

                <div className="react-message-card">
                    <span className="react-flash-icon">⚡</span>
                    <div className="react-message-content">
                        <p className="react-primary-message">
                            Good, your detail is updated <strong className="react-count-word">{timesWord}</strong>.
                        </p>
                        <p className="react-sub-message">
                            You have updated your record <span className="react-count-number">{updateCount} time{updateCount > 1 ? 's' : ''}</span>.
                        </p>
                    </div>
                </div>

                <div className="react-tech-note">
                    <small>
                        ⚛ Managed by React State (<code>useState({updateCount})</code>) &amp; passed via Properties (<code>props.customerName</code>, <code>props.customerId</code>)
                    </small>
                </div>

                <div className="react-actions-row">
                    <button
                        type="button"
                        className="btn btn-primary react-ok-btn"
                        onClick={() => {
                            setVisible(false);
                            if (onClose) onClose();
                        }}
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * =====================================================================
 * COMPONENT: Header
 * =====================================================================
 */
function Header() {
    return (
        <header className="admin-header">
            <div className="brand-section">
                <div className="logo-mark">GT</div>
                <div>
                    <h1>Grand Table</h1>
                    <p className="subtitle">Admin Panel &bull; Experiment 4</p>
                </div>
            </div>

            <div className="header-actions">
                <button
                    type="button"
                    className="btn btn-print"
                    onClick={() => window.print()}
                    title="Print report (Ink-saving layout)"
                >
                    🖨 Print / Save PDF
                </button>
            </div>
        </header>
    );
}

/**
 * =====================================================================
 * COMPONENT: MetricsDashboard
 * =====================================================================
 */
function MetricsDashboard({ bookings }) {
    const todayStr = new Date().toISOString().split('T')[0];

    const metrics = useMemo(() => {
        let totalTables = 0;
        let totalChairs = 0;
        let todayBookings = 0;

        bookings.forEach((b) => {
            const tables = Number(b.tables || b.numberOfTables || 0);
            const chairsPerTable = Number(b.chairsPerTable || b.chairs || 0);
            totalTables += tables;
            totalChairs += Number(b.totalChairs || (tables * chairsPerTable) || 0);

            const bDate = String(b.eventDate || '').split('T')[0];
            if (bDate === todayStr) {
                todayBookings++;
            }
        });

        return {
            totalBookings: bookings.length,
            todayBookings,
            totalTables,
            totalChairs
        };
    }, [bookings, todayStr]);

    return (
        <section className="metrics-grid">
            <div className="metric-card">
                <div className="metric-icon">📋</div>
                <div className="metric-data">
                    <span className="metric-label">Total Registrations</span>
                    <strong className="metric-value">{metrics.totalBookings}</strong>
                </div>
            </div>

            <div className="metric-card">
                <div className="metric-icon">📅</div>
                <div className="metric-data">
                    <span className="metric-label">Today's Bookings</span>
                    <strong className="metric-value">{metrics.todayBookings}</strong>
                </div>
            </div>

            <div className="metric-card">
                <div className="metric-icon">🪑</div>
                <div className="metric-data">
                    <span className="metric-label">Total Tables</span>
                    <strong className="metric-value">{metrics.totalTables}</strong>
                </div>
            </div>

            <div className="metric-card">
                <div className="metric-icon">👥</div>
                <div className="metric-data">
                    <span className="metric-label">Total Chairs</span>
                    <strong className="metric-value">{metrics.totalChairs}</strong>
                </div>
            </div>
        </section>
    );
}

/**
 * =====================================================================
 * COMPONENT: EditBookingModal
 * =====================================================================
 */
function EditBookingModal({ booking, onClose, onSave }) {
    const customerId = booking.customerId || booking.reqId || '';
    const customerName = booking.customerName || '';
    const dim = parseDimensions(booking);

    const [phone, setPhone] = useState(booking.phone || '');
    const [hallLength, setHallLength] = useState(dim.length > 0 ? dim.length : 30);
    const [hallBreadth, setHallBreadth] = useState(dim.breadth > 0 ? dim.breadth : 20);
    const [tables, setTables] = useState(booking.tables || booking.numberOfTables || 1);
    const [chairsPerTable, setChairsPerTable] = useState(booking.chairsPerTable || booking.chairs || 1);
    const [eventDate, setEventDate] = useState(
        booking.eventDate ? String(booking.eventDate).split('T')[0] : ''
    );
    const [tableShape, setTableShape] = useState(booking.tableShape || 'round');
    const [remarks, setRemarks] = useState(booking.remarks === 'Yes' ? 'Yes' : 'No');

    const [customFields, setCustomFields] = useState(extractCustomFields(booking));
    const [deletedKeys, setDeletedKeys] = useState([]);
    const [newKey, setNewKey] = useState('');
    const [newVal, setNewVal] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    function handleAddCustomField() {
        const cleanK = newKey.trim().replace(/\s+/g, '_');
        const cleanV = newVal.trim();

        if (!cleanK) {
            alert('Please enter a Field / Key name (e.g. Age, Email, Address).');
            return;
        }
        if (!cleanV) {
            alert('Please enter a value for this field.');
            return;
        }

        const lowerK = cleanK.toLowerCase();
        if (STANDARD_KEYS.has(cleanK) || lowerK === 'customerid' || lowerK === 'username' || lowerK === 'customername' || lowerK === 'name') {
            alert(`'${cleanK}' is a reserved system field and cannot be updated.`);
            return;
        }

        let parsed = cleanV;
        if (!isNaN(Number(cleanV)) && cleanV !== '') {
            parsed = Number(cleanV);
        } else if (cleanV.toLowerCase() === 'true') {
            parsed = true;
        } else if (cleanV.toLowerCase() === 'false') {
            parsed = false;
        }

        setCustomFields((prev) => ({ ...prev, [cleanK]: parsed }));
        setDeletedKeys((prev) => prev.filter((k) => k !== cleanK));
        setNewKey('');
        setNewVal('');
    }

    function handleRemoveCustomField(key) {
        setCustomFields((prev) => {
            const updated = { ...prev };
            delete updated[key];
            return updated;
        });
        if (!deletedKeys.includes(key)) {
            setDeletedKeys((prev) => [...prev, key]);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
        if (!phonePattern.test(phone.trim())) {
            alert('Please enter a valid 10-digit Indian phone number.');
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                phone: phone.trim(),
                hallLength: Number(hallLength) || 30,
                hallBreadth: Number(hallBreadth) || 20,
                tables: Number(tables) || 1,
                chairsPerTable: Number(chairsPerTable) || 1,
                eventDate: eventDate,
                tableShape: tableShape,
                remarks: remarks,
                deletedKeys: deletedKeys,
                ...customFields
            };

            await onSave(customerId, payload);
        } catch (err) {
            alert(err.message || 'Failed to save booking.');
            setIsSaving(false);
        }
    }

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-box modal-box-large">
                <div className="modal-header">
                    <h3>Edit Registration &amp; Manage Dynamic Fields</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Customer ID (Primary Key - Locked)</label>
                        <input
                            type="text"
                            value={customerId}
                            readOnly
                            className="input-locked"
                            title="Primary key cannot be modified"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Customer Name / Username (Locked - Read Only)</label>
                            <input
                                type="text"
                                value={customerName}
                                readOnly
                                className="input-locked"
                                title="Username cannot be altered"
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Phone Number <span className="required">*</span></label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                maxLength="15"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Hall Length (ft)</label>
                            <input
                                type="number"
                                min="1"
                                step="0.1"
                                value={hallLength}
                                onChange={(e) => setHallLength(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Hall Breadth (ft)</label>
                            <input
                                type="number"
                                min="1"
                                step="0.1"
                                value={hallBreadth}
                                onChange={(e) => setHallBreadth(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Number of Tables</label>
                            <input
                                type="number"
                                min="1"
                                value={tables}
                                onChange={(e) => setTables(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Chairs per Table</label>
                            <input
                                type="number"
                                min="1"
                                value={chairsPerTable}
                                onChange={(e) => setChairsPerTable(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Booking Date</label>
                            <input
                                type="date"
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Table Shape</label>
                            <select
                                value={tableShape}
                                onChange={(e) => setTableShape(e.target.value)}
                            >
                                <option value="round">Round</option>
                                <option value="square">Square</option>
                                <option value="rectangular">Rectangular</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Remarks</label>
                        <select
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                        >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                    </div>

                    <div className="custom-fields-panel">
                        <h4>Dynamic Custom Fields (Arbitrary Keys)</h4>
                        <p className="custom-fields-hint">Add any new key-value pairs (e.g. Age, Email, Address, Gender, VIP Tier):</p>

                        <div className="add-field-row">
                            <input
                                type="text"
                                placeholder="Field / Key (e.g. Age, Email, Address)"
                                value={newKey}
                                onChange={(e) => setNewKey(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Value (e.g. 21, kapil@gmail.com)"
                                value={newVal}
                                onChange={(e) => setNewVal(e.target.value)}
                            />
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleAddCustomField}
                            >
                                + Add Field
                            </button>
                        </div>

                        <div className="custom-fields-list">
                            {Object.keys(customFields).length === 0 ? (
                                <div style={{ color: '#666', fontSize: '13px', fontStyle: 'italic', padding: '6px 0' }}>
                                    No custom fields attached yet. Use the inputs above to add keys like Age, Email, Address, etc.
                                </div>
                            ) : (
                                Object.keys(customFields).map((k) => (
                                    <div key={k} className="custom-field-item">
                                        <span className="custom-key-label">{k}:</span>
                                        <input
                                            type="text"
                                            className="custom-value-input"
                                            value={String(customFields[k])}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                setCustomFields((prev) => ({ ...prev, [k]: v }));
                                            }}
                                        />
                                        <button
                                            type="button"
                                            className="btn-remove-field"
                                            onClick={() => handleRemoveCustomField(k)}
                                            title="Delete field"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button
                            type="submit"
                            className="btn btn-save"
                            disabled={isSaving}
                        >
                            {isSaving ? 'Saving Changes...' : 'Save Changes to Admin File'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={isSaving}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/**
 * =====================================================================
 * COMPONENT: AddBookingModal
 * =====================================================================
 */
function AddBookingModal({ onClose, onAdd }) {
    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [hallLength, setHallLength] = useState(30);
    const [hallBreadth, setHallBreadth] = useState(20);
    const [tables, setTables] = useState(5);
    const [chairsPerTable, setChairsPerTable] = useState(8);
    const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
    const [tableShape, setTableShape] = useState('round');
    const [remarks, setRemarks] = useState('No');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        if (!customerName.trim()) {
            alert('Customer name is required.');
            return;
        }

        const phonePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
        if (!phonePattern.test(phone.trim())) {
            alert('Please enter a valid 10-digit Indian phone number.');
            return;
        }

        setIsSubmitting(true);
        try {
            await onAdd({
                customerName: customerName.trim(),
                phone: phone.trim(),
                hallLength: Number(hallLength) || 30,
                hallBreadth: Number(hallBreadth) || 20,
                tables: Number(tables) || 1,
                chairsPerTable: Number(chairsPerTable) || 1,
                eventDate: eventDate,
                tableShape: tableShape,
                remarks: remarks
            });
        } catch (err) {
            alert(err.message || 'Failed to add booking.');
            setIsSubmitting(false);
        }
    }

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-box modal-box-large">
                <div className="modal-header">
                    <h3>Add New Registration (Master JSON)</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Customer Name <span className="required">*</span></label>
                            <input
                                type="text"
                                placeholder="Full Name (e.g. Ramesh Kumar)"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Phone Number <span className="required">*</span></label>
                            <input
                                type="tel"
                                placeholder="10-digit mobile number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                maxLength="15"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Hall Length (ft)</label>
                            <input
                                type="number"
                                min="1"
                                value={hallLength}
                                onChange={(e) => setHallLength(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Hall Breadth (ft)</label>
                            <input
                                type="number"
                                min="1"
                                value={hallBreadth}
                                onChange={(e) => setHallBreadth(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Number of Tables</label>
                            <input
                                type="number"
                                min="1"
                                value={tables}
                                onChange={(e) => setTables(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Chairs per Table</label>
                            <input
                                type="number"
                                min="1"
                                value={chairsPerTable}
                                onChange={(e) => setChairsPerTable(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Booking Date</label>
                            <input
                                type="date"
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                            />
                        </div>

                        <div className="form-group flex-1">
                            <label>Table Shape</label>
                            <select
                                value={tableShape}
                                onChange={(e) => setTableShape(e.target.value)}
                            >
                                <option value="round">Round</option>
                                <option value="square">Square</option>
                                <option value="rectangular">Rectangular</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Remarks</label>
                        <select
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                        >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button
                            type="submit"
                            className="btn btn-save"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Adding...' : 'Add to Admin File (admin-bookings.json)'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/**
 * =====================================================================
 * COMPONENT: ViewModal
 * =====================================================================
 */
function ViewModal({ booking, onClose }) {
    const customerId = booking.customerId || booking.reqId || '-';
    const customerName = booking.customerName || '-';
    const phone = booking.phone || '-';
    const dim = parseDimensions(booking);
    const tables = Number(booking.tables || booking.numberOfTables || 1);
    const chairsPerTable = Number(booking.chairsPerTable || booking.chairs || 1);
    const totalChairs = Number(booking.totalChairs || (tables * chairsPerTable));
    const shape = booking.tableShape || 'round';
    const remarks = booking.remarks || 'No';
    const editCount = typeof booking.editCount === 'number' ? booking.editCount : 0;
    const customFields = extractCustomFields(booking);
    const customKeys = Object.keys(customFields);

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-box modal-box-large">
                <div className="modal-header">
                    <h3>Booking Details &amp; Custom Fields</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
                </div>

                <div className="modal-body">
                    <h4 className="section-title">Standard Registration Details</h4>
                    <div className="details-grid">
                        <div className="detail-item">
                            <div className="label">Customer ID</div>
                            <div className="value cell-id">{customerId}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Customer Name</div>
                            <div className="value">{customerName}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Phone Number</div>
                            <div className="value">{phone}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Event / Booking Date</div>
                            <div className="value">{formatDate(booking.eventDate)}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Hall Dimensions</div>
                            <div className="value">{dim.text}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Table Shape</div>
                            <div className="value" style={{ textTransform: 'capitalize' }}>{shape}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Number of Tables</div>
                            <div className="value">{tables} tables</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Chairs Per Table</div>
                            <div className="value">{chairsPerTable} chairs</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Total Chairs</div>
                            <div className="value">{totalChairs} chairs</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Remarks</div>
                            <div className="value">{remarks}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Registration Created At</div>
                            <div className="value">{formatDateTime(booking.createdAt)}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Last Modified At</div>
                            <div className="value">{formatDateTime(booking.updatedAt)}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Total Profile Edits</div>
                            <div className="value" style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>{editCount}</div>
                        </div>
                    </div>

                    <h4 className="section-title">Dynamic Custom Fields</h4>
                    <div className="details-grid">
                        {customKeys.length === 0 ? (
                            <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                                <div className="value" style={{ color: '#777', fontStyle: 'italic' }}>
                                    No custom fields added yet. (Click EDIT to add custom fields).
                                </div>
                            </div>
                        ) : (
                            customKeys.map((k) => (
                                <div key={k} className="detail-item">
                                    <div className="label">{k}</div>
                                    <div className="value" style={{ color: 'var(--accent-gold)' }}>
                                        {String(customFields[k])}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {booking.layout && Object.keys(booking.layout).length > 0 && (
                        <div className="layout-section" style={{ marginTop: '20px' }}>
                            <h4 className="section-title">Saved Layout Data</h4>
                            <pre className="layout-content">
                                {JSON.stringify(booking.layout, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>

                <div className="modal-actions right-align">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * =====================================================================
 * COMPONENT: EditHistoryModal
 * =====================================================================
 */
function EditHistoryModal({ booking, onClose }) {
    const customerId = booking.customerId || booking.reqId || '-';
    const customerName = booking.customerName || '-';
    const editCount = typeof booking.editCount === 'number' ? booking.editCount : 0;

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-box">
                <div className="modal-header">
                    <h3>Customer Profile Edit Count</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
                </div>

                <div className="modal-body">
                    <div className="edit-count-card">
                        <div className="edit-count-icon">📊</div>
                        <div className="edit-count-display">
                            <span className="count-number">{editCount}</span>
                            <span className="count-subtitle">Total Profile Edits</span>
                        </div>
                    </div>

                    <div className="details-grid single-col">
                        <div className="detail-item">
                            <div className="label">Customer</div>
                            <div className="value">{customerName}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Customer ID</div>
                            <div className="value cell-id">{customerId}</div>
                        </div>
                        <div className="detail-item">
                            <div className="label">Total Profile Edits</div>
                            <div className="value" style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>{editCount}</div>
                        </div>
                    </div>
                </div>

                <div className="modal-actions right-align">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * =====================================================================
 * MAIN APPLICATION COMPONENT: App
 * =====================================================================
 */
function App() {
    const [bookings, setBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('all'); // 'all' or 'edited'
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentFilter, setCurrentFilter] = useState('');
    const [alert, setAlert] = useState(null);

    const [viewBooking, setViewBooking] = useState(null);
    const [editBooking, setEditBooking] = useState(null);
    const [historyBooking, setHistoryBooking] = useState(null);
    const [isAddOpen, setIsAddOpen] = useState(false);

    // Module 4 Slide 13 & 15 React Notification state
    const [reactNotification, setReactNotification] = useState(null);

    async function fetchBookings(showLoading = false) {
        if (showLoading) setIsLoading(true);
        try {
            const res = await fetch(`/api/bookings?_t=${Date.now()}`, {
                cache: 'no-store'
            });
            if (!res.ok) throw new Error('Failed to load bookings.');
            const data = await res.json();
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Fetch error:', err);
            if (showLoading) showAlert(err.message, 'error');
        } finally {
            if (showLoading) setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchBookings(true);

        // Auto-refresh when user switches back to this tab
        const handleFocus = () => fetchBookings(false);
        window.addEventListener('focus', handleFocus);

        // Background poll every 2.5 seconds to auto-detect any changes in Master JSON
        const intervalId = setInterval(() => {
            fetchBookings(false);
        }, 2500);

        return () => {
            window.removeEventListener('focus', handleFocus);
            clearInterval(intervalId);
        };
    }, []);

    function showAlert(message, type = 'success') {
        setAlert({ message, type });
        setTimeout(() => setAlert(null), 5000);
    }

    // Filter logic
    const filteredBookings = useMemo(() => {
        let list = bookings;
        if (activeTab === 'edited') {
            list = list.filter((b) => typeof b.editCount === 'number' && b.editCount > 0);
        }
        const query = (currentFilter || searchQuery).trim().toLowerCase();
        if (!query) return list;

        return list.filter((b) => {
            const cId = String(b.customerId || b.reqId || '').toLowerCase();
            const name = String(b.customerName || '').toLowerCase();
            const phone = String(b.phone || '').toLowerCase();
            return cId.includes(query) || name.includes(query) || phone.includes(query);
        });
    }, [bookings, activeTab, currentFilter, searchQuery]);

    // Save edited booking
    async function handleSaveBooking(customerId, payload) {
        const res = await fetch(`/api/bookings/${encodeURIComponent(customerId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await res.json();
        if (!res.ok) {
            throw new Error(result.message || 'Failed to update booking.');
        }

        // Immediately update React state so the updated data is seen instantly in Experiment 4
        if (result.booking) {
            setBookings((prevBookings) =>
                prevBookings.map((b) => {
                    const bId = String(b.customerId || b.reqId || '').toLowerCase();
                    const targetId = String(customerId).toLowerCase();
                    return bId === targetId ? result.booking : b;
                })
            );
        }

        setEditBooking(null);
        await fetchBookings(false);
        showAlert('✓ Booking updated successfully and saved in Experiment-4/data/admin-bookings.json!', 'success');

        const savedName = (result.booking && result.booking.customerName) || 'Customer';
        const savedCount = (result.booking && result.booking.editCount) || 1;

        // Trigger Module 4 Slide 13 & 15 React Notification
        setReactNotification({
            customerName: savedName,
            customerId: customerId,
            count: savedCount
        });
    }

    // Add new booking
    async function handleAddBooking(payload) {
        const res = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await res.json();
        if (!res.ok) {
            throw new Error(result.message || 'Failed to add booking.');
        }

        if (result.booking) {
            setBookings((prev) => [...prev, result.booking]);
        }

        setIsAddOpen(false);
        await fetchBookings(false);
        showAlert('✓ New booking added successfully to Experiment-4 admin-bookings.json!', 'success');
    }

    // Delete booking
    async function handleDeleteBooking(booking) {
        const cId = booking.customerId || booking.reqId;
        const name = booking.customerName || 'Customer';

        const confirmed = window.confirm(
            `Are you sure you want to delete the booking for '${name}' (${cId})?\nThis will remove it from the master JSON file.`
        );
        if (!confirmed) return;

        try {
            const res = await fetch(`/api/bookings/${encodeURIComponent(cId)}`, {
                method: 'DELETE'
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message || 'Failed to delete booking.');

            setBookings((prev) =>
                prev.filter((b) => {
                    const bId = String(b.customerId || b.reqId || '').toLowerCase();
                    return bId !== String(cId).toLowerCase();
                })
            );

            await fetchBookings(false);
            showAlert(`✓ Booking for '${name}' deleted successfully from Master JSON.`, 'success');
        } catch (err) {
            console.error('Delete error:', err);
            showAlert(err.message, 'error');
        }
    }

    return (
        <div className="app-container">
            <Header />

            <main className="dashboard-container">
                {/* Metrics */}
                <MetricsDashboard bookings={bookings} />

                {/* Controls & Search */}
                <section className="controls-panel">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Search by Customer ID, Name, or Phone..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') setCurrentFilter(searchQuery);
                            }}
                            autoComplete="off"
                        />
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setCurrentFilter(searchQuery)}
                        >
                            Search
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                                setSearchQuery('');
                                setCurrentFilter('');
                            }}
                        >
                            Clear
                        </button>
                    </div>

                    <div className="action-box">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setIsAddOpen(true)}
                            title="Add new registration directly to Master JSON"
                        >
                            <span>➕</span> Add Booking
                        </button>
                        <button
                            type="button"
                            className="btn btn-refresh"
                            onClick={() => {
                                fetchBookings(true);
                                showAlert('Data reloaded from admin-bookings.json.', 'success');
                            }}
                            title="Reload latest records from admin-bookings.json"
                        >
                            <span className="refresh-icon">🔄</span> Refresh
                        </button>
                    </div>
                </section>

                {/* Alert Notification */}
                {alert && (
                    <div className={`alert-banner ${alert.type}`}>
                        <span>{alert.message}</span>
                        <button
                            type="button"
                            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '16px' }}
                            onClick={() => setAlert(null)}
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Registrations Table */}
                <section className="table-section">
                    <div className="table-header-title">
                        <div className="table-header-left">
                            <h2>Master Dining Registrations</h2>
                            <span className="table-subtitle">
                                {filteredBookings.length} of {bookings.length} Records
                            </span>
                        </div>

                        <div className="table-tabs">
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                                onClick={() => setActiveTab('all')}
                            >
                                📋 All Registrations ({bookings.length})
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${activeTab === 'edited' ? 'active' : ''}`}
                                onClick={() => setActiveTab('edited')}
                            >
                                ⭐ Only Edited Records ({bookings.filter((b) => typeof b.editCount === 'number' && b.editCount > 0).length})
                            </button>
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Customer ID</th>
                                    <th>Customer Name</th>
                                    <th>Phone</th>
                                    <th>Hall Dimension</th>
                                    <th>Tables</th>
                                    <th>Chairs / Table</th>
                                    <th>Total Chairs</th>
                                    <th>Booking Date</th>
                                    <th>Shape</th>
                                    <th>Remarks</th>
                                    <th>Edits</th>
                                    <th>Custom Fields</th>
                                    <th className="actions-col">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan="13" className="loading-state">
                                            Loading registrations from bookings.json...
                                        </td>
                                    </tr>
                                ) : filteredBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="13" className="empty-state">
                                            {activeTab === 'edited'
                                                ? 'No edited records found yet. Edit any customer from All Registrations to save their profile.'
                                                : 'No registrations found matching the criteria.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBookings.map((b) => {
                                        const custId = b.customerId || b.reqId || '-';
                                        const dim = parseDimensions(b);
                                        const shape = b.tableShape || 'round';
                                        const remarks = String(b.remarks || 'No').trim();
                                        const remarksClass = getRemarksClass(remarks);
                                        const shapeClass = getShapeClass(shape);
                                        const editCount = typeof b.editCount === 'number' ? b.editCount : 0;
                                        const customFields = extractCustomFields(b);
                                        const customKeys = Object.keys(customFields);
                                        const numTables = Number(b.tables || b.numberOfTables || 1);
                                        const numChairs = Number(b.chairsPerTable || b.chairs || 1);
                                        const totalChairs = Number(b.totalChairs || (numTables * numChairs));

                                        return (
                                            <tr key={custId}>
                                                <td className="cell-id">{custId}</td>
                                                <td><strong>{b.customerName || '-'}</strong></td>
                                                <td>{b.phone || '-'}</td>
                                                <td>{dim.text}</td>
                                                <td>{numTables}</td>
                                                <td>{numChairs}</td>
                                                <td>{totalChairs}</td>
                                                <td>{formatDate(b.eventDate)}</td>
                                                <td><span className={`cell-tag ${shapeClass}`}>{shape}</span></td>
                                                <td><span className={`cell-tag ${remarksClass}`}>{remarks}</span></td>
                                                <td>
                                                    <span
                                                        className="badge-edit-count"
                                                        onClick={() => setHistoryBooking(b)}
                                                        title="Click to view total profile edits"
                                                    >
                                                        ⏱ {editCount}
                                                    </span>
                                                </td>
                                                <td>
                                                    {customKeys.length === 0 ? (
                                                        <span style={{ color: '#666', fontStyle: 'italic' }}>None</span>
                                                    ) : (
                                                        <div className="custom-tags-container">
                                                            {customKeys.map((k) => (
                                                                <span key={k} className="custom-field-pill">
                                                                    {k}: {String(customFields[k])}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="actions-col">
                                                    <button
                                                        type="button"
                                                        className="btn btn-action btn-view"
                                                        onClick={() => setViewBooking(b)}
                                                        title="View customer profile"
                                                    >
                                                        👁 View
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-action btn-edit"
                                                        onClick={() => setEditBooking(b)}
                                                        title="Edit customer details & dynamic fields"
                                                    >
                                                        ✏ Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-action btn-delete"
                                                        onClick={() => handleDeleteBooking(b)}
                                                        title="Delete registration"
                                                    >
                                                        🗑 Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>

            {/* Modals */}
            {viewBooking && (
                <ViewModal
                    booking={viewBooking}
                    onClose={() => setViewBooking(null)}
                />
            )}

            {editBooking && (
                <EditBookingModal
                    booking={editBooking}
                    onClose={() => setEditBooking(null)}
                    onSave={handleSaveBooking}
                />
            )}

            {historyBooking && (
                <EditHistoryModal
                    booking={historyBooking}
                    onClose={() => setHistoryBooking(null)}
                />
            )}

            {isAddOpen && (
                <AddBookingModal
                    onClose={() => setIsAddOpen(false)}
                    onAdd={handleAddBooking}
                />
            )}

            {/* Module 4 Slide 13 & 15 React Notification Component */}
            {reactNotification && (
                <CustomerUpdateCard
                    customerName={reactNotification.customerName}
                    customerId={reactNotification.customerId}
                    count={reactNotification.count}
                    onClose={() => setReactNotification(null)}
                />
            )}
        </div>
    );
}

// Mount the React Application
const rootElement = document.getElementById('root');
if (rootElement) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(<App />);
}
