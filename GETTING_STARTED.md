# 🎯 Getting Started with Lishkara

Welcome! This guide will get you from zero to a running e-commerce store in minutes.

---

## ✅ Pre-Flight Checklist

### Required (Choose One Path)

**Path A: Docker (Easiest)**
- [ ] macOS with Docker Desktop installed
- [ ] That's it!

**Path B: Manual Setup**
- [ ] macOS
- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL 15+ OR Docker for database only

**Path C: Deploy to Google Cloud**
- [ ] Google Cloud account
- [ ] Google Cloud SDK installed (`gcloud --version`)
- [ ] Billing enabled on your GCP project

---

## 🚀 Quick Start (Docker)

### 1. Open Terminal
```bash
cd /Users/vinayak/lishkara1029
```

### 2. Start Everything
```bash
./start.sh
```

This will:
- Start PostgreSQL database
- Run database migrations
- Start backend API (port 5000)
- Start frontend (port 3000)

### 3. Open Your Browser
```
http://localhost:3000
```

### 4. Login as Admin
- Click "Login" button
- Enter: `7988574773` (or `wearelishofficial`)
- Get OTP from logs:
  ```bash
  docker logs lishkara_backend
  ```
- Look for: `📱 SMS OTP for 7988574773: 123456`
- Enter the 6-digit code
- You're in! 🎉

### 5. Add Your First Product
- Click "Admin" in header
- Click "Add Product"
- Fill in:
  - **Name:** iPhone 15 Pro Max Cover
  - **Description:** Premium leather cover
  - **Price:** 799
  - **Compare Price:** 1299 (optional, shows discount)
  - **Category:** Mobile Covers
  - **Brand:** Premium
  - **Stock:** 50
  - **SKU:** COVER-IP15-001
  - **Images:** Paste image URLs (comma separated)
    ```
    https://example.com/image1.jpg, https://example.com/image2.jpg
    ```
- Click "Create Product"
- Product appears on homepage!

### 6. Test as Customer
- Logout (top right)
- Login with any email: `customer@gmail.com`
- Get OTP from logs, enter it
- Browse products
- Add to cart
- Go to cart
- Proceed to checkout
- Place order

### 7. Manage Order (as Admin)
- Logout, login as admin again
- Click "Admin" → "Orders" tab
- See the new order
- Click "Update Status"
- Change to: `processing`, `shipped`, `delivered`

### 8. Stop Everything
```bash
./stop.sh
```

---

## 🎓 Detailed Setup (Manual)

### Step 1: Database

#### Option A: PostgreSQL with Docker
```bash
cd database
docker-compose up -d

# Verify running
docker ps
# Should see: lishkara_db
```

#### Option B: Install PostgreSQL
```bash
# Install
brew install postgresql@15

# Start service
brew services start postgresql@15

# Create database
createdb lishkara_db

# Verify
psql lishkara_db
# Type \q to exit
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Check .env file exists and is configured
cat .env

# Should contain database connection details
# If not, copy from .env.example:
cp .env.example .env
# Then edit .env with your values

# Run migrations
npm run migrate

# You should see:
# ✅ Database migrations completed successfully!

# Start backend
npm run dev

# Should see:
# 🚀 Lishkara API server running on port 5000
# ✅ Database connection verified
```

Keep this terminal open, backend is running!

### Step 3: Frontend Setup

Open NEW terminal:

```bash
cd frontend

# Install dependencies
npm install

# Check .env.local exists
cat .env.local

# Should contain:
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# If not:
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start frontend
npm run dev

# Should see:
# ▲ Next.js 14.0.4
# - Local:   http://localhost:3000
```

### Step 4: Access Application

Open browser: `http://localhost:3000`

---

## ☁️  Deploy to Google Cloud

### Prerequisites
```bash
# Install Google Cloud SDK (if not already)
brew install google-cloud-sdk

# Login to Google Cloud
gcloud auth login

# Create project (or use existing)
gcloud projects create lishkara-prod
gcloud config set project lishkara-prod

# Enable billing (required)
# Go to: https://console.cloud.google.com/billing
```

### Deploy
```bash
cd /Users/vinayak/lishkara1029

# Run deployment script
./deploy-to-google.sh

# Follow prompts:
# 1. Enter database password (remember this!)
# 2. Enter JWT secret (random string)
# 3. Confirm deployment
# 4. Wait 10-15 minutes

# Script will:
# - Create Cloud SQL database
# - Build and deploy backend
# - Build and deploy frontend
# - Configure networking
# - Output your live URLs

# At the end you'll see:
# ✅✅✅ DEPLOYMENT SUCCESSFUL! ✅✅✅
# 🌐 Your store: https://lishkara-frontend-xxx.run.app
```

### After Deployment

1. **Run Migrations:**
   ```bash
   gcloud sql connect lishkara-db --user=postgres
   # Enter password when prompted
   
   # In psql terminal:
   # Copy and paste entire contents of:
   # backend/src/migrations/schema.sql
   ```

2. **Get OTP from Logs:**
   ```bash
   gcloud run logs tail lishkara-backend --region us-central1
   ```

3. **Login and Start Selling!**

---

## 🔧 Configuration

### Email OTP Setup (Optional)

1. **Get Gmail App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Generate password for "Mail"
   - Copy the password

2. **Update backend/.env:**
   ```env
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
   ```

3. **Restart backend:**
   ```bash
   docker-compose restart backend
   # OR if manual: restart npm run dev
   ```

### SMS OTP Setup (Optional)

1. **Sign up for Twilio:**
   - Go to: https://www.twilio.com/try-twilio
   - Get free trial account
   - Copy: Account SID, Auth Token, Phone Number

2. **Update backend/.env:**
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

3. **Restart backend**

**Note:** Without these configured, OTP will appear in backend logs (perfect for development!)

---

## 🐛 Troubleshooting

### "Cannot connect to database"
```bash
# Check database is running
docker ps | grep lishkara_db

# If not running:
cd database
docker-compose up -d

# Wait 10 seconds, try again
```

### "Port 3000 already in use"
```bash
# Find what's using port
lsof -ti:3000

# Kill it
kill -9 $(lsof -ti:3000)

# Restart frontend
cd frontend && npm run dev
```

### "OTP not received"
```bash
# OTP is always in backend logs
docker logs lishkara_backend --tail 50

# Look for lines like:
# 📱 SMS OTP for 7988574773: 123456
# 📧 Email OTP for user@email.com: 654321
```

### "Admin panel not accessible"
Make sure you're logged in with:
- Phone: `7988574773` OR
- Email: `wearelishofficial`

Any other credential = customer role

### "Products not showing"
1. Login as admin
2. Add at least one product
3. Refresh homepage
4. Products should appear

### "Can't add to cart"
- Make sure you're logged in
- Check backend logs for errors
- Verify product has stock > 0

---

## 📊 Verify Installation

### Check Backend Health
```bash
curl http://localhost:5000/api/health

# Should return:
# {"status":"OK","message":"Lishkara API is running"}
```

### Check Database Connection
```bash
docker exec -it lishkara_db psql -U postgres -d lishkara_db -c "SELECT COUNT(*) FROM users;"

# Should return count of users (at least 2 admins)
```

### Check Frontend
Open: http://localhost:3000
- Homepage loads ✅
- Can click products ✅
- Can access login page ✅

---

## 📚 Next Steps

### 1. Customize Your Store
- [ ] Change colors in `frontend/tailwind.config.js`
- [ ] Add your logo to `frontend/public/`
- [ ] Update footer links in `frontend/components/common/Footer.tsx`
- [ ] Modify homepage content in `frontend/app/page.tsx`

### 2. Add Products
- [ ] Login as admin
- [ ] Create categories (currently via database or API)
- [ ] Add products with real images
- [ ] Set proper pricing
- [ ] Update stock quantities

### 3. Configure Services
- [ ] Set up email OTP
- [ ] Set up SMS OTP (optional)
- [ ] Configure payment gateway (future)

### 4. Test Everything
- [ ] Place test orders as customer
- [ ] Process orders as admin
- [ ] Test all pages and features
- [ ] Check mobile responsiveness

### 5. Go Live
- [ ] Deploy to Google Cloud
- [ ] Set up custom domain
- [ ] Configure SSL (automatic with Cloud Run)
- [ ] Set up monitoring
- [ ] Start marketing!

---

## 🎓 Learn the Codebase

### Key Files to Understand

**Backend:**
- `backend/src/server.ts` - Express server setup
- `backend/src/routes/index.ts` - All API endpoints
- `backend/src/controllers/` - Business logic
- `backend/src/middleware/auth.ts` - Authentication
- `backend/src/migrations/schema.sql` - Database structure

**Frontend:**
- `frontend/app/page.tsx` - Homepage
- `frontend/app/layout.tsx` - Root layout with header/footer
- `frontend/components/common/Header.tsx` - Navigation
- `frontend/lib/api.ts` - API calls
- `frontend/lib/store.ts` - Global state

### Database Tables
Connect to database and explore:
```bash
docker exec -it lishkara_db psql -U postgres -d lishkara_db

\dt                     # List all tables
\d users               # Describe users table
\d products            # Describe products table
SELECT * FROM users;   # View users
\q                     # Exit
```

---

## 💡 Tips for Success

### Development Tips
1. Keep backend and frontend terminals open side-by-side
2. Watch logs for errors
3. Use Chrome DevTools for frontend debugging
4. Test API endpoints with Postman or curl
5. Commit frequently to git

### Production Tips
1. Always use environment variables for secrets
2. Enable database backups on Cloud SQL
3. Set up monitoring and alerts
4. Test payment flows thoroughly before going live
5. Have a staging environment

### Performance Tips
1. Add CDN for images
2. Enable gzip compression (already configured)
3. Add caching layer (Redis)
4. Optimize images before uploading
5. Use database indexes (already added)

---

## 🆘 Get Help

### Documentation
- 📖 [README.md](README.md) - Complete documentation
- ⚡ [QUICKSTART.md](QUICKSTART.md) - Quick reference
- 🚀 [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment details
- 📊 [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Architecture overview

### Common Commands
```bash
# Start all services
./start.sh

# Stop all services
./stop.sh

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart backend

# Remove everything and start fresh
docker-compose down -v
./start.sh

# Deploy to Google Cloud
./deploy-to-google.sh
```

### Debug Mode
```bash
# Backend with detailed logs
cd backend
DEBUG=* npm run dev

# Frontend with detailed logs
cd frontend
npm run dev
```

---

## ✅ Success Checklist

Before launching to customers:

- [ ] Application runs locally
- [ ] Can login as admin
- [ ] Can create products
- [ ] Can login as customer
- [ ] Can add to cart
- [ ] Can place order
- [ ] Admin can see orders
- [ ] Admin can update order status
- [ ] Email/SMS OTP working (or intentionally disabled)
- [ ] Real product data added
- [ ] Pricing is correct
- [ ] Stock quantities set
- [ ] Terms of service added
- [ ] Privacy policy added
- [ ] Payment gateway integrated (if needed now)
- [ ] Deployed to production
- [ ] Custom domain configured
- [ ] SSL working
- [ ] Monitoring set up
- [ ] Backup configured

All checked? **You're ready to sell! 🎉**

---

## 🎉 Congratulations!

You now have:
- ✅ A fully functional e-commerce platform
- ✅ Admin dashboard for management
- ✅ Customer shopping experience
- ✅ Secure authentication
- ✅ Order processing system
- ✅ Production-ready code
- ✅ Cloud deployment ready

**Start building your business with Lishkara!**

Need help? Check the documentation or create an issue.

**Happy selling! 🛒**
