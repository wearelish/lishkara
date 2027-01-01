# 🚀 Lishkara Deployment Guide

Complete guide to deploy Lishkara on Google Cloud Platform.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Google Cloud Setup](#google-cloud-setup)
4. [Database Deployment](#database-deployment)
5. [Backend Deployment](#backend-deployment)
6. [Frontend Deployment](#frontend-deployment)
7. [Domain & SSL](#domain--ssl)
8. [Monitoring & Logs](#monitoring--logs)

---

## Prerequisites

### Required Software
- Node.js 18+
- Docker Desktop
- Google Cloud SDK
- Git

### Google Cloud Account
1. Create account at https://cloud.google.com
2. Create a new project
3. Enable billing

### Install Google Cloud SDK
```bash
# macOS
brew install google-cloud-sdk

# Authenticate
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

---

## Local Development

### 1. Clone and Setup
```bash
git clone <your-repo-url>
cd lishkara
```

### 2. Start with Docker
```bash
# Start entire stack
docker-compose up --build

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# Database: localhost:5432
```

### 3. Test Admin Login
- Go to http://localhost:3000/login
- Use phone: `7988574773` or email: `wearelishofficial`
- Get OTP from console logs
- Login and access admin panel at `/admin`

---

## Google Cloud Setup

### 1. Enable Required APIs
```bash
gcloud services enable \
  compute.googleapis.com \
  sqladmin.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  containerregistry.googleapis.com
```

### 2. Set Environment Variables
```bash
export PROJECT_ID="your-project-id"
export REGION="us-central1"
export DB_PASSWORD="your-secure-password"
export JWT_SECRET="your-secure-jwt-secret"
```

---

## Database Deployment

### Option 1: Cloud SQL (Recommended)

#### Create Cloud SQL Instance
```bash
gcloud sql instances create lishkara-db \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=$REGION \
    --root-password=$DB_PASSWORD \
    --storage-type=SSD \
    --storage-size=10GB
```

#### Create Database
```bash
gcloud sql databases create lishkara_db --instance=lishkara-db
```

#### Get Connection Details
```bash
gcloud sql instances describe lishkara-db --format="value(connectionName)"
# Save this connection name
```

#### Run Migrations
```bash
# Connect to Cloud SQL
gcloud sql connect lishkara-db --user=postgres

# In psql terminal, run:
\i /path/to/backend/src/migrations/schema.sql
```

### Option 2: PostgreSQL on Compute Engine

```bash
# Create VM
gcloud compute instances create lishkara-db-vm \
    --machine-type=e2-small \
    --zone=${REGION}-a \
    --image-family=ubuntu-2204-lts \
    --image-project=ubuntu-os-cloud

# SSH and install PostgreSQL
gcloud compute ssh lishkara-db-vm --zone=${REGION}-a

# On the VM:
sudo apt update
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
```

---

## Backend Deployment

### Option 1: Cloud Run (Serverless, Recommended)

#### 1. Build and Push Image
```bash
cd backend

# Build image
gcloud builds submit --tag gcr.io/$PROJECT_ID/lishkara-backend
```

#### 2. Deploy to Cloud Run
```bash
# Get Cloud SQL connection name
SQL_CONNECTION=$(gcloud sql instances describe lishkara-db --format="value(connectionName)")

# Deploy
gcloud run deploy lishkara-backend \
    --image gcr.io/$PROJECT_ID/lishkara-backend \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --add-cloudsql-instances $SQL_CONNECTION \
    --set-env-vars "NODE_ENV=production" \
    --set-env-vars "DB_HOST=/cloudsql/$SQL_CONNECTION" \
    --set-env-vars "DB_NAME=lishkara_db" \
    --set-env-vars "DB_USER=postgres" \
    --set-env-vars "DB_PASSWORD=$DB_PASSWORD" \
    --set-env-vars "JWT_SECRET=$JWT_SECRET" \
    --set-env-vars "ADMIN_PHONE=7988574773" \
    --set-env-vars "ADMIN_EMAIL=wearelishofficial" \
    --memory 512Mi \
    --timeout 300

# Get backend URL
export BACKEND_URL=$(gcloud run services describe lishkara-backend --region $REGION --format 'value(status.url)')
echo "Backend URL: $BACKEND_URL"
```

### Option 2: Compute Engine (VM)

```bash
# Create VM
gcloud compute instances create lishkara-backend-vm \
    --machine-type=e2-medium \
    --zone=${REGION}-a \
    --image-family=ubuntu-2204-lts \
    --image-project=ubuntu-os-cloud \
    --tags=http-server,https-server

# SSH into VM
gcloud compute ssh lishkara-backend-vm --zone=${REGION}-a

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <your-repo>
cd lishkara/backend
npm install
npm run build

# Create .env file with production values

# Install PM2
sudo npm install -g pm2
pm2 start dist/server.js --name lishkara-backend
pm2 startup
pm2 save
```

---

## Frontend Deployment

### Option 1: Cloud Run

#### 1. Build and Push Image
```bash
cd frontend

# Build image
gcloud builds submit --tag gcr.io/$PROJECT_ID/lishkara-frontend
```

#### 2. Deploy to Cloud Run
```bash
gcloud run deploy lishkara-frontend \
    --image gcr.io/$PROJECT_ID/lishkara-frontend \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars "NEXT_PUBLIC_API_URL=${BACKEND_URL}/api" \
    --memory 512Mi

# Get frontend URL
export FRONTEND_URL=$(gcloud run services describe lishkara-frontend --region $REGION --format 'value(status.url)')
echo "Frontend URL: $FRONTEND_URL"
```

#### 3. Update Backend with Frontend URL
```bash
gcloud run services update lishkara-backend \
    --region $REGION \
    --set-env-vars "FRONTEND_URL=$FRONTEND_URL"
```

### Option 2: Firebase Hosting

```bash
cd frontend

# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Build
npm run build

# Deploy
firebase deploy --only hosting
```

### Option 3: Compute Engine

```bash
# SSH into VM or create new one
gcloud compute ssh lishkara-frontend-vm --zone=${REGION}-a

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <your-repo>
cd lishkara/frontend
npm install

# Create .env.local with production API URL
echo "NEXT_PUBLIC_API_URL=${BACKEND_URL}/api" > .env.local

# Build
npm run build

# Install PM2
sudo npm install -g pm2
pm2 start npm --name lishkara-frontend -- start
pm2 startup
pm2 save
```

---

## Domain & SSL

### Using Cloud Run (Automatic SSL)

```bash
# Map custom domain to frontend
gcloud beta run domain-mappings create \
    --service lishkara-frontend \
    --domain www.lishkara.com \
    --region $REGION

# Map custom domain to backend API
gcloud beta run domain-mappings create \
    --service lishkara-backend \
    --domain api.lishkara.com \
    --region $REGION
```

### Using Load Balancer

```bash
# Create static IP
gcloud compute addresses create lishkara-ip --global

# Get IP
gcloud compute addresses describe lishkara-ip --global --format="value(address)"

# Configure DNS A record pointing to this IP
# Then setup SSL certificate and load balancer through console
```

---

## Monitoring & Logs

### View Logs
```bash
# Backend logs
gcloud run logs read lishkara-backend --region $REGION --limit 100

# Frontend logs
gcloud run logs read lishkara-frontend --region $REGION --limit 100

# Database logs
gcloud sql operations list --instance lishkara-db
```

### Setup Monitoring

1. Go to Cloud Console → Monitoring
2. Create alerts for:
   - High error rates
   - High latency
   - Database connection issues
   - Memory/CPU usage

### Setup Uptime Checks

```bash
# Create uptime check
gcloud monitoring uptime-check-configs create http-lishkara \
    --display-name="Lishkara Frontend" \
    --resource-type=uptime-url \
    --monitored-resource=host=$FRONTEND_URL
```

---

## Cost Optimization

### Free Tier Resources
- Cloud Run: 2 million requests/month free
- Cloud SQL: 1 db-f1-micro instance free (up to 30GB)
- Cloud Storage: 5GB free
- Cloud Build: 120 build-minutes/day free

### Recommended Setup for Low Cost
1. **Database:** Cloud SQL db-f1-micro
2. **Backend:** Cloud Run (scales to zero)
3. **Frontend:** Cloud Run or Firebase Hosting
4. **Storage:** Cloud Storage for images

### Estimated Monthly Cost (Low Traffic)
- Database: $0-10
- Backend: $0-5 (with free tier)
- Frontend: $0-5 (with free tier)
- **Total: $0-20/month**

---

## Troubleshooting

### Backend Can't Connect to Database
```bash
# Check Cloud SQL instance is running
gcloud sql instances list

# Verify connection string
gcloud sql instances describe lishkara-db

# Check Cloud Run has Cloud SQL connection
gcloud run services describe lishkara-backend --region $REGION
```

### Frontend Can't Reach Backend
```bash
# Verify backend URL is set correctly
gcloud run services describe lishkara-frontend --region $REGION

# Check CORS settings in backend
# Verify FRONTEND_URL is set in backend environment
```

### OTP Not Sending
- Check Twilio/email credentials in backend environment variables
- View logs for specific error messages
- For development, OTP is logged to console

---

## Continuous Deployment

### Using Cloud Build

Create `cloudbuild.yaml` in root:

```yaml
steps:
  # Build backend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/lishkara-backend', './backend']
  
  # Build frontend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/lishkara-frontend', './frontend']
  
  # Push images
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/lishkara-backend']
  
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/lishkara-frontend']
  
  # Deploy backend
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    args: ['gcloud', 'run', 'deploy', 'lishkara-backend', '--image', 'gcr.io/$PROJECT_ID/lishkara-backend', '--region', 'us-central1']
  
  # Deploy frontend
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    args: ['gcloud', 'run', 'deploy', 'lishkara-frontend', '--image', 'gcr.io/$PROJECT_ID/lishkara-frontend', '--region', 'us-central1']
```

Connect to GitHub and auto-deploy on push:
```bash
gcloud builds triggers create github \
    --repo-name=lishkara \
    --repo-owner=YOUR_GITHUB_USERNAME \
    --branch-pattern="^main$" \
    --build-config=cloudbuild.yaml
```

---

## Backup & Recovery

### Database Backups
```bash
# Enable automated backups
gcloud sql instances patch lishkara-db \
    --backup-start-time=03:00

# Manual backup
gcloud sql backups create --instance=lishkara-db

# Restore from backup
gcloud sql backups restore BACKUP_ID --backup-instance=lishkara-db
```

---

## Security Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET
- [ ] Configure Twilio/email credentials
- [ ] Enable Cloud Armor (DDoS protection)
- [ ] Set up VPC for database
- [ ] Enable Cloud SQL SSL
- [ ] Configure IAM roles properly
- [ ] Set up Secret Manager for sensitive data
- [ ] Enable audit logging

---

## Next Steps

1. ✅ Deploy database
2. ✅ Deploy backend
3. ✅ Deploy frontend
4. ✅ Test admin login (7988574773 or wearelishofficial)
5. ✅ Add products through admin panel
6. ✅ Configure custom domain
7. ✅ Set up monitoring
8. ✅ Configure email/SMS
9. ✅ Launch! 🚀

---

**Need Help?**
- Google Cloud Docs: https://cloud.google.com/docs
- Cloud Run: https://cloud.google.com/run/docs
- Cloud SQL: https://cloud.google.com/sql/docs

Happy Deploying! 🎉
