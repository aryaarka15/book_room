// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

// Handle login form submission
function handleLogin(event) {
    if (event) event.preventDefault();
    
    console.log('Login attempt initiated');
    
    const email = document.getElementById('login-email')?.value;
    const password = document.getElementById('login-password')?.value;
    
    if (!email || !password) {
        showToast('Please enter both email and password', 'error');
        return false;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address', 'error');
        return false;
    }
    
    // Mock authentication - in real app, this would be an API call
    const user = mockData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user && password === 'password123') { // Simple demo password
        console.log(`Login successful for user: ${user.name}`);
        
        // Mock API response
        const mockResponse = {
            success: true,
            token: 'mock-jwt-token-' + Date.now(),
            user: user
        };
        
        // Save token and user
        localStorage.setItem(APP_CONFIG.TOKEN_KEY, mockResponse.token);
        saveUser(mockResponse.user);
        
        showToast(`Welcome back, ${user.name}!`, 'success');
        
        // Redirect based on role
        setTimeout(() => {
            if (user.role === 'admin') {
                window.location.href = 'admin/dashboard.html';
            } else {
                window.location.href = 'rooms.html';
            }
        }, 1000);
        
        return true;
    } else {
        console.log('Login failed: Invalid credentials');
        showToast('Invalid email or password', 'error');
        return false;
    }
}

// Handle registration form submission
function handleRegistration(event) {
    if (event) event.preventDefault();
    
    console.log('Registration attempt initiated');
    
    const name = document.getElementById('register-name')?.value;
    const email = document.getElementById('register-email')?.value;
    const password = document.getElementById('register-password')?.value;
    const confirmPassword = document.getElementById('register-confirm-password')?.value;
    const termsAccepted = document.getElementById('terms')?.checked;
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'error');
        return false;
    }
    
    if (name.length < 2) {
        showToast('Name must be at least 2 characters long', 'error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address', 'error');
        return false;
    }
    
    if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'error');
        return false;
    }
    
    // Password strength check
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
        showToast('Password must contain uppercase, lowercase letters and numbers', 'error');
        return false;
    }
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return false;
    }
    
    if (!termsAccepted) {
        showToast('Please agree to the terms and conditions', 'error');
        return false;
    }
    
    // Check if user already exists
    const existingUser = mockData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
        showToast('An account with this email already exists', 'error');
        return false;
    }
    
    // Create new user
    const newUser = {
        id: mockData.users.length + 1,
        name: name.trim(),
        email: email.toLowerCase(),
        role: 'user',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`,
        createdAt: new Date().toISOString()
    };
    
    console.log(`Creating new user: ${newUser.name} (${newUser.email})`);
    
    // Add to mock data
    mockData.users.push(newUser);
    
    // Mock API response
    const mockResponse = {
        success: true,
        token: 'mock-jwt-token-new-user-' + Date.now(),
        user: newUser
    };
    
    // Save token and user
    localStorage.setItem(APP_CONFIG.TOKEN_KEY, mockResponse.token);
    saveUser(mockResponse.user);
    
    showToast(`Account created successfully! Welcome to ${APP_CONFIG.APP_NAME}.`, 'success');
    
    // Redirect to rooms page
    setTimeout(() => {
        window.location.href = 'rooms.html';
    }, 1000);
    
    return true;
}

// Handle logout
function handleLogout() {
    console.log('Logging out user:', appState.currentUser?.name);
    
    localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.USER_KEY);
    appState.currentUser = null;
    showToast('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
    
    return true;
}

// Initialize login page
function initLoginPage() {
    console.log('Initializing login page');
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Demo credentials button
    const demoUserBtn = document.getElementById('demo-user-btn');
    const demoAdminBtn = document.getElementById('demo-admin-btn');
    
    if (demoUserBtn) {
        demoUserBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('login-email').value = 'john@example.com';
            document.getElementById('login-password').value = 'password123';
            showToast('Demo user credentials filled', 'info');
        });
    }
    
    if (demoAdminBtn) {
        demoAdminBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('login-email').value = 'jane@example.com';
            document.getElementById('login-password').value = 'password123';
            showToast('Demo admin credentials filled', 'info');
        });
    }
    
    // If user is already logged in, redirect
    if (isLoggedIn()) {
        showToast('You are already logged in', 'info');
        setTimeout(() => {
            if (isAdmin()) {
                window.location.href = 'admin/dashboard.html';
            } else {
                window.location.href = 'rooms.html';
            }
        }, 1000);
    }
    
    return true;
}

// Initialize register page
function initRegisterPage() {
    console.log('Initializing register page');
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegistration);
    }
    
    // Password visibility toggle
    const togglePasswordBtns = document.querySelectorAll('.toggle-password');
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.querySelector('i').className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
        });
    });
    
    // If user is already logged in, redirect
    if (isLoggedIn()) {
        showToast('You are already logged in', 'info');
        setTimeout(() => {
            window.location.href = 'rooms.html';
        }, 1000);
    }
    
    return true;
}

// Check authentication status
function checkAuthStatus() {
    return {
        isLoggedIn: isLoggedIn(),
        isAdmin: isAdmin(),
        user: appState.currentUser
    };
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleLogin,
        handleRegistration,
        handleLogout,
        initLoginPage,
        initRegisterPage,
        checkAuthStatus
    };
}