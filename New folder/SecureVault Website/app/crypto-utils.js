/**
 * Cryptographic utilities for secure credential storage
 * Note: This is a simplified implementation for demonstration purposes.
 * In production, use established cryptographic libraries and proper key management.
 */

class CryptoUtils {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 256;
        this.ivLength = 12; // 96 bits for GCM
    }

    /**
     * Generate a random encryption key
     * @returns {Promise<CryptoKey>}
     */
    async generateKey() {
        return await window.crypto.subtle.generateKey(
            {
                name: this.algorithm,
                length: this.keyLength
            },
            true, // extractable
            ['encrypt', 'decrypt']
        );
    }

    /**
     * Derive a key from a password using PBKDF2
     * @param {string} password - The password to derive key from
     * @param {Uint8Array} salt - Random salt
     * @returns {Promise<CryptoKey>}
     */
    async deriveKeyFromPassword(password, salt) {
        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            new TextEncoder().encode(password),
            'PBKDF2',
            false,
            ['deriveBits', 'deriveKey']
        );

        return await window.crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000, // High iteration count for security
                hash: 'SHA-256'
            },
            keyMaterial,
            {
                name: this.algorithm,
                length: this.keyLength
            },
            false,
            ['encrypt', 'decrypt']
        );
    }

    /**
     * Generate a random salt
     * @param {number} length - Length of salt in bytes
     * @returns {Uint8Array}
     */
    generateSalt(length = 16) {
        return window.crypto.getRandomValues(new Uint8Array(length));
    }

    /**
     * Generate a random IV
     * @returns {Uint8Array}
     */
    generateIV() {
        return window.crypto.getRandomValues(new Uint8Array(this.ivLength));
    }

    /**
     * Encrypt data using AES-GCM
     * @param {string} data - Data to encrypt
     * @param {CryptoKey} key - Encryption key
     * @param {Uint8Array} iv - Initialization vector
     * @returns {Promise<Uint8Array>}
     */
    async encrypt(data, key, iv) {
        const encodedData = new TextEncoder().encode(data);
        const encrypted = await window.crypto.subtle.encrypt(
            {
                name: this.algorithm,
                iv: iv
            },
            key,
            encodedData
        );
        return new Uint8Array(encrypted);
    }

    /**
     * Decrypt data using AES-GCM
     * @param {Uint8Array} encryptedData - Encrypted data
     * @param {CryptoKey} key - Decryption key
     * @param {Uint8Array} iv - Initialization vector
     * @returns {Promise<string>}
     */
    async decrypt(encryptedData, key, iv) {
        const decrypted = await window.crypto.subtle.decrypt(
            {
                name: this.algorithm,
                iv: iv
            },
            key,
            encryptedData
        );
        return new TextDecoder().decode(decrypted);
    }

    /**
     * Encrypt data with password-based key derivation
     * @param {string} data - Data to encrypt
     * @param {string} password - Password for encryption
     * @returns {Promise<object>} - Object containing encrypted data, salt, and IV
     */
    async encryptWithPassword(data, password) {
        const salt = this.generateSalt();
        const iv = this.generateIV();
        const key = await this.deriveKeyFromPassword(password, salt);
        const encryptedData = await this.encrypt(data, key, iv);

        return {
            encryptedData: Array.from(encryptedData),
            salt: Array.from(salt),
            iv: Array.from(iv)
        };
    }

    /**
     * Decrypt data with password-based key derivation
     * @param {object} encryptedObject - Object containing encrypted data, salt, and IV
     * @param {string} password - Password for decryption
     * @returns {Promise<string>}
     */
    async decryptWithPassword(encryptedObject, password) {
        const salt = new Uint8Array(encryptedObject.salt);
        const iv = new Uint8Array(encryptedObject.iv);
        const encryptedData = new Uint8Array(encryptedObject.encryptedData);
        
        const key = await this.deriveKeyFromPassword(password, salt);
        return await this.decrypt(encryptedData, key, iv);
    }

    /**
     * Hash a password using SHA-256 (for password verification)
     * @param {string} password - Password to hash
     * @param {Uint8Array} salt - Salt for hashing
     * @returns {Promise<string>} - Hex-encoded hash
     */
    async hashPassword(password, salt) {
        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            new TextEncoder().encode(password),
            'PBKDF2',
            false,
            ['deriveBits']
        );

        const hash = await window.crypto.subtle.deriveBits(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            256 // 256 bits
        );

        return Array.from(new Uint8Array(hash))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    /**
     * Generate a secure random string
     * @param {number} length - Length of string
     * @returns {string}
     */
    generateRandomString(length = 32) {
        const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        const randomValues = window.crypto.getRandomValues(new Uint8Array(length));
        return Array.from(randomValues, byte => charset[byte % charset.length]).join('');
    }

    /**
     * Validate password strength
     * @param {string} password - Password to validate
     * @returns {object} - Validation result with score and feedback
     */
    validatePasswordStrength(password) {
        const checks = {
            length: password.length >= 8,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            noCommon: !this.isCommonPassword(password)
        };

        const score = Object.values(checks).filter(Boolean).length;
        let strength = 'Very Weak';
        let feedback = [];

        if (score >= 5) {
            strength = 'Strong';
        } else if (score >= 4) {
            strength = 'Good';
        } else if (score >= 3) {
            strength = 'Fair';
        } else if (score >= 2) {
            strength = 'Weak';
        }

        if (!checks.length) feedback.push('Use at least 8 characters');
        if (!checks.lowercase) feedback.push('Include lowercase letters');
        if (!checks.uppercase) feedback.push('Include uppercase letters');
        if (!checks.numbers) feedback.push('Include numbers');
        if (!checks.special) feedback.push('Include special characters');
        if (!checks.noCommon) feedback.push('Avoid common passwords');

        return {
            score,
            strength,
            feedback,
            checks
        };
    }

    /**
     * Check if password is in common passwords list
     * @param {string} password - Password to check
     * @returns {boolean}
     */
    isCommonPassword(password) {
        const commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey',
            '1234567890', 'password1', 'qwerty123', 'dragon', 'master'
        ];
        return commonPasswords.includes(password.toLowerCase());
    }

    /**
     * Sanitize input to prevent XSS
     * @param {string} input - Input to sanitize
     * @returns {string}
     */
    sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }

    /**
     * Validate URL format
     * @param {string} url - URL to validate
     * @returns {boolean}
     */
    isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Validate email format
     * @param {string} email - Email to validate
     * @returns {boolean}
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Export for use in other modules
window.CryptoUtils = CryptoUtils;
