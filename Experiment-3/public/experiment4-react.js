/**
 * =====================================================================
 * EXPERIMENT 4: REACT.JS STATE & PROPS INTEGRATION
 * =====================================================================
 * Curriculum Reference: Module 4 PPT
 * - Slide 13: Functional Component & useState Hook (State Management)
 *   -> Initializes updateCount state with default value 0.
 *   -> Dynamically increments and re-renders on update.
 * - Slide 15: React Properties (props)
 *   -> Passes customerName and customerId from parent caller to component.
 *
 * Requirements:
 * 1. Customer name and customer ID automatically displayed via props.
 * 2. Update message shows sequential count in natural words:
 *    - 1st update: "Good, your detail is updated one time."
 *    - 2nd update: "Good, your detail is updated second time."
 *    - 3rd update: "Good, your detail is updated third time."
 * 3. Default state starts at 0 (no update message when newly created).
 * 4. Callable function triggered on click of the update button.
 * =====================================================================
 */

(function (global) {
    'use strict';

    // Verify React and ReactDOM are available
    if (typeof React === 'undefined' || typeof ReactDOM === 'undefined') {
        console.error('[Experiment 4 React] React or ReactDOM is not loaded. Please ensure react.development.js and react-dom.development.js are included.');
        return;
    }

    const { useState, useEffect } = React;
    const e = React.createElement;

    // Helper to format update count into ordinal words as requested by professor
    function formatUpdateTimes(count) {
        if (count === 1) return 'one time';
        if (count === 2) return 'second time';
        if (count === 3) return 'third time';
        if (count === 4) return 'fourth time';
        if (count === 5) return 'fifth time';
        return `${count} times`;
    }

    /**
     * React Functional Component: CustomerUpdateCard
     * Demonstrates Module 4 Slide 13 (useState) and Slide 15 (props)
     * 
     * @param {Object} props
     * @param {string} props.customerName - Customer Name passed via props (Slide 15)
     * @param {string} props.customerId   - Customer ID passed via props (Slide 15)
     * @param {number} props.initialCount - Initial update count passed to useState (Slide 13)
     * @param {Function} props.onClose    - Callback function to dismiss notification
     */
    function CustomerUpdateCard(props) {
        // Slide 13: useState Hook initialized with current update count
        // When first created, count is 0; when updated, increments to 1, 2, 3...
        const [updateCount, setUpdateCount] = useState(props.initialCount || 0);
        const [visible, setVisible] = useState(true);

        // Update internal state if props change
        useEffect(() => {
            if (props.initialCount !== undefined) {
                setUpdateCount(props.initialCount);
            }
        }, [props.initialCount]);

        if (!visible || updateCount <= 0) {
            return null;
        }

        const timesWord = formatUpdateTimes(updateCount);

        return e('div', { className: 'react-update-overlay' },
            e('div', { className: 'react-update-modal' },
                // Header Badge highlighting React.js Slide 13 & 15
                e('div', { className: 'react-badge-header' },
                    e('span', { className: 'react-spin-icon' }, '⚛'),
                    e('span', null, 'React.js Component &bull; Module 4 (useState & props)')
                ),

                // Success checkmark icon
                e('div', { className: 'react-success-circle' }, '✓'),

                // Main Title
                e('h3', { className: 'react-modal-title' }, 'Profile Update Confirmed'),

                // Slide 15: Customer Name from props
                e('p', { className: 'react-greeting-text' },
                    'Thank you, ',
                    e('strong', { className: 'react-highlight-name' }, props.customerName),
                    '!'
                ),

                // Slide 15: Customer ID from props
                e('div', { className: 'react-customer-id-box' },
                    'Customer ID: ',
                    e('span', { className: 'react-id-code' }, props.customerId)
                ),

                // Slide 13: Dynamic message based on useState updateCount
                e('div', { className: 'react-message-card' },
                    e('span', { className: 'react-flash-icon' }, '⚡'),
                    e('div', { className: 'react-message-content' },
                        e('p', { className: 'react-primary-message' },
                            'Good, your detail is updated ',
                            e('strong', { className: 'react-count-word' }, timesWord),
                            '.'
                        ),
                        e('p', { className: 'react-sub-message' },
                            'You have updated your record ',
                            e('span', { className: 'react-count-number' }, `${updateCount} time${updateCount > 1 ? 's' : ''}`),
                            '.'
                        )
                    )
                ),

                // Academic note explaining State & Props in this component
                e('div', { className: 'react-tech-note' },
                    e('small', null,
                        '⚛ Managed by React State (',
                        e('code', null, `useState(${updateCount})`),
                        ') & passed via Properties (',
                        e('code', null, 'props.customerName'),
                        ', ',
                        e('code', null, 'props.customerId'),
                        ')'
                    )
                ),

                // Modal Close / Acknowledge Action Button
                e('div', { className: 'react-actions-row' },
                    e('button', {
                        type: 'button',
                        className: 'btn btn-primary react-ok-btn',
                        onClick: () => {
                            setVisible(false);
                            if (typeof props.onClose === 'function') {
                                props.onClose();
                            }
                        }
                    }, 'OK')
                )
            )
        );
    }

    // Keep reference to root container
    let reactRootInstance = null;

    /**
     * Primary Function: onCustomerUpdateClick
     * "Write it like a function. On click you call that function, that's it."
     * 
     * Called whenever the user clicks the update button to save modified record.
     * 
     * @param {Object} customerData
     * @param {string} customerData.customerId   - Unique customer ID
     * @param {string} customerData.customerName - Locked customer username
     * @param {number} customerData.count        - Current update count
     */
    function onCustomerUpdateClick(customerData) {
        if (!customerData) return;

        let mountNode = document.getElementById('reactUpdateNotificationRoot');
        if (!mountNode) {
            mountNode = document.createElement('div');
            mountNode.id = 'reactUpdateNotificationRoot';
            document.body.appendChild(mountNode);
        }

        if (!reactRootInstance) {
            reactRootInstance = ReactDOM.createRoot(mountNode);
        }

        // Render the React Functional Component with props (Slide 15) and useState (Slide 13)
        reactRootInstance.render(
            e(CustomerUpdateCard, {
                customerId: customerData.customerId || 'CUST-00001',
                customerName: customerData.customerName || 'Customer',
                initialCount: Number(customerData.count !== undefined ? customerData.count : 1),
                onClose: () => {
                    // Reset container on dismissal
                    if (reactRootInstance) {
                        reactRootInstance.render(null);
                    }
                }
            })
        );
    }

    // Export to global window scope so update button can call it on click
    global.onCustomerUpdateClick = onCustomerUpdateClick;
    global.triggerReactUpdateNotification = onCustomerUpdateClick;
    global.CustomerUpdateCard = CustomerUpdateCard;

    console.log('[Experiment 4] React.js Module 4 (useState + props) loaded successfully.');

})(window);

