const API_URL = "";
let token = localStorage.getItem('access_token');

// DOM Elements
const authContainer = document.getElementById('auth-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginFormContainer = document.getElementById('login-form-container');
const signupFormContainer = document.getElementById('signup-form-container');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const addSecretForm = document.getElementById('add-secret-form');
const secretsList = document.getElementById('secrets-list');
const logoutBtn = document.getElementById('logout-btn');
const showSignupBtn = document.getElementById('show-signup');
const showLoginBtn = document.getElementById('show-login');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        showDashboard();
    } else {
        showLogin();
    }
});

// Navigation
function showLogin() {
    authContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
    loginFormContainer.classList.remove('hidden');
    signupFormContainer.classList.add('hidden');
}

function showSignup() {
    loginFormContainer.classList.add('hidden');
    signupFormContainer.classList.remove('hidden');
}

function showDashboard() {
    authContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    // Don't auto-fetch, let user choose action
    addSecretSection.classList.add('hidden');
    secretsListSection.classList.add('hidden');
}

showSignupBtn.addEventListener('click', showSignup);
showLoginBtn.addEventListener('click', showLogin);

// Auth
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    const loginError = document.getElementById('login-error');

    try {
        const response = await fetch(`${API_URL}/token`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Incorrect username or password');

        const data = await response.json();
        token = data.access_token;
        localStorage.setItem('access_token', token);
        showDashboard();
    } catch (err) {
        loginError.textContent = err.message;
        loginError.classList.remove('hidden');
    }
});

const signupPassword = document.getElementById('signup-password');
const reqLength = document.getElementById('req-length');
const reqUpper = document.getElementById('req-upper');
const reqLower = document.getElementById('req-lower');
const reqSpecial = document.getElementById('req-special');

signupPassword.addEventListener('input', () => {
    const val = signupPassword.value;

    // Length
    if (val.length >= 8) {
        reqLength.classList.add('valid');
        reqLength.classList.remove('invalid');
    } else {
        reqLength.classList.add('invalid');
        reqLength.classList.remove('valid');
    }

    // Uppercase
    if (/[A-Z]/.test(val)) {
        reqUpper.classList.add('valid');
        reqUpper.classList.remove('invalid');
    } else {
        reqUpper.classList.add('invalid');
        reqUpper.classList.remove('valid');
    }

    // Lowercase
    if (/[a-z]/.test(val)) {
        reqLower.classList.add('valid');
        reqLower.classList.remove('invalid');
    } else {
        reqLower.classList.add('invalid');
        reqLower.classList.remove('valid');
    }

    // Special/Number
    if (/[\d@$!%*?&]/.test(val)) { // Matches basic strong password regex special chars
        reqSpecial.classList.add('valid');
        reqSpecial.classList.remove('invalid');
    } else {
        reqSpecial.classList.add('invalid');
        reqSpecial.classList.remove('valid');
    }
});

signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const full_name = document.getElementById('signup-fullname').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const messageBox = document.getElementById('signup-message');

    try {
        const response = await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, full_name })
        });

        if (!response.ok) {
            const data = await response.json();
            let errorMsg = 'Signup failed';
            if (Array.isArray(data.detail)) {
                errorMsg = data.detail.map(e => e.msg).join(', ');
            } else if (data.detail) {
                errorMsg = data.detail;
            }
            throw new Error(errorMsg);
        }

        // Show success message
        messageBox.textContent = 'Account created! Please log in.';
        messageBox.className = 'message-box success';

        // Auto-switch to login after 2 seconds
        setTimeout(() => {
            showLogin();
            messageBox.className = 'message-box hidden';
        }, 2000);
    } catch (err) {
        // Show error message
        messageBox.textContent = err.message;
        messageBox.className = 'message-box error';
    }
});

logoutBtn.addEventListener('click', () => {
    token = null;
    localStorage.removeItem('access_token');
    showLogin();
});

// Action buttons
const showAddSecretBtn = document.getElementById('show-add-secret-btn');
const showSecretsListBtn = document.getElementById('show-secrets-list-btn');
const addSecretSection = document.getElementById('add-secret-section');
const secretsListSection = document.getElementById('secrets-list-section');

showAddSecretBtn.addEventListener('click', () => {
    addSecretSection.classList.remove('hidden');
    secretsListSection.classList.add('hidden');
});

showSecretsListBtn.addEventListener('click', () => {
    addSecretSection.classList.add('hidden');
    secretsListSection.classList.remove('hidden');
    fetchSecrets();
});

// Secrets
async function fetchSecrets() {
    try {
        const response = await fetch(`${API_URL}/secrets/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            logoutBtn.click();
            return;
        }

        const secrets = await response.json();
        renderSecrets(secrets);
    } catch (err) {
        console.error('Failed to fetch secrets', err);
    }
}

function renderSecrets(secrets) {
    secretsList.innerHTML = '';
    secrets.forEach(secret => {
        const div = document.createElement('div');
        div.className = 'secret-item';
        div.innerHTML = `
            <div>
                <div class="secret-title">${secret.title}</div>
                <div class="secret-creds">${secret.username}</div>
            </div>
            <div class="secret-actions">
                <button class="copy-btn" onclick="navigator.clipboard.writeText('${secret.password}')">Copy</button>
                <button class="edit-btn" data-id="${secret.id}">Edit</button>
                <button class="delete-btn" data-id="${secret.id}">Delete</button>
            </div>
        `;
        secretsList.appendChild(div);
    });

    // Add delete event listeners
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const secretId = e.target.dataset.id;
            if (confirm('Are you sure you want to delete this secret?')) {
                await deleteSecret(secretId);
            }
        });
    });

    // Add edit event listeners
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const secretId = e.target.dataset.id;
            editSecret(secretId, secrets.find(s => s.id == secretId));
        });
    });
}

async function deleteSecret(secretId) {
    try {
        const response = await fetch(`${API_URL}/secrets/${secretId}/delete`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            fetchSecrets(); // Refresh the list
        } else {
            alert('Failed to delete secret');
        }
    } catch (err) {
        console.error('Failed to delete secret', err);
        alert('Error deleting secret');
    }
}

function editSecret(secretId, secret) {
    // Show add secret form with pre-filled data
    addSecretSection.classList.remove('hidden');
    secretsListSection.classList.add('hidden');

    document.getElementById('secret-title').value = secret.title;
    document.getElementById('secret-username').value = secret.username;
    document.getElementById('secret-password').value = secret.password;

    // Store the secret ID for update
    addSecretForm.dataset.editId = secretId;
}

addSecretForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('secret-title').value;
    const username = document.getElementById('secret-username').value;
    const password = document.getElementById('secret-password').value;
    const editId = addSecretForm.dataset.editId;

    try {
        let response;
        if (editId) {
            // Update existing secret
            response = await fetch(`${API_URL}/secrets/${editId}/update`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ title, username, password })
            });
        } else {
            // Create new secret
            response = await fetch(`${API_URL}/secrets/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ title, username, password })
            });
        }

        if (!response.ok) throw new Error(editId ? 'Failed to update secret' : 'Failed to add secret');

        addSecretForm.reset();
        delete addSecretForm.dataset.editId;

        // Switch to view secrets after save
        addSecretSection.classList.add('hidden');
        secretsListSection.classList.remove('hidden');
        fetchSecrets();
    } catch (err) {
        alert(err.message);
    }
});
