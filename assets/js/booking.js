// ============================================
// BOOKING FUNCTIONS
// ============================================

// Load rooms for booking page
function loadRoomsForBooking() {
    console.log('Loading rooms for booking...');
    
    const roomsContainer = document.getElementById('rooms-container');
    if (!roomsContainer) {
        console.error('Rooms container not found');
        return false;
    }
    
    try {
        roomsContainer.innerHTML = mockData.rooms.map(room => `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
                <div class="h-48 bg-gray-300 dark:bg-gray-700 relative">
                    <div class="absolute inset-0 flex items-center justify-center">
                        <i class="fas fa-video text-gray-400 dark:text-gray-500 text-5xl"></i>
                    </div>
                    <div class="absolute top-3 right-3 ${getStatusColor(room.status)} text-xs font-medium px-3 py-1 rounded-full">
                        ${room.status === 'available' ? 'Available' : 'Unavailable'}
                    </div>
                    <div class="absolute bottom-3 left-3 bg-black/70 text-white text-xs font-medium px-3 py-1 rounded-full">
                        <i class="fas fa-users mr-1"></i> ${room.capacity} people
                    </div>
                </div>
                <div class="p-5">
                    <h3 class="text-xl font-semibold text-gray-800 dark:text-white mb-2">${room.name}</h3>
                    <p class="text-gray-600 dark:text-gray-300 mb-4">${room.description}</p>
                    
                    <div class="mb-4">
                        <p class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amenities:</p>
                        <div class="flex flex-wrap gap-2">
                            ${room.amenities.slice(0, 3).map(amenity => `
                                <span class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-3 py-1 rounded-full">
                                    ${amenity}
                                </span>
                            `).join('')}
                            ${room.amenities.length > 3 ? `<span class="text-xs text-gray-500">+${room.amenities.length - 3} more</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="flex justify-between items-center">
                        <div>
                            <span class="text-sm text-gray-500 dark:text-gray-400">Status: </span>
                            <span class="font-medium ${room.status === 'available' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}">
                                ${room.status === 'available' ? 'Available' : 'Unavailable'}
                            </span>
                        </div>
                        <a href="booking-form.html?roomId=${room.id}" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition duration-300 ${room.status !== 'available' ? 'opacity-50 cursor-not-allowed' : ''}" ${room.status !== 'available' ? 'onclick="event.preventDefault(); showToast(\'This room is currently unavailable\', \'error\')"' : ''}>
                            <i class="fas fa-calendar-plus mr-2"></i> Book Now
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
        
        console.log(`Loaded ${mockData.rooms.length} rooms successfully`);
        return true;
    } catch (error) {
        console.error('Error loading rooms:', error);
        showToast('Error loading rooms', 'error');
        return false;
    }
}

// Initialize booking form
function initBookingForm() {
    console.log('Initializing booking form...');
    
    const params = getUrlParams();
    const roomId = parseInt(params.roomId);
    
    if (!roomId) {
        showToast('Room not specified', 'error');
        setTimeout(() => {
            window.location.href = 'rooms.html';
        }, 1500);
        return false;
    }
    
    const room = getRoomById(roomId);
    if (!room) {
        showToast('Room not found', 'error');
        setTimeout(() => {
            window.location.href = 'rooms.html';
        }, 1500);
        return false;
    }
    
    // Check if user is logged in
    if (!isLoggedIn()) {
        showToast('Please login to book a room', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html?redirect=booking-form.html?roomId=' + roomId;
        }, 1500);
        return false;
    }
    
    // Update room details in form
    document.getElementById('room-name').textContent = room.name;
    document.getElementById('room-description').textContent = room.description;
    document.getElementById('room-capacity').textContent = `${room.capacity} people`;
    document.getElementById('room-status').textContent = room.status.charAt(0).toUpperCase() + room.status.slice(1);
    document.getElementById('room-status').className = `font-medium ${room.status === 'available' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`;
    
    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('booking-date').setAttribute('min', today);
    document.getElementById('booking-date').value = today;
    
    // Generate time options
    document.getElementById('start-time').innerHTML = generateTimeOptions('09:00');
    document.getElementById('end-time').innerHTML = generateTimeOptions('10:00');
    
    // Setup form submission
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            event.preventDefault();
            submitBooking(roomId);
        });
    }
    
    // Add conflict detection on time change
    document.getElementById('start-time').addEventListener('change', checkBookingConflict);
    document.getElementById('end-time').addEventListener('change', checkBookingConflict);
    document.getElementById('booking-date').addEventListener('change', checkBookingConflict);
    
    console.log('Booking form initialized for room:', room.name);
    return true;
}

// Check booking conflict
function checkBookingConflict() {
    const params = getUrlParams();
    const roomId = parseInt(params.roomId);
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    
    if (!date || !startTime || !endTime) return;
    
    const conflict = hasBookingConflict(roomId, date, startTime, endTime);
    const conflictAlert = document.getElementById('conflict-alert');
    
    if (conflict && conflictAlert) {
        conflictAlert.classList.remove('hidden');
    } else if (conflictAlert) {
        conflictAlert.classList.add('hidden');
    }
    
    return conflict;
}

// Submit booking
function submitBooking(roomId) {
    console.log('Submitting booking for room:', roomId);
    
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const purpose = document.getElementById('purpose').value;
    const notes = document.getElementById('notes').value;
    
    // Validation
    if (!date || !startTime || !endTime || !purpose) {
        showToast('Please fill in all required fields', 'error');
        return false;
    }
    
    if (!isValidDate(date)) {
        showToast('Please select a future date', 'error');
        return false;
    }
    
    if (!isValidTimeRange(startTime, endTime)) {
        showToast('End time must be after start time', 'error');
        return false;
    }
    
    if (purpose.length < 5) {
        showToast('Please provide a more detailed purpose', 'error');
        return false;
    }
    
    // Check for conflicts
    if (hasBookingConflict(roomId, date, startTime, endTime)) {
        showToast('This time slot is already booked. Please choose another time.', 'error');
        return false;
    }
    
    const room = getRoomById(roomId);
    if (!room) {
        showToast('Room not found', 'error');
        return false;
    }
    
    // Create booking object
    const newBooking = {
        id: mockData.bookings.length + 1,
        roomId: roomId,
        roomName: room.name,
        userId: appState.currentUser.id,
        userName: appState.currentUser.name,
        date: date,
        startTime: startTime,
        endTime: endTime,
        purpose: purpose,
        notes: notes || '',
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    console.log('New booking created:', newBooking);
    
    // Add to mock data
    mockData.bookings.unshift(newBooking);
    
    showToast('Booking request submitted successfully! It is now pending approval.', 'success');
    
    // Redirect to my bookings page
    setTimeout(() => {
        window.location.href = 'my-bookings.html';
    }, 1500);
    
    return newBooking.id;
}

// Load user bookings
function loadUserBookings() {
    console.log('Loading user bookings...');
    
    const bookingsContainer = document.getElementById('bookings-container');
    if (!bookingsContainer) {
        console.error('Bookings container not found');
        return false;
    }
    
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
        return false;
    }
    
    const userBookings = getBookingsByUserId(appState.currentUser.id);
    
    if (userBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-calendar-times text-4xl text-gray-400 dark:text-gray-500 mb-4"></i>
                <