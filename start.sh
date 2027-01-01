#!/bin/bash

echo "🚀 Starting Lishkara E-commerce Platform..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop first."
    echo "   Download from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is ready"
echo ""

# Start with Docker Compose
echo "📦 Starting all services with Docker Compose..."
echo ""

docker-compose up --build -d

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
if docker ps | grep -q "lishkara"; then
    echo ""
    echo "${GREEN}✅ Lishkara is running!${NC}"
    echo ""
    echo "🌐 Access the application:"
    echo "   Frontend: ${YELLOW}http://localhost:3000${NC}"
    echo "   Backend API: ${YELLOW}http://localhost:5000${NC}"
    echo "   Database: ${YELLOW}localhost:5432${NC}"
    echo ""
    echo "👨‍💼 Admin Login Credentials:"
    echo "   Phone: ${YELLOW}7988574773${NC}"
    echo "   Email: ${YELLOW}wearelishofficial${NC}"
    echo ""
    echo "📝 Notes:"
    echo "   - OTP will be shown in backend logs (use: docker logs lishkara_backend)"
    echo "   - All other emails/phones will be registered as customers"
    echo "   - Admin panel: http://localhost:3000/admin"
    echo ""
    echo "🛑 To stop all services: ./stop.sh or 'docker-compose down'"
    echo ""
else
    echo "❌ Failed to start services. Check Docker logs with: docker-compose logs"
fi
