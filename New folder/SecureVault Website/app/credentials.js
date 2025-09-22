class CredentialManager {
    constructor() {
        this.credentials = this.loadCredentials();
        this.currentFilter = 'all';
        this.currentView = 'grid';
        this.editingId = null;
        this.nextId = this.getNextId();
        
        this.initializeElements();
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    initializeElements() {
        // Main elements
        this.searchInput = document.getElementById('searchInput');
        this.credentialsContainer = document.getElementById('credentialsContainer');
        this.emptyState = document.getElementById('emptyState');
        this.addCredentialBtn = document.getElementById('addCredentialBtn');
        
        // Filter elements
        this.filterButtons = document.querySelectorAll('.filter-btn');
        
        // View controls
        this.gridViewBtn = document.getElementById('gridViewBtn');
        this.listViewBtn = document.getElementById('listViewBtn');
        
        // Modal elements
        this.credentialModal = document.getElementById('credentialModal');
        this.viewModal = document.getElementById('viewModal');
        this.credentialForm = document.getElementById('credentialForm');
        this.closeModal = document.getElementById('closeModal');
        this.closeViewModal = document.getElementById('closeViewModal');
        this.cancelBtn = document.getElementById('cancelBtn');
        
        // Form elements
        this.credentialName = document.getElementById('credentialName');
        this.credentialUrl = document.getElementById('credentialUrl');
        this.credentialUsername = document.getElementById('credentialUsername');
        this.credentialPassword = document.getElementById('credentialPassword');
        this.credentialCategory = document.getElementById('credentialCategory');
        this.credentialNotes = document.getElementById('credentialNotes');
        this.passwordToggle = document.getElementById('passwordToggle');
        this.generatePassword = document.getElementById('generatePassword');
        this.passwordStrength = document.getElementById('passwordStrength');
        
        // Stats elements
        this.totalCount = document.getElementById('totalCount');
        this.strongCount = document.getElementById('strongCount');
        this.lastUpdated = document.getElementById('lastUpdated');
    }

    bindEvents() {
        // Search functionality
        this.searchInput.addEventListener('input', () => this.handleSearch());
        
        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
        
        // View controls
        this.gridViewBtn.addEventListener('click', () => this.setView('grid'));
        this.listViewBtn.addEventListener('click', () => this.setView('list'));
        
        // Add credential button
        this.addCredentialBtn.addEventListener('click', () => this.showAddForm());
        
        // Modal controls
        this.closeModal.addEventListener('click', () => this.hideModal());
        this.closeViewModal.addEventListener('click', () => this.hideViewModal());
        this.cancelBtn.addEventListener('click', () => this.hideModal());
        
        // Form submission
        this.credentialForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Password controls
        this.passwordToggle.addEventListener('click', () => this.togglePasswordVisibility());
        this.generatePassword.addEventListener('click', () => this.generateStrongPassword());
        this.credentialPassword.addEventListener('input', () => this.checkPasswordStrength());
        
        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target === this.credentialModal) this.hideModal();
            if (e.target === this.viewModal) this.hideViewModal();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal();
                this.hideViewModal();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.showAddForm();
            }
        });
    }

    handleSearch() {
        const searchTerm = this.searchInput.value.toLowerCase();
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }

    setView(view) {
        this.currentView = view;
        
        // Update view buttons
        this.gridViewBtn.classList.toggle('active', view === 'grid');
        this.listViewBtn.classList.toggle('active', view === 'list');
        
        // Update container class
        this.credentialsContainer.classList.toggle('list-view', view === 'list');
    }

    getFilteredCredentials() {
        let filtered = this.credentials;
        
        // Apply category filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(cred => cred.category === this.currentFilter);
        }
        
        // Apply search filter
        const searchTerm = this.searchInput.value.toLowerCase();
        if (searchTerm) {
            filtered = filtered.filter(cred => 
                cred.name.toLowerCase().includes(searchTerm) ||
                cred.username.toLowerCase().includes(searchTerm) ||
                cred.url.toLowerCase().includes(searchTerm) ||
                (cred.notes && cred.notes.toLowerCase().includes(searchTerm))
            );
        }
        
        return filtered;
    }

    createCredentialCard(credential) {
        const card = document.createElement('div');
        card.className = 'credential-card fade-in';
        card.dataset.id = credential.id;
        
        const categoryIcon = this.getCategoryIcon(credential.category);
        const maskedPassword = this.maskPassword(credential.password);
        
        card.innerHTML = `
            <div class="credential-header">
                <div class="credential-icon">
                    <i class="${categoryIcon}"></i>
                </div>
                <div class="credential-info">
                    <h3>${this.escapeHtml(credential.name)}</h3>
                    <div class="category">${credential.category}</div>
                </div>
            </div>
            <div class="credential-details">
                <div class="credential-detail">
                    <i class="fas fa-user"></i>
                    <span>${this.escapeHtml(credential.username)}</span>
                </div>
                <div class="credential-detail">
                    <i class="fas fa-lock"></i>
                    <span>${maskedPassword}</span>
                </div>
                ${credential.url ? `
                <div class="credential-detail">
                    <i class="fas fa-globe"></i>
                    <span>${this.escapeHtml(credential.url)}</span>
                </div>
                ` : ''}
            </div>
            <div class="credential-actions">
                <button class="action-btn view" onclick="credentialManager.viewCredential(${credential.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn edit" onclick="credentialManager.editCredential(${credential.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="credentialManager.deleteCredential(${credential.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return card;
    }

    getCategoryIcon(category) {
        const icons = {
            website: 'fas fa-globe',
            email: 'fas fa-envelope',
            banking: 'fas fa-university',
            social: 'fas fa-users',
            other: 'fas fa-key'
        };
        return icons[category] || 'fas fa-key';
    }

    maskPassword(password) {
        return '•'.repeat(Math.min(password.length, 12));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    render() {
        const filteredCredentials = this.getFilteredCredentials();
        
        // Clear container
        this.credentialsContainer.innerHTML = '';
        
        if (filteredCredentials.length === 0) {
            this.emptyState.style.display = 'block';
            this.credentialsContainer.style.display = 'none';
        } else {
            this.emptyState.style.display = 'none';
            this.credentialsContainer.style.display = 'grid';
            
            filteredCredentials.forEach(credential => {
                const card = this.createCredentialCard(credential);
                this.credentialsContainer.appendChild(card);
            });
        }
    }

    updateStats() {
        this.totalCount.textContent = this.credentials.length;
        
        const strongPasswords = this.credentials.filter(cred => 
            this.isStrongPassword(cred.password)
        ).length;
        this.strongCount.textContent = strongPasswords;
        
        if (this.credentials.length > 0) {
            const lastUpdated = Math.max(...this.credentials.map(cred => 
                new Date(cred.updatedAt || cred.createdAt).getTime()
            ));
            this.lastUpdated.textContent = new Date(lastUpdated).toLocaleDateString();
        } else {
            this.lastUpdated.textContent = 'Never';
        }
    }

    isStrongPassword(password) {
        // Check for strong password criteria
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        const isLongEnough = password.length >= 8;
        
        return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar && isLongEnough;
    }

    showAddForm() {
        this.editingId = null;
        this.credentialForm.reset();
        document.getElementById('modalTitle').textContent = 'Add New Credential';
        document.getElementById('saveBtn').textContent = 'Save Credential';
        this.credentialModal.style.display = 'block';
        this.credentialName.focus();
        this.updatePasswordStrength();
    }

    editCredential(id) {
        const credential = this.credentials.find(cred => cred.id === id);
        if (!credential) return;
        
        this.editingId = id;
        this.credentialName.value = credential.name;
        this.credentialUrl.value = credential.url || '';
        this.credentialUsername.value = credential.username;
        this.credentialPassword.value = credential.password;
        this.credentialCategory.value = credential.category;
        this.credentialNotes.value = credential.notes || '';
        
        document.getElementById('modalTitle').textContent = 'Edit Credential';
        document.getElementById('saveBtn').textContent = 'Update Credential';
        this.credentialModal.style.display = 'block';
        this.credentialName.focus();
        this.updatePasswordStrength();
    }

    viewCredential(id) {
        const credential = this.credentials.find(cred => cred.id === id);
        if (!credential) return;
        
        const modalBody = document.getElementById('viewModalBody');
        modalBody.innerHTML = `
            <div class="credential-view">
                <div class="view-section">
                    <h3><i class="fas fa-info-circle"></i> Basic Information</h3>
                    <div class="view-item">
                        <label>Service/Website:</label>
                        <span>${this.escapeHtml(credential.name)}</span>
                    </div>
                    <div class="view-item">
                        <label>Category:</label>
                        <span class="category-badge">${credential.category}</span>
                    </div>
                    ${credential.url ? `
                    <div class="view-item">
                        <label>Website URL:</label>
                        <span><a href="${credential.url}" target="_blank" rel="noopener">${this.escapeHtml(credential.url)}</a></span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="view-section">
                    <h3><i class="fas fa-user-lock"></i> Login Details</h3>
                    <div class="view-item">
                        <label>Username/Email:</label>
                        <span class="copyable" onclick="credentialManager.copyToClipboard('${this.escapeHtml(credential.username)}')">
                            ${this.escapeHtml(credential.username)} <i class="fas fa-copy"></i>
                        </span>
                    </div>
                    <div class="view-item">
                        <label>Password:</label>
                        <span class="copyable" onclick="credentialManager.copyToClipboard('${this.escapeHtml(credential.password)}')">
                            <span class="password-display">${this.maskPassword(credential.password)}</span>
                            <button class="toggle-password-btn" onclick="event.stopPropagation(); credentialManager.togglePasswordDisplay(this)">
                                <i class="fas fa-eye"></i>
                            </button>
                            <i class="fas fa-copy"></i>
                        </span>
                    </div>
                </div>
                
                ${credential.notes ? `
                <div class="view-section">
                    <h3><i class="fas fa-sticky-note"></i> Notes</h3>
                    <div class="notes-content">${this.escapeHtml(credential.notes)}</div>
                </div>
                ` : ''}
                
                <div class="view-section">
                    <h3><i class="fas fa-clock"></i> Timestamps</h3>
                    <div class="view-item">
                        <label>Created:</label>
                        <span>${new Date(credential.createdAt).toLocaleString()}</span>
                    </div>
                    ${credential.updatedAt ? `
                    <div class="view-item">
                        <label>Last Updated:</label>
                        <span>${new Date(credential.updatedAt).toLocaleString()}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Store the credential ID for edit/delete actions
        this.viewModal.dataset.credentialId = id;
        this.viewModal.style.display = 'block';
        
        // Bind edit and delete buttons
        document.getElementById('editCredentialBtn').onclick = () => {
            this.hideViewModal();
            this.editCredential(id);
        };
        
        document.getElementById('deleteCredentialBtn').onclick = () => {
            this.hideViewModal();
            this.deleteCredential(id);
        };
    }

    togglePasswordDisplay(button) {
        const passwordDisplay = button.parentElement.querySelector('.password-display');
        const icon = button.querySelector('i');
        
        if (passwordDisplay.textContent.includes('•')) {
            const credential = this.credentials.find(cred => cred.id == this.viewModal.dataset.credentialId);
            passwordDisplay.textContent = credential.password;
            icon.className = 'fas fa-eye-slash';
        } else {
            passwordDisplay.textContent = this.maskPassword(passwordDisplay.textContent);
            icon.className = 'fas fa-eye';
        }
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Copied to clipboard!', 'success');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('Copied to clipboard!', 'success');
        });
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.credentialForm);
        const credential = {
            name: formData.get('name').trim(),
            url: formData.get('url').trim(),
            username: formData.get('username').trim(),
            password: formData.get('password'),
            category: formData.get('category'),
            notes: formData.get('notes').trim(),
            createdAt: new Date().toISOString()
        };
        
        // Validate required fields
        if (!credential.name || !credential.username || !credential.password) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        // Validate URL if provided
        if (credential.url && !this.isValidUrl(credential.url)) {
            this.showNotification('Please enter a valid URL', 'error');
            return;
        }
        
        if (this.editingId) {
            // Update existing credential
            const index = this.credentials.findIndex(cred => cred.id === this.editingId);
            if (index !== -1) {
                credential.id = this.editingId;
                credential.createdAt = this.credentials[index].createdAt;
                credential.updatedAt = new Date().toISOString();
                this.credentials[index] = credential;
                this.showNotification('Credential updated successfully!', 'success');
            }
        } else {
            // Add new credential
            credential.id = this.nextId++;
            this.credentials.unshift(credential);
            this.showNotification('Credential added successfully!', 'success');
        }
        
        this.saveCredentials();
        this.render();
        this.updateStats();
        this.hideModal();
    }

    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    deleteCredential(id) {
        if (confirm('Are you sure you want to delete this credential? This action cannot be undone.')) {
            this.credentials = this.credentials.filter(cred => cred.id !== id);
            this.saveCredentials();
            this.render();
            this.updateStats();
            this.showNotification('Credential deleted successfully!', 'success');
        }
    }

    togglePasswordVisibility() {
        const type = this.credentialPassword.type === 'password' ? 'text' : 'password';
        this.credentialPassword.type = type;
        
        const icon = this.passwordToggle.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    }

    generateStrongPassword() {
        const length = 16;
        const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        let password = '';
        
        // Ensure at least one character from each category
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
        password += '0123456789'[Math.floor(Math.random() * 10)];
        password += '!@#$%^&*()_+-=[]{}|;:,.<>?'[Math.floor(Math.random() * 32)];
        
        // Fill the rest randomly
        for (let i = 4; i < length; i++) {
            password += charset[Math.floor(Math.random() * charset.length)];
        }
        
        // Shuffle the password
        password = password.split('').sort(() => Math.random() - 0.5).join('');
        
        this.credentialPassword.value = password;
        this.checkPasswordStrength();
        this.showNotification('Strong password generated!', 'success');
    }

    checkPasswordStrength() {
        const password = this.credentialPassword.value;
        const strengthBar = this.passwordStrength.querySelector('.strength-fill');
        const strengthText = this.passwordStrength.querySelector('.strength-text');
        
        let strength = 0;
        let strengthLabel = 'Very Weak';
        
        if (password.length >= 8) strength += 1;
        if (/[a-z]/.test(password)) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/\d/.test(password)) strength += 1;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;
        
        switch (strength) {
            case 0:
            case 1:
                strengthLabel = 'Very Weak';
                strengthBar.className = 'strength-fill';
                break;
            case 2:
                strengthLabel = 'Weak';
                strengthBar.className = 'strength-fill weak';
                break;
            case 3:
                strengthLabel = 'Fair';
                strengthBar.className = 'strength-fill fair';
                break;
            case 4:
                strengthLabel = 'Good';
                strengthBar.className = 'strength-fill good';
                break;
            case 5:
                strengthLabel = 'Strong';
                strengthBar.className = 'strength-fill strong';
                break;
        }
        
        strengthText.textContent = strengthLabel;
    }

    updatePasswordStrength() {
        this.checkPasswordStrength();
    }

    hideModal() {
        this.credentialModal.style.display = 'none';
        this.credentialForm.reset();
        this.editingId = null;
    }

    hideViewModal() {
        this.viewModal.style.display = 'none';
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    saveCredentials() {
        // In a real application, you would encrypt the credentials before storing
        // For this demo, we'll store them as-is (NOT recommended for production)
        localStorage.setItem('credentials', JSON.stringify(this.credentials));
        localStorage.setItem('nextId', this.nextId.toString());
    }

    loadCredentials() {
        const saved = localStorage.getItem('credentials');
        return saved ? JSON.parse(saved) : [];
    }

    getNextId() {
        const saved = localStorage.getItem('nextId');
        return saved ? parseInt(saved) : 1;
    }
}

// Add CSS for notifications
const notificationStyles = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .credential-view {
        max-height: 60vh;
        overflow-y: auto;
    }
    
    .view-section {
        margin-bottom: 2rem;
        padding-bottom: 1.5rem;
        border-bottom: 1px solid #e9ecef;
    }
    
    .view-section:last-child {
        border-bottom: none;
        margin-bottom: 0;
    }
    
    .view-section h3 {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.1rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: #2c3e50;
    }
    
    .view-section h3 i {
        color: #3498db;
    }
    
    .view-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 0;
        border-bottom: 1px solid #f8f9fa;
    }
    
    .view-item:last-child {
        border-bottom: none;
    }
    
    .view-item label {
        font-weight: 500;
        color: #6c757d;
        min-width: 120px;
    }
    
    .view-item span {
        color: #495057;
        word-break: break-all;
        text-align: right;
        flex: 1;
        margin-left: 1rem;
    }
    
    .category-badge {
        background: #e3f2fd;
        color: #1976d2;
        padding: 0.25rem 0.75rem;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .copyable {
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem;
        border-radius: 6px;
        transition: background-color 0.3s ease;
    }
    
    .copyable:hover {
        background: #f8f9fa;
    }
    
    .copyable i {
        color: #6c757d;
        font-size: 0.9rem;
    }
    
    .password-display {
        font-family: monospace;
        letter-spacing: 1px;
    }
    
    .toggle-password-btn {
        background: none;
        border: none;
        cursor: pointer;
        color: #6c757d;
        padding: 0.25rem;
        border-radius: 4px;
        transition: all 0.3s ease;
    }
    
    .toggle-password-btn:hover {
        background: #e9ecef;
        color: #495057;
    }
    
    .notes-content {
        background: #f8f9fa;
        padding: 1rem;
        border-radius: 8px;
        border-left: 4px solid #3498db;
        white-space: pre-wrap;
        line-height: 1.6;
    }
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Initialize the credential manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.credentialManager = new CredentialManager();
});

// Add some sample credentials for first-time users
if (!localStorage.getItem('credentials') || JSON.parse(localStorage.getItem('credentials')).length === 0) {
    const sampleCredentials = [
        {
            id: 1,
            name: 'Gmail',
            url: 'https://gmail.com',
            username: 'user@example.com',
            password: 'SamplePassword123!',
            category: 'email',
            notes: 'Personal email account',
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: 'GitHub',
            url: 'https://github.com',
            username: 'username',
            password: 'GitHubPass456!',
            category: 'website',
            notes: 'Code repository access',
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            name: 'Bank of America',
            url: 'https://bankofamerica.com',
            username: 'user123',
            password: 'BankPass789!',
            category: 'banking',
            notes: 'Primary checking account',
            createdAt: new Date().toISOString()
        }
    ];
    localStorage.setItem('credentials', JSON.stringify(sampleCredentials));
    localStorage.setItem('nextId', '4');
}
