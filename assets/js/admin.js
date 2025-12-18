// ============================================
// ADMIN FUNCTIONS
// ============================================

// Initialize admin dashboard
function initAdminDashboard() {
    console.log('Initializing admin dashboard...');
    
    if (!isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return false;
    }
    
    // Load dashboard statistics
    loadDashboardStats();
    
    // Load recent bookings
    loadRecentBookings();
    
    // Setup admin navigation
    setupAdminNavigation();
    
    console.log('Admin dashboard initialized');
    return true;
}

// Load dashboard statistics
function loadDashboardStats() {
    console.log('Loading dashboard statistics...');
    
    // Room statistics
    const roomStats = getRoomStatistics();
    
    // Booking statistics
    const totalBookings = mockData.bookings.length;
    const pendingBookings = getPendingBookings().length;
    const approvedBookings = mockData.bookings.filter(b => b.status === 'approved').length;
    const rejectedBookings = mockData.bookings.filter(b => b.status === 'rejected').length;
    
    // User statistics
    const totalUsers = mockData.users.length;
    const adminUsers = mockData.users.filter(u => u.role === 'admin').length;
    const regularUsers = totalUsers - adminUsers;
    
    // Update dashboard stats
    updateStatCard('total-rooms', roomStats.totalRooms);
    updateStatCard('available-rooms', roomStats.availableRooms);
    updateStatCard('pending-bookings', pendingBookings);
    updateStatCard('total-users', totalUsers);
    
    // Update availability rate
    const availabilityRateEl = document.getElementById('availability-rate');
    if (availabilityRateEl) {
        availabilityRateEl.textContent = `${roomStats.availabilityRate}%`;
    }
    
    // Update booking distribution
    updateBookingDistributionChart(totalBookings, pendingBookings, approvedBookings, rejectedBookings);
    
    console.log('Dashboard statistics loaded');
    return {
        roomStats,
        bookingStats: { totalBookings, pendingBookings, approvedBookings, rejectedBookings },
        userStats: { totalUsers, adminUsers, regularUsers }
    };
}

// Update stat card
function updateStatCard(cardId, value) {
    const card = document.getElementById(cardId);
    if (card) {
        // Animate counter
        animateCounter(card, value);
    }
}

// Animate counter
function animateCounter(element, targetValue) {
    const currentValue = parseInt(element.textContent) || 0;
    const duration = 1000; // 1 second
    const steps = 60;
    const increment = (targetValue - currentValue) / steps;
    let currentStep = 0;
    
    const timer = setInterval(() => {
        currentStep++;
        const newValue = Math.round(currentValue + (increment * currentStep));
        element.textContent = newValue;
        
        if (currentStep >= steps) {
            element.textContent = targetValue;
            clearInterval(timer);
        }
    }, duration / steps);
}

// Update booking distribution chart
function updateBookingDistributionChart(total, pending, approved, rejected) {
    const chartContainer = document.getElementById('booking-distribution-chart');
    if (!chartContainer) return;
    
    if (total === 0) {
        chartContainer.innerHTML = `
            <div class="text-center py-8">
                <i class="fas fa-chart-pie text-4xl text-gray-400 dark:text-gray-500 mb-4"></i>
                <p class="text-gray-500 dark:text-gray-400">No booking data available</p>
            </div>
        `;
        return;
    }
    
    const percentages = {
        pending: (pending / total * 100).toFixed(1),
        approved: (approved / total * 100).toFixed(1),
        rejected: (rejected / total * 100).toFixed(1)
    };
    
    chartContainer.innerHTML = `
        <div class="grid grid-cols-3 gap-4">
            <div class="text-center">
                <div class="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">${pending}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">Pending</div>
                <div class="text-xs text-gray-400 dark:text-gray-500">${percentages.pending}%</div>
            </div>
            <div class="text-center">
                <div class="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">${approved}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">Approved</div>
                <div class="text-xs text-gray-400 dark:text-gray-500">${percentages.approved}%</div>
            </div>
            <div class="text-center">
                <div class="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">${rejected}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">Rejected</div>
                <div class="text-xs text-gray-400 dark:text-gray-500">${percentages.rejected}%</div>
            </div>
        </div>
        <div class="mt-4 h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full flex">
                <div class="bg-yellow-500" style="width: ${percentages.pending}%"></div>
                <div class="bg-green-500" style="width: ${percentages.approved}%"></div>
                <div class="bg-red-500" style="width: ${percentages.rejected}%"></div>
            </div>
        </div>
    `;
}

// Load recent bookings
function loadRecentBookings() {
    const recentBookingsContainer = document.getElementById('recent-bookings');
    if (!recentBookingsContainer) return;
    
    // Get recent bookings (last 5)
    const recentBookings = [...mockData.bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentBookings.length === 0) {
        recentBookingsContainer.innerHTML = `
            <tr>
                <td colspan="5" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    <i class="fas fa-inbox text-3xl mb-2"></i>
                    <p>No bookings found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    recentBookingsContainer.innerHTML = recentBookings.map(booking => `
        <tr>
            <td class="px-6 py-4">
                <div class="flex items-center">
                    <img src="${getUserById(booking.userId)?.avatar || 'https://ui-avatars.com/api/?name=User&background=6366f1&color=fff'}" 
                         alt="User" class="w-8 h-8 rounded-full mr-3">
                    <div>
                        <div class="font-medium text-gray-800 dark:text-white">${booking.userName}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">${getUserById(booking.userId)?.email || 'N/A'}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-800 dark:text-white">${booking.roomName}</div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-800 dark:text-white">${formatDate(booking.date)}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}</div>
            </td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}">
                    ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
            </td>
            <td class="px-6 py-4">
                <button onclick="viewBookingDetails(${booking.id})" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm">
                    <i class="fas fa-eye mr-1"></i> View
                </button>
            </td>
        </tr>
    `).join('');
}

// Setup admin navigation
function setupAdminNavigation() {
    // Highlight current page in navigation
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.admin-nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes(currentPage)) {
            link.classList.add('bg-gray-100', 'dark:bg-gray-700', 'text-blue-600', 'dark:text-blue-400');
            link.classList.remove('text-gray-700', 'dark:text-gray-300');
        }
    });
}

// Initialize admin bookings page
function initAdminBookingsPage() {
    console.log('Initializing admin bookings page...');
    
    if (!isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return false;
    }
    
    // Load bookings
    loadAdminBookings('pending');
    
    // Setup booking tabs
    setupBookingTabs();
    
    // Setup booking actions
    setupBookingActions();
    
    return true;
}

// Load admin bookings
function loadAdminBookings(filter = 'pending') {
    const bookingsContainer = document.getElementById('bookings-container');
    if (!bookingsContainer) return false;
    
    let filteredBookings = [...mockData.bookings];
    
    if (filter !== 'all') {
        filteredBookings = filteredBookings.filter(booking => booking.status === filter);
    }
    
    // Sort by creation date (newest first)
    filteredBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    if (filteredBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-inbox text-4xl text-gray-400 dark:text-gray-500 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No ${filter} bookings</h3>
                <p class="text-gray-500 dark:text-gray-400">There are no ${filter} bookings at the moment.</p>
            </div>
        `;
        return false;
    }
    
    bookingsContainer.innerHTML = filteredBookings.map(booking => createAdminBookingCard(booking)).join('');
    return true;
}

// Create admin booking card
function createAdminBookingCard(booking) {
    const user = getUserById(booking.userId);
    const room = getRoomById(booking.roomId);
    
    return `
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-4" data-booking-id="${booking.id}" data-status="${booking.status}">
            <div class="flex flex-col md:flex-row md:items-center justify-between mb-4">
                <div>
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white">${booking.roomName}</h3>
                    <div class="flex items-center mt-1">
                        <img src="${user?.avatar || 'https://ui-avatars.com/api/?name=User&background=6366f1&color=fff'}" 
                             alt="User" class="w-6 h-6 rounded-full mr-2">
                        <span class="text-sm text-gray-600 dark:text-gray-400">${booking.userName}</span>
                        <span class="mx-2 text-gray-400">•</span>
                        <span class="text-sm text-gray-600 dark:text-gray-400">${formatDate(booking.date)}</span>
                        <span class="mx-2 text-gray-400">•</span>
                        <span class="text-sm text-gray-600 dark:text-gray-400">${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}</span>
                    </div>
                </div>
                
                <div class="mt-3 md:mt-0">
                    <span class="px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}">
                        ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                </div>
            </div>
            
            <div class="mb-4">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Purpose:</p>
                <p class="text-gray-800 dark:text-white">${booking.purpose}</p>
                ${booking.notes ? `<p class="text-sm text-gray-600 dark:text-gray-400 mt-1"><strong>Notes:</strong> ${booking.notes}</p>` : ''}
                ${room ? `<p class="text-sm text-gray-600 dark:text-gray-400 mt-1"><strong>Capacity:</strong> ${room.capacity} people</p>` : ''}
            </div>
            
            <div class="flex justify-end space-x-3">
                ${booking.status === 'pending' ? `
                    <button onclick="approveBooking(${booking.id})" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition duration-300 text-sm">
                        <i class="fas fa-check mr-2"></i> Approve
                    </button>
                    <button onclick="rejectBooking(${booking.id})" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition duration-300 text-sm">
                        <i class="fas fa-times mr-2"></i> Reject
                    </button>
                ` : ''}
                <button onclick="viewBookingDetails(${booking.id})" class="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-4 py-2 rounded-lg font-medium transition duration-300 text-sm">
                    <i class="fas fa-eye mr-2"></i> Details
                </button>
                ${booking.status !== 'pending' ? `
                    <button onclick="deleteBooking(${booking.id})" class="bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg font-medium transition duration-300 text-sm">
                        <i class="fas fa-trash mr-2"></i> Delete
                    </button>
                ` : ''}
            </div>
        </div>
    `;
}

// Setup booking tabs
function setupBookingTabs() {
    const tabs = ['pending', 'approved', 'rejected', 'all'];
    
    tabs.forEach(tab => {
        const tabButton = document.getElementById(`tab-${tab}`);
        if (tabButton) {
            tabButton.addEventListener('click', () => {
                // Update active tab
                updateActiveBookingTab(tab);
                
                // Load bookings for this tab
                loadAdminBookings(tab);
            });
        }
    });
}

// Update active booking tab
function updateActiveBookingTab(activeTab) {
    const tabs = ['pending', 'approved', 'rejected', 'all'];
    
    tabs.forEach(tab => {
        const tabElement = document.getElementById(`tab-${tab}`);
        if (tabElement) {
            if (tab === activeTab) {
                tabElement.classList.add('border-b-2', 'border-blue-600', 'text-blue-600', 'dark:text-blue-400', 'dark:border-blue-400');
                tabElement.classList.remove('text-gray-600', 'dark:text-gray-400');
            } else {
                tabElement.classList.remove('border-b-2', 'border-blue-600', 'text-blue-600', 'dark:text-blue-400', 'dark:border-blue-400');
                tabElement.classList.add('text-gray-600', 'dark:text-gray-400');
            }
        }
    });
}

// Setup booking actions
function setupBookingActions() {
    // Make functions available globally for onclick handlers
    window.approveBooking = approveBooking;
    window.rejectBooking = rejectBooking;
    window.viewBookingDetails = viewBookingDetails;
    window.deleteBooking = deleteBooking;
}

// Approve booking
function approveBooking(bookingId) {
    console.log(`Approving booking ${bookingId}`);
    
    const booking = mockData.bookings.find(b => b.id === bookingId);
    if (!booking) {
        showToast('Booking not found', 'error');
        return false;
    }
    
    if (booking.status !== 'pending') {
        showToast('Only pending bookings can be approved', 'error');
        return false;
    }
    
    // Check for conflicts
    const conflict = hasBookingConflict(booking.roomId, booking.date, booking.startTime, booking.endTime, bookingId);
    if (conflict) {
        showToast('Cannot approve due to scheduling conflict', 'error');
        return false;
    }
    
    booking.status = 'approved';
    booking.updatedAt = new Date().toISOString();
    
    showToast('Booking approved successfully', 'success');
    
    // Reload bookings
    loadAdminBookings('pending');
    
    return true;
}

// Reject booking
function rejectBooking(bookingId) {
    console.log(`Rejecting booking ${bookingId}`);
    
    const booking = mockData.bookings.find(b => b.id === bookingId);
    if (!booking) {
        showToast('Booking not found', 'error');
        return false;
    }
    
    if (booking.status !== 'pending') {
        showToast('Only pending bookings can be rejected', 'error');
        return false;
    }
    
    const reason = prompt('Please provide a reason for rejection (optional):');
    
    booking.status = 'rejected';
    booking.rejectionReason = reason || '';
    booking.updatedAt = new Date().toISOString();
    
    showToast('Booking rejected successfully', 'success');
    
    // Reload bookings
    loadAdminBookings('pending');
    
    return true;
}

// View booking details
function viewBookingDetails(bookingId) {
    const booking = mockData.bookings.find(b => b.id === bookingId);
    if (!booking) {
        showToast('Booking not found', 'error');
        return false;
    }
    
    const user = getUserById(booking.userId);
    const room = getRoomById(booking.roomId);
    
    const details = `
        <div class="space-y-3">
            <div>
                <strong>Room:</strong> ${booking.roomName}
            </div>
            <div>
                <strong>User:</strong> ${booking.userName} (${user?.email || 'N/A'})
            </div>
            <div>
                <strong>Date:</strong> ${formatDate(booking.date)}
            </div>
            <div>
                <strong>Time:</strong> ${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}
            </div>
            <div>
                <strong>Purpose:</strong> ${booking.purpose}
            </div>
            ${booking.notes ? `<div><strong>Notes:</strong> ${booking.notes}</div>` : ''}
            ${room ? `<div><strong>Room Capacity:</strong> ${room.capacity} people</div>` : ''}
            ${room ? `<div><strong>Room Amenities:</strong> ${room.amenities.join(', ')}</div>` : ''}
            <div>
                <strong>Status:</strong> <span class="${getStatusColor(booking.status)} px-2 py-1 rounded-full text-xs">${booking.status}</span>
            </div>
            <div>
                <strong>Submitted:</strong> ${new Date(booking.createdAt).toLocaleString()}
            </div>
            ${booking.updatedAt ? `<div><strong>Last Updated:</strong> ${new Date(booking.updatedAt).toLocaleString()}</div>` : ''}
            ${booking.rejectionReason ? `<div><strong>Rejection Reason:</strong> ${booking.rejectionReason}</div>` : ''}
        </div>
    `;
    
    // Show in modal or alert
    if (document.getElementById('booking-details-modal')) {
        // Use modal if available
        document.getElementById('booking-details-content').innerHTML = details;
        document.getElementById('booking-details-modal').classList.remove('hidden');
    } else {
        // Fallback to alert
        alert(`Booking Details:\n\n${details.replace(/<[^>]*>/g, '')}`);
    }
    
    return true;
}

// Delete booking
function deleteBooking(bookingId) {
    console.log(`Deleting booking ${bookingId}`);
    
    const booking = mockData.bookings.find(b => b.id === bookingId);
    if (!booking) {
        showToast('Booking not found', 'error');
        return false;
    }
    
    if (booking.status === 'pending') {
        showToast('Pending bookings cannot be deleted. Please approve or reject first.', 'error');
        return false;
    }
    
    if (!confirm(`Are you sure you want to delete this booking?\n\nRoom: ${booking.roomName}\nDate: ${booking.date}\nUser: ${booking.userName}`)) {
        return false;
    }
    
    const bookingIndex = mockData.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex !== -1) {
        mockData.bookings.splice(bookingIndex, 1);
        showToast('Booking deleted successfully', 'success');
        
        // Reload bookings
        const currentFilter = document.querySelector('[id^="tab-"].border-b-2')?.id.replace('tab-', '') || 'pending';
        loadAdminBookings(currentFilter);
        
        return true;
    }
    
    return false;
}

// Initialize admin users page
function initAdminUsersPage() {
    console.log('Initializing admin users page...');
    
    if (!isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return false;
    }
    
    // Load users
    loadAdminUsers();
    
    // Setup user actions
    setupUserActions();
    
    return true;
}

// Load admin users
function loadAdminUsers() {
    const usersTableBody = document.getElementById('users-table-body');
    if (!usersTableBody) return false;
    
    try {
        usersTableBody.innerHTML = mockData.users.map(user => createAdminUserRow(user)).join('');
        console.log(`Loaded ${mockData.users.length} users for admin`);
        return true;
    } catch (error) {
        console.error('Error loading admin users:', error);
        showToast('Error loading users', 'error');
        return false;
    }
}

// Create admin user row
function createAdminUserRow(user) {
    const userBookings = getBookingsByUserId(user.id);
    const isCurrentUser = user.id === appState.currentUser?.id;
    
    return `
        <tr data-user-id="${user.id}">
            <td class="px-6 py-4">
                <div class="flex items-center">
                    <img src="${user.avatar}" alt="User" class="w-10 h-10 rounded-full mr-4">
                    <div>
                        <div class="font-medium text-gray-800 dark:text-white">${user.name}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">ID: ${user.id}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-800 dark:text-white">${user.email}</div>
            </td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 text-xs font-medium rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}">
                    ${user.role === 'admin' ? 'Administrator' : 'User'}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-800 dark:text-white">${userBookings.length}</div>
            </td>
            <td class="px-6 py-4">
                <div class="flex space-x-2">
                    <button onclick="toggleUserRole(${user.id})" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 p-1 ${isCurrentUser ? 'opacity-50 cursor-not-allowed' : ''}" ${isCurrentUser ? 'disabled' : ''}>
                        <i class="fas fa-user-cog"></i>
                    </button>
                    <button onclick="deleteUserConfirm(${user.id})" class="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1 ${isCurrentUser ? 'opacity-50 cursor-not-allowed' : ''}" ${isCurrentUser ? 'disabled' : ''}>
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// Setup user actions
function setupUserActions() {
    // Make functions available globally for onclick handlers
    window.toggleUserRole = toggleUserRole;
    window.deleteUserConfirm = deleteUserConfirm;
}

// Toggle user role
function toggleUserRole(userId) {
    console.log(`Toggling role for user ${userId}`);
    
    const user = getUserById(userId);
    if (!user) {
        showToast('User not found', 'error');
        return false;
    }
    
    if (user.id === appState.currentUser?.id) {
        showToast('You cannot change your own role', 'error');
        return false;
    }
    
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    user.role = newRole;
    
    // Update current user data if it's the logged-in user
    if (appState.currentUser?.id === userId) {
        appState.currentUser.role = newRole;
        saveUser(appState.currentUser);
    }
    
    showToast(`User role changed to ${newRole}`, 'success');
    loadAdminUsers();
    
    return newRole;
}

// Delete user confirmation
function deleteUserConfirm(userId) {
    const user = getUserById(userId);
    if (!user) return;
    
    if (user.id === appState.currentUser?.id) {
        showToast('You cannot delete your own account', 'error');
        return;
    }
    
    // Check if user has bookings
    const userBookings = getBookingsByUserId(userId);
    
    if (userBookings.length > 0) {
        if (!confirm(`User "${user.name}" has ${userBookings.length} booking(s). Delete user and all their bookings?`)) {
            return;
        }
        
        // Delete user's bookings
        mockData.bookings = mockData.bookings.filter(b => b.userId !== userId);
    } else {
        if (!confirm(`Are you sure you want to delete user "${user.name}"?`)) {
            return;
        }
    }
    
    // Delete user
    const userIndex = mockData.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        mockData.users.splice(userIndex, 1);
        showToast('User deleted successfully', 'success');
        loadAdminUsers();
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initAdminDashboard,
        loadDashboardStats,
        updateStatCard,
        animateCounter,
        updateBookingDistributionChart,
        loadRecentBookings,
        setupAdminNavigation,
        initAdminBookingsPage,
        loadAdminBookings,
        createAdminBookingCard,
        setupBookingTabs,
        updateActiveBookingTab,
        setupBookingActions,
        approveBooking,
        rejectBooking,
        viewBookingDetails,
        deleteBooking,
        initAdminUsersPage,
        loadAdminUsers,
        createAdminUserRow,
        setupUserActions,
        toggleUserRole,
        deleteUserConfirm
    };
}