// ============================================
// UTILITY FUNCTIONS
// ============================================

const APP_CONFIG = {
    APP_NAME: 'MeetSpace',
    TOKEN_KEY: 'meetspace_token',
    USER_KEY: 'meetspace_user',
    THEME_KEY: 'meetspace_theme'
};

// Application state
let appState = {
    currentUser: null,
    isDarkMode: false,
    isLoading: false
};

// Mock data for demonstration
const mockData = {
    rooms: [
        {
            id: 1,
            name: "Conference Room A",
            description: "Large conference room with video conferencing facilities",
            capacity: 12,
            amenities: ["Projector", "Video Conference", "Whiteboard", "Coffee Machine"],
            image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            status: "available"
        },
        {
            id: 2,
            name: "Meeting Room B",
            description: "Medium-sized meeting room for team discussions",
            capacity: 8,
            amenities: ["Projector", "Whiteboard"],
            image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            status: "available"
        },
        {
            id: 3,
            name: "Creative Space",
            description: "Collaborative space with flexible seating",
            capacity: 6,
            amenities: ["Whiteboard", "Post-it Wall", "Brainstorming Tools"],
            image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            status: "unavailable"
        },
        {
            id: 4,
            name: "Executive Boardroom",
            description: "Executive meeting room with premium facilities",
            capacity: 14,
            amenities: ["Projector", "Video Conference", "Speakerphone", "Catering"],
            image: "https://images.unsplash.com/photo-1592890288564-76628a30a657?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            status: "available"
        }
    ],
    bookings: [
        {
            id: 101,
            roomId: 1,
            roomName: "Conference Room A",
            userId: 1,
            userName: "John Doe",
            date: "2023-11-15",
            startTime: "09:00",
            endTime: "11:00",
            purpose: "Team Meeting",
            status: "approved",
            createdAt: "2023-11-10T14:30:00Z"
        },
        {
            id: 102,
            roomId: 2,
            roomName: "Meeting Room B",
            userId: 2,
            userName: "Jane Smith",
            date: "2023-11-15",
            startTime: "14:00",
            endTime: "15:30",
            purpose: "Client Presentation",
            status: "pending",
            createdAt: "2023-11-11T10:15:00Z"
        },
        {
            id: 103,
            roomId: 3,
            roomName: "Creative Space",
            userId: 3,
            userName: "Alex Johnson",
            date: "2023-11-16",
            startTime: "10:00",
            endTime: "12:00",
            purpose: "Brainstorming Session",
            status: "rejected",
            createdAt: "2023-11-12T09:45:00Z"
        }
    ],
    users: [
        {
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            role: "user",
            avatar: "https://ui-avatars.com/api/?name=John+Doe&background=4f46e5&color=fff"
        },
        {
            id: 2,
            name: "Jane Smith",
            email: "jane@example.com",
            role: "admin",
            avatar: "https://ui-avatars.com/api/?name=Jane+Smith&background=0ea5e9&color=fff"
        },
        {
            id: 3,
            name: "Alex Johnson",
            email: "alex@example.com",
            role: "user",
            avatar: "https://ui-avatars.com/api/?name=Alex+Johnson&background=10b981&color=fff"
        }
    ]
};

// Show toast notification
function showToast(message, type = 'info', duration = 5000) {
    console.log(`[Toast ${type.toUpperCase()}] ${message}`);
    
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        // Create toast container if it doesn't exist
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fixed top-4 right-4 z-50 space-y-3';
        document.body.appendChild(container);
    }
    
    const toastId = 'toast-' + Date.now();
    
    const typeIcons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'information-circle'
    };
    
    const typeColors = {
        success: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200 dark:border-green-700',
        error: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900 dark:text-red-200 dark:border-red-700',
        warning: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-700',
        info: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900 dark:text-blue-200 dark:border-blue-700'
    };
    
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `${typeColors[type]} border px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 max-w-md animate-fade-in`;
    toast.innerHTML = `
        <i class="fas fa-${typeIcons[type]} text-lg"></i>
        <span class="flex-1">${message}</span>
        <button onclick="document.getElementById('${toastId}').remove()" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.getElementById('toast-container').appendChild(toast);
    
    // Auto remove after duration
    setTimeout(() => {
        const toastElement = document.getElementById(toastId);
        if (toastElement) {
            toastElement.remove();
        }
    }, duration);
    
    return toastId;
}

// Toggle dark mode
function toggleDarkMode() {
    appState.isDarkMode = !appState.isDarkMode;
    document.documentElement.classList.toggle('dark', appState.isDarkMode);
    localStorage.setItem(APP_CONFIG.THEME_KEY, appState.isDarkMode ? 'dark' : 'light');
    updateThemeButton();
    showToast(`Switched to ${appState.isDarkMode ? 'dark' : 'light'} mode`, 'info');
    return appState.isDarkMode;
}

// Update theme button icon
function updateThemeButton() {
    const themeIcon = document.querySelector('#theme-toggle i');
    const mobileThemeIcon = document.querySelector('#theme-toggle-mobile i');
    const mobileThemeText = document.querySelector('#theme-toggle-mobile span');
    
    if (themeIcon) {
        themeIcon.className = appState.isDarkMode ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    if (mobileThemeIcon) {
        mobileThemeIcon.className = appState.isDarkMode ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    if (mobileThemeText) {
        mobileThemeText.textContent = appState.isDarkMode ? 'Light Mode' : 'Dark Mode';
    }
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem(APP_CONFIG.THEME_KEY);
    appState.isDarkMode = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark', appState.isDarkMode);
    updateThemeButton();
    return appState.isDarkMode;
}

// Load user from localStorage
function loadUser() {
    const userStr = localStorage.getItem(APP_CONFIG.USER_KEY);
    if (userStr) {
        try {
            appState.currentUser = JSON.parse(userStr);
            console.log('User loaded:', appState.currentUser.name);
            return appState.currentUser;
        } catch (e) {
            console.error('Error parsing user data:', e);
            localStorage.removeItem(APP_CONFIG.USER_KEY);
            return null;
        }
    }
    return null;
}

// Save user to localStorage
function saveUser(user) {
    try {
        localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(user));
        appState.currentUser = user;
        return true;
    } catch (e) {
        console.error('Error saving user:', e);
        return false;
    }
}

// Check if user is logged in
function isLoggedIn() {
    return appState.currentUser !== null;
}

// Check if user is admin
function isAdmin() {
    return appState.currentUser && appState.currentUser.role === 'admin';
}

// Format date for display
function formatDate(dateString) {
    try {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    } catch (e) {
        console.error('Error formatting date:', e);
        return dateString;
    }
}

// Format time for display
function formatTime(timeString) {
    if (!timeString) return '';
    
    try {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        if (isNaN(hour)) return timeString;
        
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    } catch (e) {
        console.error('Error formatting time:', e);
        return timeString;
    }
}

// Get status badge color
function getStatusColor(status) {
    const colors = {
        available: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        unavailable: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
}

// Generate time options for select dropdowns
function generateTimeOptions(selected = '') {
    let options = '';
    for (let hour = 8; hour <= 20; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const displayTime = formatTime(timeString);
            const isSelected = timeString === selected ? 'selected' : '';
            options += `<option value="${timeString}" ${isSelected}>${displayTime}</option>`;
        }
    }
    return options;
}

// Check if time range is valid
function isValidTimeRange(startTime, endTime) {
    if (!startTime || !endTime) return false;
    return startTime < endTime;
}

// Check if date is valid (not in the past)
function isValidDate(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(dateString);
    return selectedDate >= today;
}

// Get user by ID
function getUserById(userId) {
    return mockData.users.find(user => user.id === userId);
}

// Get room by ID
function getRoomById(roomId) {
    return mockData.rooms.find(room => room.id === roomId);
}

// Get bookings by user ID
function getBookingsByUserId(userId) {
    return mockData.bookings.filter(booking => booking.userId === userId);
}

// Get pending bookings
function getPendingBookings() {
    return mockData.bookings.filter(booking => booking.status === 'pending');
}

// Check for booking conflicts
function hasBookingConflict(roomId, date, startTime, endTime, excludeBookingId = null) {
    const conflicts = mockData.bookings.filter(booking => {
        if (booking.roomId !== roomId) return false;
        if (booking.date !== date) return false;
        if (excludeBookingId && booking.id === excludeBookingId) return false;
        if (booking.status === 'rejected') return false;
        
        const bookingStart = booking.startTime;
        const bookingEnd = booking.endTime;
        
        // Check for overlap
        return (
            (startTime >= bookingStart && startTime < bookingEnd) ||
            (endTime > bookingStart && endTime <= bookingEnd) ||
            (startTime <= bookingStart && endTime >= bookingEnd)
        );
    });
    
    return conflicts.length > 0;
}

// Get URL parameters
function getUrlParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    const pairs = queryString.split('&');
    
    for (const pair of pairs) {
        const [key, value] = pair.split('=');
        if (key) {
            params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
    }
    
    return params;
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize application
function initApp() {
    console.log('Initializing MeetSpace Application...');
    
    loadTheme();
    loadUser();
    
    // Initialize theme toggle buttons
    document.getElementById('theme-toggle')?.addEventListener('click', toggleDarkMode);
    document.getElementById('theme-toggle-mobile')?.addEventListener('click', toggleDarkMode);
    
    // Initialize mobile menu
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
    
    // Check authentication for protected pages
    checkAuth();
    
    console.log('Application initialized successfully');
    return true;
}

// Check authentication for protected pages
function checkAuth() {
    const protectedPages = [
        'booking.html',
        'my-bookings.html',
        'admin/dashboard.html',
        'admin/rooms.html',
        'admin/bookings.html',
        'admin/users.html'
    ];
    
    const currentPage = window.location.pathname.split('/').pop();
    const isAdminPage = window.location.pathname.includes('/admin/');
    
    // Check if current page is protected
    const isProtected = protectedPages.some(page => 
        window.location.pathname.includes(page)
    );
    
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

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        APP_CONFIG,
        appState,
        mockData,
        showToast,
        toggleDarkMode,
        loadTheme,
        loadUser,
        saveUser,
        isLoggedIn,
        isAdmin,
        formatDate,
        formatTime,
        getStatusColor,
        generateTimeOptions,
        isValidTimeRange,
        isValidDate,
        getUserById,
        getRoomById,
        getBookingsByUserId,
        getPendingBookings,
        hasBookingConflict,
        getUrlParams,
        debounce,
        initApp,
        checkAuth
    };
}