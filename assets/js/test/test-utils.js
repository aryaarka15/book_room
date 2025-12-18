// ============================================
// TEST FILE FOR UTILS.JS
// ============================================

// Test function to run all utility tests
function runUtilsTests() {
    console.log('🚀 Running Utility Tests...\n');
    
    const tests = [
        testFormatDate,
        testFormatTime,
        testGetStatusColor,
        testIsValidTimeRange,
        testIsValidDate,
        testGetRoomById,
        testGetUserById,
        testGetBookingsByUserId,
        testHasBookingConflict
    ];
    
    let passed = 0;
    let failed = 0;
    
    tests.forEach(test => {
        try {
            if (test()) {
                console.log(`✅ ${test.name} - PASSED`);
                passed++;
            } else {
                console.log(`❌ ${test.name} - FAILED`);
                failed++;
            }
        } catch (error) {
            console.log(`❌ ${test.name} - ERROR: ${error.message}`);
            failed++;
        }
    });
    
    console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
    return failed === 0;
}

// Test formatDate function
function testFormatDate() {
    const testDate = '2023-11-15';
    const formatted = formatDate(testDate);
    return formatted === 'Nov 15, 2023';
}

// Test formatTime function
function testFormatTime() {
    const tests = [
        { input: '09:00', expected: '9:00 AM' },
        { input: '14:30', expected: '2:30 PM' },
        { input: '12:00', expected: '12:00 PM' },
        { input: '00:00', expected: '12:00 AM' }
    ];
    
    return tests.every(test => formatTime(test.input) === test.expected);
}

// Test getStatusColor function
function testGetStatusColor() {
    const tests = [
        { status: 'available', shouldContain: 'green' },
        { status: 'unavailable', shouldContain: 'red' },
        { status: 'pending', shouldContain: 'yellow' },
        { status: 'approved', shouldContain: 'green' },
        { status: 'rejected', shouldContain: 'red' }
    ];
    
    return tests.every(test => getStatusColor(test.status).includes(test.shouldContain));
}

// Test isValidTimeRange function
function testIsValidTimeRange() {
    const tests = [
        { start: '09:00', end: '10:00', expected: true },
        { start: '14:00', end: '14:00', expected: false },
        { start: '15:00', end: '14:00', expected: false },
        { start: '', end: '10:00', expected: false }
    ];
    
    return tests.every(test => isValidTimeRange(test.start, test.end) === test.expected);
}

// Test isValidDate function
function testIsValidDate() {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const tests = [
        { date: tomorrow.toISOString().split('T')[0], expected: true },
        { date: today.toISOString().split('T')[0], expected: true },
        { date: yesterday.toISOString().split('T')[0], expected: false },
        { date: 'invalid-date', expected: false }
    ];
    
    return tests.every(test => isValidDate(test.date) === test.expected);
}

// Test getRoomById function
function testGetRoomById() {
    const room = getRoomById(1);
    return room && room.id === 1 && room.name === 'Conference Room A';
}

// Test getUserById function
function testGetUserById() {
    const user = getUserById(1);
    return user && user.id === 1 && user.name === 'John Doe';
}

// Test getBookingsByUserId function
function testGetBookingsByUserId() {
    const bookings = getBookingsByUserId(1);
    return Array.isArray(bookings) && bookings.every(b => b.userId === 1);
}

// Test hasBookingConflict function
function testHasBookingConflict() {
    // Test with existing booking
    const hasConflict = hasBookingConflict(1, '2023-11-15', '09:00', '11:00');
    const noConflict = hasBookingConflict(1, '2023-11-15', '07:00', '08:00');
    
    return hasConflict === true && noConflict === false;
}

// Run tests when file is loaded
if (typeof window !== 'undefined') {
    // Run tests in browser
    window.runUtilsTests = runUtilsTests;
    
    // Add test button for manual testing
    document.addEventListener('DOMContentLoaded', function() {
        const testBtn = document.createElement('button');
        testBtn.textContent = 'Run Utility Tests';
        testBtn.className = 'fixed bottom-4 right-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg z-50';
        testBtn.onclick = function() {
            console.clear();
            runUtilsTests();
        };
        document.body.appendChild(testBtn);
    });
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runUtilsTests,
        testFormatDate,
        testFormatTime,
        testGetStatusColor,
        testIsValidTimeRange,
        testIsValidDate,
        testGetRoomById,
        testGetUserById,
        testGetBookingsByUserId,
        testHasBookingConflict
    };
}