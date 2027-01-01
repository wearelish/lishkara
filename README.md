# 🛒 Lishkara - Full Stack E-commerce Platform

A complete Amazon-style e-commerce platform with mobile covers, electronics, and more. Built with Next.js, Node.js, Express, PostgreSQL, and TypeScript.

## 🌟 Features

### Customer Features
- 🔐 **OTP Authentication** - Secure login via email or phone OTP
- 📱 **Product Browsing** - Filter by category, price, search
- 🛒 **Shopping Cart** - Add, update, remove items
- 📦 **Order Management** - Track orders and order history
- ⭐ **Product Reviews** - Rate and review purchased products
- 💳 **Multiple Payment Options** - COD and online payments

### Admin Features
- 👨‍💼 **Admin Dashboard** - Exclusive access for admins
- ➕ **Product Management** - Create, edit, delete products
- 📊 **Order Management** - View and update order statuses
- 🏷️ **Category Management** - Organize products into categories
- 📈 **Inventory Control** - Track and manage stock levels

### Admin Credentials
- **Phone:** `7988574773`
- **Email:** `wearelishofficial`

All other email/phone logins are automatically registered as customers.

## 🏗️ Architecture

```
lishkara/
├── backend/          # Node.js/Express/TypeScript API
├── frontend/         # Next.js/React/TypeScript UI
├── database/         # PostgreSQL setup
└── docker-compose.yml # Full stack deployment
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 15+ OR Docker
- npm or yarn

### Option 1: Run with Docker (Easiest)

```bash
# Start entire stack (database + backend + frontend)
docker-compose up --build

# Access the application
Frontend: http://localhost:3000
Backend API: http://localhost:5000
```

### Option 2: Manual Setup

#### 1. Database Setup

**Using Docker:**
```bash
cd database
docker-compose up -d
```

**OR Manual PostgreSQL:**
```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb lishkara_db
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration:
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lishkara_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key

# Run database migrations
npm run migrate

# Start development server
npm run dev

# OR build for production
npm run build
npm start
```

Backend runs on `http://localhost:5000`

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env.local

# Update .env.local:
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start development server
npm run dev

# OR build for production
npm run build
npm start
```

Frontend runs on `http://localhost:3000`

## 📧 Email & SMS Configuration (Optional)

To enable OTP via email and SMS, configure these in `backend/.env`:

### Email (Gmail SMTP)
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### SMS (Twilio)
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

**Note:** If not configured, OTP will be logged to console for development.

## 🌐 Google Cloud Deployment

### Using Google Cloud Run

#### 1. Install Google Cloud SDK
```bash
brew install google-cloud-sdk
gcloud init
```

#### 2. Create Google Cloud SQL PostgreSQL Instance
```bash
gcloud sql instances create lishkara-db \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=us-central1

# Create database
gcloud sql databases create lishkara_db --instance=lishkara-db

# Set password
gcloud sql users set-password postgres \
    --instance=lishkara-db \
    --password=YOUR_SECURE_PASSWORD
```

#### 3. Deploy Backend to Cloud Run
```bash
cd backend

# Build and push image
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/lishkara-backend

# Deploy to Cloud Run
gcloud run deploy lishkara-backend \
    --image gcr.io/YOUR_PROJECT_ID/lishkara-backend \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars "DB_HOST=YOUR_DB_IP,DB_NAME=lishkara_db,DB_USER=postgres,DB_PASSWORD=YOUR_PASSWORD,JWT_SECRET=YOUR_SECRET"

# Get backend URL
BACKEND_URL=$(gcloud run services describe lishkara-backend --region us-central1 --format 'value(status.url)')
```

#### 4. Run Database Migration
```bash
# Connect to Cloud SQL and run migrations
gcloud sql connect lishkara-db --user=postgres

# In psql, copy and paste the contents of backend/src/migrations/schema.sql
```

#### 5. Deploy Frontend to Cloud Run
```bash
cd frontend

# Build and push image
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/lishkara-frontend

# Deploy to Cloud Run
gcloud run deploy lishkara-frontend \
    --image gcr.io/YOUR_PROJECT_ID/lishkara-frontend \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars "NEXT_PUBLIC_API_URL=${BACKEND_URL}/api"
```

### Using Google Compute Engine (VM)

```bash
# Create VM instance
gcloud compute instances create lishkara-vm \
    --machine-type=e2-medium \
    --zone=us-central1-a \
    --image-family=ubuntu-2204-lts \
    --image-project=ubuntu-os-cloud

# SSH into VM
gcloud compute ssh lishkara-vm --zone=us-central1-a

# Install Docker on VM
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Clone your repository and run
git clone <your-repo>
cd lishkara
docker-compose up -d
```

### Using Google Kubernetes Engine (GKE)

```bash
# Create GKE cluster
gcloud container clusters create lishkara-cluster \
    --num-nodes=3 \
    --zone=us-central1-a

# Get credentials
gcloud container clusters get-credentials lishkara-cluster --zone=us-central1-a

# Deploy using kubectl
kubectl apply -f k8s/
```

## 🔧 API Documentation

### Authentication Endpoints
- `POST /api/auth/request-otp` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP and login
- `GET /api/auth/profile` - Get user profile (authenticated)

### Product Endpoints
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Cart Endpoints
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart

### Order Endpoints
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (admin)

### Category Endpoints
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin only)

## 🎨 Tech Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Icons:** React Icons
- **Notifications:** React Hot Toast

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **Authentication:** JWT + OTP
- **Email:** Nodemailer
- **SMS:** Twilio
- **Security:** Helmet, CORS, Rate Limiting

### Database
- **PostgreSQL 15** with comprehensive schema
- Tables: users, products, categories, orders, cart, reviews, addresses, otps

### DevOps
- **Containerization:** Docker & Docker Compose
- **Cloud:** Google Cloud Platform ready
- **CI/CD:** GitHub Actions compatible

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lishkara_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
OTP_EXPIRY_MINUTES=10
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=your_number
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
FRONTEND_URL=http://localhost:3000
ADMIN_PHONE=7988574773
ADMIN_EMAIL=wearelishofficial
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🛡️ Security Features

- JWT token-based authentication
- OTP verification for login
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Helmet.js security headers
- CORS protection
- SQL injection prevention (parameterized queries)
- XSS protection

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Database Schema

### Key Tables
- **users** - User accounts with role (customer/admin)
- **products** - Product catalog with pricing and stock
- **categories** - Product categories
- **cart_items** - Shopping cart
- **orders** - Order records
- **order_items** - Order line items
- **reviews** - Product reviews and ratings
- **addresses** - Shipping addresses
- **otps** - OTP verification codes

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👨‍💻 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@lishkara.com

## 🎯 Roadmap

- [ ] Payment gateway integration (Stripe/Razorpay)
- [ ] Real-time order tracking
- [ ] Wishlist functionality
- [ ] Advanced search with Elasticsearch
- [ ] Product recommendations
- [ ] Email notifications
- [ ] Admin analytics dashboard
- [ ] Mobile apps (React Native)

---

**Made with ❤️ for Lishkara**

🌐 Ready to host on Google Cloud Platform
