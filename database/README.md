# Lishkara Database Setup

## PostgreSQL Database Configuration

### Using Docker (Recommended)

1. Install Docker Desktop for Mac

2. Start the database:
```bash
cd database
docker-compose up -d
```

3. Check if database is running:
```bash
docker ps
```

4. Stop the database:
```bash
docker-compose down
```

### Manual PostgreSQL Installation (Alternative)

1. Install PostgreSQL:
```bash
brew install postgresql@15
brew services start postgresql@15
```

2. Create database:
```bash
createdb lishkara_db
```

### Database Connection Details

- **Host:** localhost
- **Port:** 5432
- **Database:** lishkara_db
- **Username:** postgres
- **Password:** lishkara_password_2024

### Running Migrations

After starting the database, run migrations from the backend:

```bash
cd backend
npm run migrate
```

## Database Schema

The database includes:
- Users (with role-based access for customers and admins)
- Products and Categories
- Cart and Wishlist
- Orders and Order Items
- Reviews
- Addresses
- OTP Authentication

### Admin Credentials

The following accounts are automatically created as admin:
- **Phone:** 7988574773
- **Email:** wearelishofficial
