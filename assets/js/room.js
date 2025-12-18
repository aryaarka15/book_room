// ============================================
// ROOM MANAGEMENT FUNCTIONS
// ============================================

// Initialize rooms page
function initRoomsPage() {
    console.log('Initializing rooms page...');
    
    // Load and display rooms
    loadRooms();
    
    // Setup search and filter functionality
    setupRoomFilters();
    
    return true;
}

// Load and display rooms
function loadRooms() {
    const roomsList = document.getElementById('rooms-list');
    if (!roomsList) {
        console.error('Rooms list element not found');
        return false;
    }
    
    try {
        roomsList.innerHTML = mockData.rooms.map(room => createRoomCard(room)).join('');
        console.log(`Loaded ${mockData.rooms.length} rooms`);
        return true;
    } catch (error) {
        console.error('Error loading rooms:', error);
        showToast('Error loading rooms', 'error');
        return false;
    }
}

// Create room card HTML
function createRoomCard(room) {
    const isAvailable = room.status === 'available';
    const canBook = isAvailable && isLoggedIn();
    
    return `
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300" data-room-id="${room.id}" data-capacity="${room.capacity}" data-status="${room.status}">
            <div class="h-48 bg-gray-300 dark:bg-gray-700 relative">
                <div class="absolute inset-0 flex items-center justify-center">
                    <i class="fas fa-video text-gray-400 dark:text-gray-500 text-5xl"></i>
                </div>
                <div class="absolute top-3 right-3 ${getStatusColor(room.status)} text-xs font-medium px-3 py-1 rounded-full">
                    ${isAvailable ? 'Available' : 'Unavailable'}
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
                        <span class="font-medium ${isAvailable ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}">
                            ${isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                    </div>
                    ${canBook ? 
                        `<a href="booking-form.html?roomId=${room.id}" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition duration-300">
                            <i class="fas fa-calendar-plus mr-2"></i> Book Now
                        </a>` : 
                        `<button onclick="${isLoggedIn() ? `showToast('This room is currently unavailable', 'error')` : `window.location.href='login.html'`}" 
                         class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition duration-300 ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}">
                            <i class="fas ${isLoggedIn() ? 'fa-calendar-plus' : 'fa-sign-in-alt'} mr-2"></i> ${isLoggedIn() ? 'Book Now' : 'Login to Book'}
                        </button>`
                    }
                </div>
            </div>
        </div>
    `;
}

// Setup room filters
function setupRoomFilters() {
    const searchInput = document.getElementById('room-search');
    const capacityFilter = document.getElementById('capacity-filter');
    const availabilityFilter = document.getElementById('availability-filter');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterRooms, 300));
    }
    
    if (capacityFilter) {
        capacityFilter.addEventListener('change', filterRooms);
    }
    
    if (availabilityFilter) {
        availabilityFilter.addEventListener('change', filterRooms);
    }
    
    // Initialize capacity options
    if (capacityFilter) {
        const capacities = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
        capacityFilter.innerHTML = '<option value="0">Any capacity</option>' +
            capacities.map(cap => `<option value="${cap}">${cap}+ people</option>`).join('');
    }
    
    console.log('Room filters initialized');
}

// Filter rooms based on criteria
function filterRooms() {
    const searchQuery = document.getElementById('room-search')?.value.toLowerCase() || '';
    const capacityFilterValue = parseInt(document.getElementById('capacity-filter')?.value) || 0;
    const availabilityFilterValue = document.getElementById('availability-filter')?.value || 'all';
    
    const roomCards = document.querySelectorAll('[data-room-id]');
    let visibleCount = 0;
    
    roomCards.forEach(card => {
        const roomId = parseInt(card.getAttribute('data-room-id'));
        const room = getRoomById(roomId);
        
        if (!room) {
            card.style.display = 'none';
            return;
        }
        
        const matchesSearch = 
            room.name.toLowerCase().includes(searchQuery) ||
            room.description.toLowerCase().includes(searchQuery) ||
            room.amenities.some(amenity => amenity.toLowerCase().includes(searchQuery));
        
        const matchesCapacity = capacityFilterValue === 0 || room.capacity >= capacityFilterValue;
        const matchesAvailability = 
            availabilityFilterValue === 'all' ||
            (availabilityFilterValue === 'available' && room.status === 'available') ||
            (availabilityFilterValue === 'unavailable' && room.status === 'unavailable');
        
        const shouldShow = matchesSearch && matchesCapacity && matchesAvailability;
        
        card.style.display = shouldShow ? 'block' : 'none';
        if (shouldShow) visibleCount++;
    });
    
    // Show/hide no results message
    const noResults = document.getElementById('no-results');
    if (noResults) {
        noResults.classList.toggle('hidden', visibleCount > 0);
    }
    
    console.log(`Filter results: ${visibleCount} rooms visible`);
    return visibleCount;
}

// Add a new room
function addRoom(roomData) {
    console.log('Adding new room:', roomData.name);
    
    // Validation
    if (!roomData.name || !roomData.description || !roomData.capacity) {
        showToast('Please fill in all required fields', 'error');
        return false;
    }
    
    if (roomData.name.length < 2) {
        showToast('Room name must be at least 2 characters long', 'error');
        return false;
    }
    
    if (roomData.capacity < 1 || roomData.capacity > 100) {
        showToast('Capacity must be between 1 and 100', 'error');
        return false;
    }
    
    // Check if room with same name already exists
    const existingRoom = mockData.rooms.find(r => 
        r.name.toLowerCase() === roomData.name.toLowerCase()
    );
    
    if (existingRoom) {
        showToast('A room with this name already exists', 'error');
        return false;
    }
    
    // Create new room object
    const newRoom = {
        id: Math.max(...mockData.rooms.map(r => r.id), 0) + 1,
        name: roomData.name.trim(),
        description: roomData.description.trim(),
        capacity: parseInt(roomData.capacity),
        amenities: roomData.amenities || [],
        status: roomData.status || 'available',
        image: roomData.image || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        createdAt: new Date().toISOString()
    };
    
    // Add to mock data
    mockData.rooms.push(newRoom);
    
    console.log('New room added successfully:', newRoom);
    showToast(`Room "${newRoom.name}" added successfully`, 'success');
    
    return newRoom.id;
}

// Update existing room
function updateRoom(roomId, roomData) {
    console.log(`Updating room ${roomId}:`, roomData);
    
    const roomIndex = mockData.rooms.findIndex(r => r.id === roomId);
    
    if (roomIndex === -1) {
        showToast('Room not found', 'error');
        return false;
    }
    
    // Validation
    if (!roomData.name || !roomData.description || !roomData.capacity) {
        showToast('Please fill in all required fields', 'error');
        return false;
    }
    
    if (roomData.name.length < 2) {
        showToast('Room name must be at least 2 characters long', 'error');
        return false;
    }
    
    if (roomData.capacity < 1 || roomData.capacity > 100) {
        showToast('Capacity must be between 1 and 100', 'error');
        return false;
    }
    
    // Check if another room with same name already exists
    const duplicateRoom = mockData.rooms.find(r => 
        r.id !== roomId && 
        r.name.toLowerCase() === roomData.name.toLowerCase()
    );
    
    if (duplicateRoom) {
        showToast('Another room with this name already exists', 'error');
        return false;
    }
    
    // Update room
    mockData.rooms[roomIndex] = {
        ...mockData.rooms[roomIndex],
        name: roomData.name.trim(),
        description: roomData.description.trim(),
        capacity: parseInt(roomData.capacity),
        amenities: roomData.amenities || [],
        status: roomData.status || 'available',
        updatedAt: new Date().toISOString()
    };
    
    console.log('Room updated successfully:', mockData.rooms[roomIndex]);
    showToast(`Room "${roomData.name}" updated successfully`, 'success');
    
    return true;
}

// Delete room
function deleteRoom(roomId) {
    console.log(`Deleting room ${roomId}`);
    
    const roomIndex = mockData.rooms.findIndex(r => r.id === roomId);
    
    if (roomIndex === -1) {
        showToast('Room not found', 'error');
        return false;
    }
    
    const roomName = mockData.rooms[roomIndex].name;
    
    // Check if room has active bookings
    const activeBookings = mockData.bookings.filter(b => 
        b.roomId === roomId && 
        b.status !== 'rejected' && 
        new Date(b.date) >= new Date()
    );
    
    if (activeBookings.length > 0) {
        showToast(`Cannot delete room with ${activeBookings.length} active booking(s)`, 'error');
        return false;
    }
    
    // Remove from mock data
    mockData.rooms.splice(roomIndex, 1);
    
    console.log('Room deleted successfully');
    showToast(`Room "${roomName}" deleted successfully`, 'success');
    
    return true;
}

// Toggle room status
function toggleRoomStatus(roomId) {
    console.log(`Toggling status for room ${roomId}`);
    
    const room = getRoomById(roomId);
    
    if (!room) {
        showToast('Room not found', 'error');
        return false;
    }
    
    const newStatus = room.status === 'available' ? 'unavailable' : 'available';
    room.status = newStatus;
    
    console.log(`Room status changed to: ${newStatus}`);
    showToast(`Room status changed to ${newStatus}`, 'success');
    
    return newStatus;
}

// Get room statistics
function getRoomStatistics() {
    const totalRooms = mockData.rooms.length;
    const availableRooms = mockData.rooms.filter(r => r.status === 'available').length;
    const unavailableRooms = totalRooms - availableRooms;
    
    const capacityStats = {
        small: mockData.rooms.filter(r => r.capacity <= 4).length,
        medium: mockData.rooms.filter(r => r.capacity > 4 && r.capacity <= 8).length,
        large: mockData.rooms.filter(r => r.capacity > 8).length
    };
    
    return {
        totalRooms,
        availableRooms,
        unavailableRooms,
        availabilityRate: totalRooms > 0 ? (availableRooms / totalRooms * 100).toFixed(1) : 0,
        capacityStats
    };
}

// Search rooms by name or amenities
function searchRooms(query) {
    if (!query) return mockData.rooms;
    
    const searchTerm = query.toLowerCase();
    
    return mockData.rooms.filter(room => 
        room.name.toLowerCase().includes(searchTerm) ||
        room.description.toLowerCase().includes(searchTerm) ||
        room.amenities.some(amenity => amenity.toLowerCase().includes(searchTerm))
    );
}

// Get rooms by capacity range
function getRoomsByCapacity(minCapacity, maxCapacity) {
    return mockData.rooms.filter(room => 
        room.capacity >= minCapacity && 
        room.capacity <= maxCapacity
    );
}

// Get rooms by availability
function getRoomsByAvailability(available = true) {
    const status = available ? 'available' : 'unavailable';
    return mockData.rooms.filter(room => room.status === status);
}

// Sort rooms by criteria
function sortRooms(rooms, criteria = 'name', direction = 'asc') {
    const sortedRooms = [...rooms];
    
    sortedRooms.sort((a, b) => {
        let valueA, valueB;
        
        switch(criteria) {
            case 'name':
                valueA = a.name.toLowerCase();
                valueB = b.name.toLowerCase();
                break;
            case 'capacity':
                valueA = a.capacity;
                valueB = b.capacity;
                break;
            case 'status':
                valueA = a.status;
                valueB = b.status;
                break;
            default:
                valueA = a.name.toLowerCase();
                valueB = b.name.toLowerCase();
        }
        
        if (valueA < valueB) return direction === 'asc' ? -1 : 1;
        if (valueA > valueB) return direction === 'asc' ? 1 : -1;
        return 0;
    });
    
    return sortedRooms;
}

// Initialize admin rooms page
function initAdminRoomsPage() {
    console.log('Initializing admin rooms page...');
    
    if (!isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return false;
    }
    
    // Load rooms for admin
    loadAdminRooms();
    
    // Setup room modal
    setupRoomModal();
    
    // Setup room actions
    setupRoomActions();
    
    return true;
}

// Load rooms for admin page
function loadAdminRooms() {
    const roomsTableBody = document.getElementById('rooms-table-body');
    if (!roomsTableBody) return false;
    
    try {
        roomsTableBody.innerHTML = mockData.rooms.map(room => createAdminRoomRow(room)).join('');
        console.log(`Loaded ${mockData.rooms.length} rooms for admin`);
        return true;
    } catch (error) {
        console.error('Error loading admin rooms:', error);
        showToast('Error loading rooms', 'error');
        return false;
    }
}

// Create admin room row HTML
function createAdminRoomRow(room) {
    return `
        <tr data-room-id="${room.id}">
            <td class="px-6 py-4">
                <div class="flex items-center">
                    <div class="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-lg flex items-center justify-center mr-4">
                        <i class="fas fa-video text-gray-500"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800 dark:text-white">${room.name}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">${room.description}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-800 dark:text-white">${room.capacity} people</div>
            </td>
            <td class="px-6 py-4">
                <div class="flex flex-wrap gap-1 max-w-xs">
                    ${room.amenities.slice(0, 3).map(amenity => `
                        <span class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-2 py-1 rounded">
                            ${amenity}
                        </span>
                    `).join('')}
                    ${room.amenities.length > 3 ? `<span class="text-xs text-gray-500">+${room.amenities.length - 3} more</span>` : ''}
                </div>
            </td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(room.status)}">
                    ${room.status === 'available' ? 'Available' : 'Unavailable'}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="flex space-x-2">
                    <button onclick="editRoom(${room.id})" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 p-1">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="toggleRoomStatus(${room.id})" class="text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-300 p-1">
                        <i class="fas fa-power-off"></i>
                    </button>
                    <button onclick="deleteRoomConfirm(${room.id})" class="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
}

// Setup room modal
function setupRoomModal() {
    const roomModal = document.getElementById('room-modal');
    const addRoomBtn = document.getElementById('add-room-btn');
    const cancelRoomBtn = document.getElementById('cancel-room-btn');
    const roomForm = document.getElementById('room-form');
    
    if (addRoomBtn) {
        addRoomBtn.addEventListener('click', () => showRoomModal());
    }
    
    if (cancelRoomBtn) {
        cancelRoomBtn.addEventListener('click', () => hideRoomModal());
    }
    
    if (roomForm) {
        roomForm.addEventListener('submit', handleRoomFormSubmit);
    }
    
    // Initialize amenities
    initAmenities();
}

// Show room modal
function showRoomModal(roomId = null) {
    const modal = document.getElementById('room-modal');
    const modalTitle = document.getElementById('room-modal-title');
    const roomIdInput = document.getElementById('room-id');
    
    if (!modal || !modalTitle || !roomIdInput) return;
    
    if (roomId) {
        // Edit mode
        modalTitle.textContent = 'Edit Room';
        roomIdInput.value = roomId;
        
        const room = getRoomById(roomId);
        if (room) {
            document.getElementById('room-name').value = room.name;
            document.getElementById('room-capacity').value = room.capacity;
            document.getElementById('room-description').value = room.description;
            document.getElementById('room-status').value = room.status;
            
            // Set amenities
            const container = document.getElementById('amenities-container');
            container.innerHTML = room.amenities.map(amenity => `
                <div class="flex items-center bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full">
                    <span class="mr-2">${amenity}</span>
                    <button type="button" onclick="removeAmenity(this)" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                        <i class="fas fa-times text-xs"></i>
                    </button>
                </div>
            `).join('');
        }
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Room';
        roomIdInput.value = '';
        document.getElementById('room-form').reset();
        document.getElementById('amenities-container').innerHTML = '';
    }
    
    modal.classList.remove('hidden');
}

// Hide room modal
function hideRoomModal() {
    const modal = document.getElementById('room-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Handle room form submission
function handleRoomFormSubmit(event) {
    event.preventDefault();
    
    const roomId = document.getElementById('room-id').value;
    const name = document.getElementById('room-name').value;
    const capacity = document.getElementById('room-capacity').value;
    const description = document.getElementById('room-description').value;
    const status = document.getElementById('room-status').value;
    
    // Get amenities
    const amenities = [];
    document.querySelectorAll('#amenities-container > div > span').forEach(span => {
        amenities.push(span.textContent);
    });
    
    const roomData = {
        name,
        capacity,
        description,
        amenities,
        status
    };
    
    let success = false;
    
    if (roomId) {
        success = updateRoom(parseInt(roomId), roomData);
    } else {
        const newRoomId = addRoom(roomData);
        success = !!newRoomId;
    }
    
    if (success) {
        hideRoomModal();
        loadAdminRooms();
    }
}

// Initialize amenities
function initAmenities() {
    const commonAmenities = ['Projector', 'Whiteboard', 'Video Conference', 'Coffee Machine', 'Speakerphone', 'Monitor', 'WiFi'];
    const container = document.getElementById('amenities-container');
    const addBtn = document.getElementById('add-amenity-btn');
    const input = document.getElementById('new-amenity');
    
    if (!container || !addBtn || !input) return;
    
    // Add common amenities as suggestions
    commonAmenities.forEach(amenity => {
        const suggestion = document.createElement('button');
        suggestion.type = 'button';
        suggestion.className = 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-3 py-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition duration-300 mr-2 mb-2';
        suggestion.textContent = amenity;
        suggestion.onclick = () => addAmenityToContainer(amenity);
        container.parentElement.insertBefore(suggestion, container);
    });
    
    // Add amenity button
    addBtn.addEventListener('click', () => {
        const amenity = input.value.trim();
        if (amenity) {
            addAmenityToContainer(amenity);
            input.value = '';
        }
    });
    
    // Enter key support
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addBtn.click();
        }
    });
}

// Add amenity to container
function addAmenityToContainer(amenity) {
    const container = document.getElementById('amenities-container');
    if (!container) return;
    
    // Check if already exists
    const existing = Array.from(container.querySelectorAll('span')).some(
        span => span.textContent === amenity
    );
    
    if (existing) {
        showToast('Amenity already added', 'info');
        return;
    }
    
    const amenityElement = document.createElement('div');
    amenityElement.className = 'flex items-center bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full mr-2 mb-2';
    amenityElement.innerHTML = `
        <span class="mr-2">${amenity}</span>
        <button type="button" onclick="removeAmenity(this)" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <i class="fas fa-times text-xs"></i>
        </button>
    `;
    container.appendChild(amenityElement);
}

// Remove amenity from container
function removeAmenity(button) {
    button.parentElement.remove();
}

// Edit room (for admin)
function editRoom(roomId) {
    console.log(`Editing room ${roomId}`);
    showRoomModal(roomId);
}

// Delete room confirmation
function deleteRoomConfirm(roomId) {
    const room = getRoomById(roomId);
    if (!room) return;
    
    if (confirm(`Are you sure you want to delete "${room.name}"? This action cannot be undone.`)) {
        const success = deleteRoom(roomId);
        if (success) {
            loadAdminRooms();
        }
    }
}

// Setup room actions
function setupRoomActions() {
    // Make functions available globally for onclick handlers
    window.editRoom = editRoom;
    window.toggleRoomStatus = toggleRoomStatus;
    window.deleteRoomConfirm = deleteRoomConfirm;
    window.removeAmenity = removeAmenity;
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initRoomsPage,
        loadRooms,
        createRoomCard,
        setupRoomFilters,
        filterRooms,
        addRoom,
        updateRoom,
        deleteRoom,
        toggleRoomStatus,
        getRoomStatistics,
        searchRooms,
        getRoomsByCapacity,
        getRoomsByAvailability,
        sortRooms,
        initAdminRoomsPage,
        loadAdminRooms,
        createAdminRoomRow,
        setupRoomModal,
        showRoomModal,
        hideRoomModal,
        handleRoomFormSubmit,
        initAmenities,
        addAmenityToContainer,
        editRoom,
        deleteRoomConfirm,
        setupRoomActions
    };
}