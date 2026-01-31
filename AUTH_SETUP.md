# Authentication Setup Guide

This application uses JWT-based authentication with username/password credentials.

## Quick Start

### 1. Backend Setup

#### Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### Configure Secret Key (Optional)

For production, set a secure `SECRET_KEY` environment variable:

```bash
# Generate a secure key
openssl rand -hex 32

# Set it in your environment or create a .env file
echo "SECRET_KEY=your-generated-secret-key-here" > .env
```

For development, the backend will use a default key (not secure for production).

#### Start the Backend

```bash
cd backend
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`.

## Using the Application

### First Time Setup

1. Navigate to `http://localhost:5173`
2. You'll be redirected to the login page
3. Click "Sign up" to create a new account
4. Enter a username, email, and password (minimum 8 characters)
5. After registration, you'll be automatically logged in and redirected to the board

### Login

1. Go to `http://localhost:5173/login`
2. Enter your username and password
3. Click "Sign In"

### Logout

Click the "Logout" button in the top-right corner of the Board or Admin Panel.

## Authentication Flow

1. **Registration**: User creates account → receives JWT token → stored in localStorage
2. **Login**: User authenticates → receives JWT token → stored in localStorage
3. **Protected Routes**: All API requests include `Authorization: Bearer <token>` header
4. **Token Validation**: Backend validates JWT on every protected endpoint
5. **Logout**: Frontend clears stored token and redirects to login

## API Endpoints

### Public Endpoints (No Auth Required)

- `POST /auth/register` - Create new user account
- `POST /auth/login` - Authenticate user
- `GET /health` - Health check

### Protected Endpoints (Require Authentication)

- `GET /auth/me` - Get current user info
- `GET /board` - Get board data
- `POST /candidates` - Create candidate
- `PATCH /candidates/{id}` - Update candidate
- `DELETE /candidates/{id}` - Delete candidate
- `POST /phases` - Create phase
- `PATCH /phases/{id}` - Update phase
- `DELETE /phases/{id}` - Delete phase
- `PATCH /phases/reorder` - Reorder phases

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt
- **JWT Tokens**: Secure token-based authentication
- **Token Expiration**: Tokens expire after 7 days
- **Protected Routes**: All data endpoints require authentication
- **Client-side Validation**: Form validation before submission
- **Error Handling**: Secure error messages (no info leakage)

## Database Schema

### Users Table

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
);
```

## Development Notes

- User passwords are never stored in plain text
- JWT secret key should be changed in production
- Tokens are stored in localStorage (consider using httpOnly cookies for production)
- All form inputs have proper validation and accessibility attributes

## Troubleshooting

### "Invalid credentials" error

- Check that username and password are correct
- Usernames are case-sensitive

### Automatically logged out

- Your JWT token may have expired (7 day default)
- Re-login to get a new token

### Can't access protected routes

- Make sure you're logged in
- Check browser console for 401 errors
- Clear localStorage and login again if issues persist

### Backend won't start

- Make sure all dependencies are installed: `pip install -r requirements.txt`
- Check that ports 8000 (backend) and 5173 (frontend) are not in use

## Production Considerations

For production deployment:

1. **Set a strong SECRET_KEY** environment variable
2. **Use HTTPS** for all connections
3. **Consider httpOnly cookies** instead of localStorage for tokens
4. **Add rate limiting** on auth endpoints
5. **Enable CORS** only for your production domain
6. **Use a production-grade database** (PostgreSQL, etc.)
7. **Implement refresh tokens** for better security
8. **Add email verification** for new accounts
9. **Add password reset** functionality
10. **Monitor failed login attempts** and implement account lockout
