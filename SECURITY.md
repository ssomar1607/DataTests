# Security Considerations

## Overview
This document outlines security considerations for the DataTest application. Please review and implement these recommendations before deploying to production.

## Critical Security Items

### 1. Change Default Credentials
**Priority: CRITICAL**

The application creates a default admin user with credentials:
- Username: `admin`
- Password: `admin123`

**Action Required:**
- Immediately change the admin password after first login in production
- Use a strong password with at least 12 characters, including uppercase, lowercase, numbers, and special characters

### 2. Update Environment Variables
**Priority: CRITICAL**

The `.env` file contains placeholder values that must be changed:

```bash
# Generate a secure SECRET_KEY
SECRET_KEY=your-secret-key-change-this-in-production  # CHANGE THIS

# Generate a secure ENCRYPTION_KEY (use the command below)
ENCRYPTION_KEY=your-encryption-key-change-this-in-production  # CHANGE THIS
```

**Generate Encryption Key:**
```bash
python3 -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

**Generate Secret Key:**
```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 3. Email Configuration
**Priority: HIGH**

Update SMTP credentials in `.env`:
```bash
SMTP_USER=your-email@gmail.com        # Use your actual email
SMTP_PASSWORD=your-app-password       # Use app-specific password
SMTP_FROM=your-email@gmail.com
```

For Gmail, create an [App Password](https://myaccount.google.com/apppasswords) instead of using your main password.

### 4. Database Security
**Priority: HIGH**

- Database passwords are encrypted using Fernet encryption
- The ENCRYPTION_KEY must remain constant - changing it will make existing encrypted passwords unreadable
- Backup your ENCRYPTION_KEY securely
- Use strong passwords for all database connections

### 5. HTTPS/TLS
**Priority: CRITICAL for production**

- The application runs on HTTP by default
- **Always use HTTPS in production** with a valid SSL/TLS certificate
- Use a reverse proxy like Nginx or Apache with SSL termination

### 6. File Permissions
**Priority: MEDIUM**

Ensure proper file permissions:
```bash
chmod 600 .env                    # Only owner can read/write
chmod 644 backend/core/config.py  # Prevent unauthorized modifications
```

## Files to Protect

The following files are already in `.gitignore` and should **NEVER** be committed:
- `.env` - Contains sensitive credentials
- `*.db` - SQLite database files
- `*.log` - May contain sensitive information
- `*.sqlite*` - Database files

## Production Deployment Checklist

- [ ] Change default admin password
- [ ] Generate and set unique SECRET_KEY
- [ ] Generate and set unique ENCRYPTION_KEY
- [ ] Configure SMTP with real credentials
- [ ] Set up HTTPS/TLS
- [ ] Configure firewall rules
- [ ] Set proper file permissions
- [ ] Review and restrict CORS settings if needed
- [ ] Enable application logging and monitoring
- [ ] Set up regular database backups
- [ ] Backup ENCRYPTION_KEY securely

## Reporting Security Issues

If you discover a security vulnerability, please:
1. Do NOT open a public issue
2. Email the repository owner directly
3. Include detailed steps to reproduce

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [FastAPI Security Best Practices](https://fastapi.tiangolo.com/tutorial/security/)
- [Python Cryptography Documentation](https://cryptography.io/)
