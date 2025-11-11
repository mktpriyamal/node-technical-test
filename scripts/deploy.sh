#!/bin/bash

# CRM Customer Management - Production Deployment Script

set -e

echo "🚀 Starting CRM Customer Management deployment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose is not installed. Please install docker-compose and try again."
    exit 1
fi

# Create production environment file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating production environment file..."
    cp backend/.env.production backend/.env
    echo "✅ Environment file created. Please review backend/.env and update as needed."
fi

# Build and start services
echo "🏗️  Building Docker images..."
docker-compose build --no-cache

echo "🗄️  Starting PostgreSQL database..."
docker-compose up -d postgres

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
timeout 60 bash -c 'until docker-compose exec postgres pg_isready -U crm_user -d crm_db; do sleep 2; done'

echo "🔄 Running database migrations..."
docker-compose run --rm app sh -c "cd backend && npx prisma migrate deploy"

echo "🌱 Seeding database (optional)..."
# Uncomment the next line if you have seed data
# docker-compose run --rm app sh -c "cd backend && npx prisma db seed"

echo "🚀 Starting application..."
docker-compose up -d app

echo "✅ Deployment complete!"
echo ""
echo "🌐 Application is available at:"
echo "   Frontend: http://localhost:3000"
echo "   API: http://localhost:3000/api"
echo "   Health Check: http://localhost:3000/health"
echo ""
echo "📊 To view logs:"
echo "   docker-compose logs -f app"
echo ""
echo "🛑 To stop the application:"
echo "   docker-compose down"