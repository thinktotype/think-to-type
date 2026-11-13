// Login Page JavaScript
// Authentication handling

// Check if already logged in
if (typeof ThinkType !== 'undefined' && ThinkType.isLoggedIn()) {
    window.location.href = 'profile.html';
}

function showTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    
    hideMessages();

    if (tab === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
        loginTab.classList.remove('active');
        signupTab.classList.add('active');
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    document.getElementById('successMessage').style.display = 'none';
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    document.getElementById('errorMessage').style.display = 'none';
}

function hideMessages() {
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('successMessage').style.display = 'none';
}

function handleLogin(e) {
    e.preventDefault();
    hideMessages();

    const emailOrUsername = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const result = ThinkType.login(emailOrUsername, password);

    if (result.success) {
        showSuccess('Login successful! Redirecting...');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1000);
    } else {
        showError(result.error);
    }
}

function handleSignup(e) {
    e.preventDefault();
    hideMessages();

    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;

    if (password !== confirm) {
        showError('Passwords do not match');
        return;
    }

    const result = ThinkType.createUser(username, email, password);

    if (result.success) {
        showSuccess('Account created! Welcome to Think & Type!');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    } else {
        showError(result.error);
    }
}
