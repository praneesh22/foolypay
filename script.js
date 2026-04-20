// Utility Functions
function generateId() {
    return Math.random().toString(36).substring(2, 10);
}

function encodeData(data) {
    return btoa(JSON.stringify(data));
}

function decodeData(encoded) {
    try {
        return JSON.parse(atob(encoded));
    } catch (e) {
        return null;
    }
}

function showToast(message, type = 'success') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Link copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy link', 'error');
    });
}

function getPrankLink(id, msg) {
    const data = { id, msg };
    const encoded = encodeData(data);
    return `p.html?data=${encoded}`;
}

// localStorage helpers
function setLocalStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getLocalStorage(key) {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
}

function removeLocalStorage(key) {
    localStorage.removeItem(key);
}

// Auth Functions
function signup(name, email, password) {
    const users = getLocalStorage('users') || [];
    
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already exists' };
    }
    
    const user = { id: generateId(), name, email, password };
    users.push(user);
    setLocalStorage('users', users);
    setLocalStorage('currentUser', user);
    
    // Initialize user data
    setLocalStorage(`userData_${user.id}`, {
        balance: 500,
        spinsUsed: 0,
        scratchUsed: 0,
        prankStatus: {}
    });
    
    return { success: true, message: 'Signup successful!' };
}

function login(email, password) {
    const users = getLocalStorage('users') || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        return { success: false, message: 'Invalid credentials' };
    }
    
    setLocalStorage('currentUser', user);
    return { success: true, message: 'Login successful!' };
}

function logout() {
    removeLocalStorage('currentUser');
    window.location.href = 'fake-app.html';
}

function getCurrentUser() {
    return getLocalStorage('currentUser');
}

function getUserData() {
    const user = getCurrentUser();
    if (!user) return null;
    return getLocalStorage(`userData_${user.id}`) || {
        balance: 500,
        spinsUsed: 0,
        scratchUsed: 0,
        prankStatus: {}
    };
}

function updateUserData(data) {
    const user = getCurrentUser();
    if (!user) return;
    const currentData = getUserData() || {};
    setLocalStorage(`userData_${user.id}`, { ...currentData, ...data });
}

// Spin Wheel
function spinWheel() {
    const userData = getUserData();
    if (!userData) {
        showToast('Please login first', 'error');
        return null;
    }
    
    if (userData.spinsUsed >= 2) {
        showToast('Maximum spins reached!', 'error');
        return null;
    }
    
    const rewards = [30, 10, 5];
    const randomIndex = Math.floor(Math.random() * rewards.length);
    const reward = rewards[randomIndex];
    
    // Calculate rotation (5 full rotations + segment)
    const segmentAngle = 360 / rewards.length;
    const targetAngle = 360 * 5 + (randomIndex * segmentAngle) + (segmentAngle / 2);
    
    updateUserData({ spinsUsed: userData.spinsUsed + 1, balance: userData.balance + reward });
    
    return { reward, targetAngle };
}

// Scratch Card
function scratchCard() {
    const userData = getUserData();
    if (!userData) {
        showToast('Please login first', 'error');
        return null;
    }
    
    if (userData.scratchUsed >= 2) {
        showToast('Maximum scratches reached!', 'error');
        return null;
    }
    
    const rewards = [5, 10, 20];
    const reward = rewards[Math.floor(Math.random() * rewards.length)];
    
    updateUserData({ scratchUsed: userData.scratchUsed + 1, balance: userData.balance + reward });
    
    return reward;
}

// Withdraw
function processWithdrawal(upiId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(true);
        }, 3000 + Math.random() * 2000);
    });
}

// Prank Link Status
function setPrankStatus(prankId, status) {
    const prankStatus = getLocalStorage('prankStatus') || {};
    prankStatus[prankId] = status;
    setLocalStorage('prankStatus', prankStatus);
}

function getPrankStatus(prankId) {
    const prankStatus = getLocalStorage('prankStatus') || {};
    return prankStatus[prankId];
}

// Page Navigation
function navigateTo(page) {
    window.location.href = page;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Add animation delays to feature cards
    const cards = document.querySelectorAll('.feature-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${0.3 + index * 0.1}s`;
    });
});
