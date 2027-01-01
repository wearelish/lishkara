#!/bin/bash

# Lishkara Google Cloud Deployment Script

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🚀 Lishkara Google Cloud Deployment"
echo "===================================="
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}❌ Google Cloud SDK is not installed${NC}"
    echo "Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT_ID" ]; then
    echo -e "${RED}❌ No Google Cloud project set${NC}"
    echo "Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo -e "${GREEN}✅ Project: $PROJECT_ID${NC}"
REGION="us-central1"

# Prompt for database password
echo ""
read -sp "Enter database password (will be hidden): " DB_PASSWORD
echo ""

# Prompt for JWT secret
read -sp "Enter JWT secret (will be hidden): " JWT_SECRET
echo ""
echo ""

echo "📋 Deployment Configuration:"
echo "  Project: $PROJECT_ID"
echo "  Region: $REGION"
echo "  Database: lishkara-db"
echo ""
read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

echo ""
echo "🔧 Step 1: Enabling required APIs..."
gcloud services enable \
  compute.googleapis.com \
  sqladmin.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  containerregistry.googleapis.com \
  --quiet

echo -e "${GREEN}✅ APIs enabled${NC}"

# Check if database instance exists
DB_EXISTS=$(gcloud sql instances list --filter="name=lishkara-db" --format="value(name)" 2>/dev/null)

if [ -z "$DB_EXISTS" ]; then
    echo ""
    echo "🗄️  Step 2: Creating Cloud SQL PostgreSQL instance..."
    echo "   This may take 5-10 minutes..."
    
    gcloud sql instances create lishkara-db \
        --database-version=POSTGRES_15 \
        --tier=db-f1-micro \
        --region=$REGION \
        --root-password="$DB_PASSWORD" \
        --storage-type=SSD \
        --storage-size=10GB \
        --backup-start-time=03:00 \
        --quiet
    
    echo -e "${GREEN}✅ Database instance created${NC}"
    
    echo ""
    echo "📊 Creating database..."
    gcloud sql databases create lishkara_db --instance=lishkara-db --quiet
    
    echo -e "${GREEN}✅ Database created${NC}"
    
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Run database migrations${NC}"
    echo "   1. Install Cloud SQL Proxy: https://cloud.google.com/sql/docs/postgres/sql-proxy"
    echo "   2. Connect to database:"
    echo "      gcloud sql connect lishkara-db --user=postgres"
    echo "   3. Copy and paste contents of: backend/src/migrations/schema.sql"
    echo ""
    read -p "Press Enter after running migrations..."
else
    echo ""
    echo -e "${GREEN}✅ Database instance already exists${NC}"
fi

# Get database connection name
DB_CONNECTION=$(gcloud sql instances describe lishkara-db --format="value(connectionName)")
echo "   Connection: $DB_CONNECTION"

echo ""
echo "🐳 Step 3: Building and deploying Backend..."

cd backend
gcloud builds submit --tag gcr.io/$PROJECT_ID/lishkara-backend --quiet
cd ..

echo ""
echo "☁️  Step 4: Deploying Backend to Cloud Run..."

gcloud run deploy lishkara-backend \
    --image gcr.io/$PROJECT_ID/lishkara-backend \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --add-cloudsql-instances $DB_CONNECTION \
    --set-env-vars "NODE_ENV=production,DB_HOST=/cloudsql/$DB_CONNECTION,DB_NAME=lishkara_db,DB_USER=postgres,DB_PASSWORD=$DB_PASSWORD,JWT_SECRET=$JWT_SECRET,ADMIN_PHONE=7988574773,ADMIN_EMAIL=wearelishofficial" \
    --memory 512Mi \
    --timeout 300 \
    --quiet

BACKEND_URL=$(gcloud run services describe lishkara-backend --region $REGION --format 'value(status.url)')
echo -e "${GREEN}✅ Backend deployed: $BACKEND_URL${NC}"

echo ""
echo "🐳 Step 5: Building and deploying Frontend..."

cd frontend
gcloud builds submit --tag gcr.io/$PROJECT_ID/lishkara-frontend --quiet
cd ..

echo ""
echo "☁️  Step 6: Deploying Frontend to Cloud Run..."

gcloud run deploy lishkara-frontend \
    --image gcr.io/$PROJECT_ID/lishkara-frontend \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars "NEXT_PUBLIC_API_URL=${BACKEND_URL}/api" \
    --memory 512Mi \
    --quiet

FRONTEND_URL=$(gcloud run services describe lishkara-frontend --region $REGION --format 'value(status.url)')

# Update backend with frontend URL
echo ""
echo "🔄 Updating Backend with Frontend URL..."
gcloud run services update lishkara-backend \
    --region $REGION \
    --set-env-vars "FRONTEND_URL=$FRONTEND_URL" \
    --quiet

echo ""
echo -e "${GREEN}✅✅✅ DEPLOYMENT SUCCESSFUL! ✅✅✅${NC}"
echo ""
echo "🌐 Your Lishkara store is live at:"
echo -e "   ${YELLOW}$FRONTEND_URL${NC}"
echo ""
echo "🔐 Admin Login:"
echo "   Phone: 7988574773"
echo "   Email: wearelishofficial"
echo ""
echo "📊 Backend API:"
echo "   $BACKEND_URL"
echo ""
echo "💾 Database:"
echo "   Instance: lishkara-db"
echo "   Connection: $DB_CONNECTION"
echo ""
echo "📝 Next Steps:"
echo "   1. Visit $FRONTEND_URL/login"
echo "   2. Login with admin credentials (OTP in Cloud Run logs)"
echo "   3. Access admin panel at $FRONTEND_URL/admin"
echo "   4. Start adding products!"
echo ""
echo "📊 View logs:"
echo "   Backend: gcloud run logs read lishkara-backend --region $REGION"
echo "   Frontend: gcloud run logs read lishkara-frontend --region $REGION"
echo ""
echo "💰 Estimated cost: \$0-20/month (with free tier)"
echo ""
echo -e "${GREEN}Happy selling! 🎉${NC}"
