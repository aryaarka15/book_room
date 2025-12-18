// ============================================
// MAIN APPLICATION FILE
// ============================================

// Initialize application based on current page
function initApp() {
    console.log('MeetSpace Application Starting...');
    
    // Initialize core utilities
    if (typeof initApp === 'function') {
        initApp();
    }
    
    // Get current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Initialize page-specific functionality
    switch(currentPage) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'rooms.html':
            initRoomsPage();
            break;
        case 'booking-form.html':
            initBookingForm();
            break;
        case 'my-bookings.html':
            initMyBookingsPage();
            break;
        case 'login.html':
            initLoginPage();
            break;
        case 'register.html':
            initRegisterPage();
            break;
        case 'dashboard.html':
            initAdminDashboard();
            break;
        case 'admin-rooms.html':
            initAdminRoomsPage();
            break;
        case 'admin-bookings.html':
            initAdminBookingsPage();
            break;
        case 'admin-users.html':
            initAdminUsersPage();
            break;
        default:
            console.log(`No specific initialization for page: ${currentPage}`);
    }
    
    // Setup common event listeners
    setupCommonListeners();
    
    console.log('Application initialized successfully');
}

// Initialize home page
function initHomePage() {
    console.log('Initializing home page...');
    loadRoomPreview();
}

// Load room preview for home page
function loadRoomPreview() {
    const roomsPreview = document.getElementById('rooms-preview');
    if (!roomsPreview) return;
    
    // Get available rooms (max 4)
    const availableRooms = mockData.rooms
        .filter(room => room.status === 'available')
        .slice(0, 4);
    
    roomsPreview.innerHTML = availableRooms.map(room => `
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div class="h-48 bg-gray-300 dark:bg-gray-700 relative">
                <div class="absolute top-3 right-3 ${getStatusColor(room.status)} text-xs font-medium px-3 py-1 rounded-full">
                    Available
                </div>
            </div>
            <div class="p-5">
                <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-2">${room.name}</h3>
                <p class="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">${room.description}</p>
                <div class="flex items-center justify-between">
                    <div class="flex items-center text-gray-500 dark:text-gray-400">
                        <i class="fas fa-users mr-2"></i>
                        <span class="text-sm">${room.capacity} people</span>
                    </div>
                    <a href="rooms.html" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition duration-300">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

// Initialize my bookings page
function initMyBookingsPage() {
    console.log('Initializing my bookings page...');
    loadMyBookings();
    setupBookingFilters();
}

// Load my bookings
function loadMyBookings() {
    const bookingsContainer = document.getElementById('bookings-container');
    if (!bookingsContainer) return;
    
    if (!isLoggedIn()) {
        bookingsContainer.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-sign-in-alt text-4xl text-gray-400 dark:text-gray-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Please Login</h3>
                <p class="text-gray-500 dark:text-gray-400 mb-6">You need to login to view your bookings.</p>
                <a href="login.html" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-300">
                    <i class="fas fa-sign-in-alt mr-2"></i> Login
                </a>
            </div>
        `;
        return;
    }
    
    const userBookings = getBookingsByUserId(appState.currentUser.id);
    
    if (userBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-calendar-times text-4xl text-gray-400 dark:text-gray-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No bookings yet</h3>
                <p class="text-gray-500 dark:text-gray-400 mb-6">You haven't made any room bookings yet.</p>
                <a href="rooms.html" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-300">
                    <i class="fas fa-calendar-plus mr-2"></i> Book a Room
                </a>
            </div>
        `;
        return;
    }
    
    // Create bookings table
    bookingsContainer.innerHTML = `
        <div class="overflow-x-auto">
            <table class="w-full">
                <thead class="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Room</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date & Time</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Purpose</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                    ${userBookings.map(booking => `
                        <tr class="booking-row" data-booking-id="${booking.id}" data-status="${booking.status}">
                            <td class="px-6 py-4">
                                <div class="font-medium text-gray-800 dark:text-white">${booking.roomName}</div>
                            </td>
                            <td class="px-6 py-4">
                                <div class="text-sm text-gray-800 dark:text-white">${formatDate(booking.date)}</div>
                                <div class="text-sm text-gray-500 dark:text-gray-400">${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}</div>
                            </td>
                            <td class="px-6 py-4">
                                <div class="text-sm text-gray-800 dark:text-white">${booking.purpose}</div>
                                ${booking.notes ? `<div class="text-xs text-gray-500 dark:text-gray-400 mt-1">${booking.notes}</div>` : ''}
                            </td>
                            <td class="px-6 py-4">
                                <span class="px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}">
                                    ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                ${booking.status === 'pending' ? 
                                    `<button onclick="cancelMyBooking(${booking.id})" class="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm font-medium">
                                        Cancel
                                    </button>` : 
                                    `<span class="text-gray-500 dark:text-gray-400 text-sm">No actions</span>`
                                }
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Setup booking filters
function setupBookingFilters() {
    const filterButtons = document.querySelectorAll('#filter-all, #filter-pending, #filter-approved, #filter-rejected');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const status = this.id.replace('filter-', '');
            filterMyBookings(status);
        });
    });
}

// Filter my bookings
function filterMyBookings(status) {
    // Update active filter button
    document.querySelectorAll('#filter-all, #filter-pending, #filter-approved, #filter-rejected').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
    });
    
    const activeBtn = document.getElementById(`filter-${status}`);
    if (activeBtn) {
        activeBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
        activeBtn.classList.add('bg-blue-600', 'text-white');
    }
    
    // Show/hide booking rows
    document.querySelectorAll('.booking-row').forEach(row => {
        if (status === 'all' || row.dataset.status === status) {
            row.style.display = 'table-row';
        } else {
            row.style.display = 'none';
        }
    });
}

// Cancel my booking
function cancelMyBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return false;
    }
    
    const bookingIndex = mockData.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex !== -1) {
        const booking = mockData.bookings[bookingIndex];
        
        // Only allow cancellation of pending bookings
        if (booking.status !== 'pending') {
            showToast('Only pending bookings can be cancelled', 'error');
            return false;
        }
        
        // Check if booking is in the future
        const bookingDate = new Date(booking.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (bookingDate < today) {
            showToast('Cannot cancel past bookings', 'error');
            return false;
        }
        
        mockData.bookings.splice(bookingIndex, 1);
        showToast('Booking cancelled successfully', 'success');
        loadMyBookings();
        return true;
    }
    
    showToast('Booking not found', 'error');
    return false;
}

// Setup common event listeners
function setupCommonListeners() {
    // Mobile menu toggle
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    if (mobileMenuButton) {
        mobileMenuButton.addEventListener('click', function() {
            const mobileMenu = document.getElementById('mobile-menu');
            if (mobileMenu) {
                mobileMenu.classList.toggle('hidden');
                this.innerHTML = mobileMenu.classList.contains('hidden') 
                    ? '<i class="fas fa-bars text-xl"></i>' 
                    : '<i class="fas fa-times text-xl"></i>';
            }
        });
    }
    
    // Theme toggle
    document.getElementById('theme-toggle')?.addEventListener('click', toggleDarkMode);
    document.getElementById('theme-toggle-mobile')?.addEventListener('click', toggleDarkMode);
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Make functions available globally
    window.cancelMyBooking = cancelMyBooking;
    window.filterMyBookings = filterMyBookings;
}

// Check page accessibility
function checkPageAccessibility() {
    const currentPage = window.location.pathname;
    const protectedPages = [
        '/booking-form.html',
        '/my-bookings.html',
        '/admin/dashboard.html',
        '/admin/rooms.html',
        '/admin/bookings.html',
        '/admin/users.html'
    ];
    
    const isProtected = protectedPages.some(page => currentPage.includes(page));
    const isAdminPage = currentPage.includes('/admin/');
    
    if (isProtected && !isLoggedIn()) {
        showToast('Please login to access this page', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return false;
    }
    
    if (isAdminPage && !isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return false;
    }
    
    return true;
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize app
    initApp();
    
    // Check page accessibility
    checkPageAccessibility();
    
    // Show welcome message if just logged in
    const justLoggedIn = sessionStorage.getItem('justLoggedIn');
    if (justLoggedIn && appState.currentUser) {
        showToast(`Welcome, ${appState.currentUser.name}!`, 'success');
        sessionStorage.removeItem('justLoggedIn');
    }
});

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initApp,
        initHomePage,
        loadRoomPreview,
        initMyBookingsPage,
        loadMyBookings,
        setupBookingFilters,
        filterMyBookings,
        cancelMyBooking,
        setupCommonListeners,
        checkPageAccessibility
    };
}