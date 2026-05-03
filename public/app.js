// API URL - change this when deploying
const API_URL = window.location.origin.includes('localhost') 
    ? 'http://localhost:5000/api' 
    : '/api';

// State
let currentToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let currentEditId = null;

// Check if user is already logged in
if (currentToken && currentUser) {
    showApp();
    loadNotes();
}

// Auth Functions
function showSignup() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
}

function showApp() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    document.getElementById('username-display').textContent = `Hello, ${currentUser?.username || 'User'}!`;
}

function showAuth() {
    document.getElementById('app-container').classList.add('hidden');
    document.getElementById('auth-container').classList.remove('hidden');
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Login Form
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentToken = data.token;
            currentUser = data.user;
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            showApp();
            loadNotes();
            showToast('Login successful!');
            document.getElementById('login-form-element').reset();
        } else {
            showToast(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

// Signup Form
async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signup-username').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentToken = data.token;
            currentUser = data.user;
            localStorage.setItem('token', currentToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            showApp();
            loadNotes();
            showToast('Signup successful!');
            document.getElementById('signup-form-element').reset();
        } else {
            showToast(data.message || 'Signup failed', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

// Logout
function logout() {
    currentToken = null;
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showAuth();
    showToast('Logged out successfully');
}

// Notes Functions
async function loadNotes() {
    try {
        const response = await fetch(`${API_URL}/notes`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const notes = await response.json();
        
        if (response.ok) {
            displayNotes(notes);
        } else {
            showToast('Failed to load notes', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

function displayNotes(notes) {
    const grid = document.getElementById('notes-grid');
    
    if (notes.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>No notes yet</h3>
                <p>Create your first note above!</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = notes.map(note => `
        <div class="note-card">
            <h3>${escapeHtml(note.title)}</h3>
            <p>${escapeHtml(note.content)}</p>
            <div class="date">${new Date(note.updatedAt).toLocaleString()}</div>
            <div class="note-actions">
                <button class="edit-btn" onclick="openEditModal('${note._id}', '${escapeHtml(note.title)}', '${escapeHtml(note.content)}')">Edit</button>
                <button class="delete-btn" onclick="deleteNote('${note._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function addNote() {
    const title = document.getElementById('note-title').value.trim();
    const content = document.getElementById('note-content').value.trim();
    
    if (!title || !content) {
        showToast('Please fill in both title and content', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ title, content })
        });
        
        if (response.ok) {
            document.getElementById('note-title').value = '';
            document.getElementById('note-content').value = '';
            loadNotes();
            showToast('Note added successfully!');
        } else {
            showToast('Failed to add note', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

async function deleteNote(id) {
    if (!confirm('Are you sure you want to delete this note?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/notes/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        if (response.ok) {
            loadNotes();
            showToast('Note deleted successfully!');
        } else {
            showToast('Failed to delete note', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

// Edit Modal Functions
function openEditModal(id, title, content) {
    currentEditId = id;
    document.getElementById('edit-title').value = title;
    document.getElementById('edit-content').value = content;
    document.getElementById('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
    currentEditId = null;
    document.getElementById('edit-modal').classList.add('hidden');
}

async function saveEdit() {
    const title = document.getElementById('edit-title').value.trim();
    const content = document.getElementById('edit-content').value.trim();
    
    if (!title || !content) {
        showToast('Please fill in both title and content', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/notes/${currentEditId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ title, content })
        });
        
        if (response.ok) {
            closeEditModal();
            loadNotes();
            showToast('Note updated successfully!');
        } else {
            showToast('Failed to update note', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

// Event Listeners
document.getElementById('login-form-element').addEventListener('submit', handleLogin);
document.getElementById('signup-form-element').addEventListener('submit', handleSignup);

// Close modal when clicking outside
document.getElementById('edit-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeEditModal();
    }
});
