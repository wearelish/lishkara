# ⚡ Lishkara Quick Start Guide

Get Lishkara running in 5 minutes!

## 🎯 Choose Your Path

### Path 1: Docker (Fastest - Recommended)
**Prerequisites:** Docker Desktop only

```bash
# 1. Start everything with one command
./start.sh

# 2. Access the application
open http://localhost:3000

# 3. Login as admin
Phone: 7988574773
Email: wearelishofficial
# OTP will be in backend logs: docker logs lishkara_backend

# 4. Stop when done
./stop.sh
```

That's it! 🎉

---

### Path 2: Manual Setup (More control)

#### Step 1: Database
```bash
cd database
docker-compose up -d
# OR install PostgreSQL manually
```

#### Step 2: Backend
```bash
cd backend
npm install
npm run migrate    # Run database migrations
npm run dev        # Start backend on :5000
```

#### Step 3: Frontend
```bash
cd frontend
npm install
npm run dev        # Start frontend on :3000
```

#### Step 4: Access
```bash
open http://localhost:3000
```

---

### Path 3: Deploy to Google Cloud

#### Prerequisites
```bash
# Install Google Cloud SDK
brew install google-cloud-sdk

# Login and set project
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

#### Deploy
```bash
# Run automated deployment script
./deploy-to-google.sh

# Follow the prompts
# Your site will be live in 10-15 minutes!
```

---

## 🎮 Using the Application

### As Admin (7988574773 or wearelishofficial)

1. **Login**
   - Go to http://localhost:3000/login
   - Enter: `7988574773` or `wearelishofficial`
   - Get OTP from console: `docker logs lishkara_backend`
   - Enter OTP and login

2. **Access Admin Panel**
   - Click "Admin" in header
   - Or go to http://localhost:3000/admin

3. **Add Products**
   - Click "Add Product" button
   - Fill in product details:
     - Name: iPhone 15 Pro Cover
     - Price: 499
     - Compare Price: 999 (optional)
     - Category: Mobile Covers
     - Stock: 100
     - Image URLs: (paste image URLs separated by commas)
   - Click "Create Product"

4. **Manage Orders**
   - Switch to "Orders" tab
   - Update order status
   - View customer details

### As Customer (Any other email/phone)

1. **Register/Login**
   - Go to http://localhost:3000/login
   - Enter any email or phone
   - Verify OTP
   - You're logged in as customer!

2. **Browse Products**
   - Browse homepage
   - Filter by category
   - Search products
   - Click product for details

3. **Add to Cart**
   - Click "Add to Cart" on any product
   - View cart icon in header (shows count)
   - Go to cart

4. **Checkout**
   - Review cart items
   - Click "Proceed to Checkout"
   - Add shipping address
   - Place order

5. **Track Orders**
   - Click "Orders" in header
   - View all your orders
   - Track status

---

## 🔧 Configuration

### Email OTP (Optional)
Edit `backend/.env`:
```env
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### SMS OTP (Optional)
Sign up at https://twilio.com
Edit `backend/.env`:
```env
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=your_number
```

**Note:** If not configured, OTP is logged to console.

---

## 📊 Database

### View Data
```bash
# Connect to PostgreSQL
docker exec -it lishkara_db psql -U postgres -d lishkara_db

# Useful queries
\dt                                    # List tables
SELECT * FROM users;                   # View users
SELECT * FROM products;                # View products
SELECT * FROM orders;                  # View orders
\q                                     # Exit
```

### Reset Database
```bash
docker-compose down -v    # Removes database volume
docker-compose up -d      # Recreate fresh database
cd backend && npm run migrate
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check logs
docker logs lishkara_backend

# Common fix: Database not ready
docker-compose down
docker-compose up -d
```

### Frontend won't connect to backend
```bash
# Check backend is running
curl http://localhost:5000/api/health

# Check .env.local file exists
cat frontend/.env.local
# Should contain: NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Can't login
```bash
# Get OTP from backend logs
docker logs lishkara_backend --tail 50

# Look for lines like:
# 📱 SMS OTP for 7988574773: 123456
```

### Port already in use
```bash
# Find what's using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)

# Or change port in docker-compose.yml
```

---

## 🚀 Going to Production

### Quick Deploy to Google Cloud
```bash
./deploy-to-google.sh
```

### Manual Google Cloud Deploy
See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

### Other Cloud Providers
- **AWS:** Use ECS + RDS
- **Azure:** Use App Service + Azure Database
- **Heroku:** Use Heroku Postgres + Web dynos
- **DigitalOcean:** Use App Platform + Managed Database

---

## 📚 Learn More

- **Full Documentation:** [README.md](README.md)
- **Deployment Guide:** [DEPLOYMENT.md](DEPLOYMENT.md)
- **API Documentation:** See API section in README.md
- **Database Schema:** See [backend/src/migrations/schema.sql](backend/src/migrations/schema.sql)

---

## 🆘 Need Help?

### Common Questions

**Q: Where is the OTP code?**
A: Check backend logs: `docker logs lishkara_backend`

**Q: How to add admin users?**
A: Only `7988574773` and `wearelishofficial` are admins. Others are customers.

**Q: Can I change admin credentials?**
A: Edit `backend/.env` → `ADMIN_PHONE` and `ADMIN_EMAIL`

**Q: How to add more products?**
A: Login as admin → Admin Panel → Add Product

**Q: How to upload product images?**
A: Currently use image URLs. Upload feature coming soon!

**Q: Is this production-ready?**
A: Yes! Just configure email/SMS and deploy to Google Cloud.

---

## 🎉 Success Checklist

- [ ] Application running on localhost:3000
- [ ] Can login as admin (7988574773)
- [ ] Can access admin panel
- [ ] Can create a product
- [ ] Can login as customer (different email/phone)
- [ ] Can add product to cart
- [ ] Can place an order
- [ ] Admin can see the order

All checked? You're ready to launch! 🚀

---

**Happy Selling with Lishkara! 🛒**
