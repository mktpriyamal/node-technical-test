#!/bin/bash

# CRM Customer Management - Development Environment Script

set -e

echo "🚀 Starting CRM Customer Management development environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Create development environment files if they don't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating development environment file..."
    cat > backend/.env << EOF
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/crm_dev
CORS_ORIGIN=http://localhost:5173
EOF
    echo "✅ Backend environment file created."
fi

if [ ! -f frontend/.env ]; then
    echo "📝 Creating frontend environment file..."
    cat > frontend/.env << EOF
VITE_API_URL=http://localhost:3000
EOF
    echo "✅ Frontend environment file created."
fi

# Start development services
echo "🏗️  Building development Docker images..."
docker-compose -f docker-compose.dev.yml build

echo "🗄️  Starting PostgreSQL database..."
docker-compose -f docker-compose.dev.yml up -d postgres-dev

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
timeout 60 bash -c 'until docker-compose -f docker-compose.dev.yml exec postgres-dev pg_isready -U postgres -d crm_dev; do sleep 2; done'

echo "🔄 Running database migrations..."
docker-compose -f docker-compose.dev.yml run --rm backend-dev npx prisma migrate dev

echo "🚀 Starting development servers..."
docker-compose -f docker-compose.dev.yml up -d backend-dev frontend-dev

echo "✅ Development environment ready!"
echo ""
echo "🌐 Development servers:"
echo "   Frontend: http://localhost:5173"
echo "   Backend API: http://localhost:3000/api"
echo "   Database: localhost:5433"
echo ""
echo "📊 To view logs:"
echo "   docker-compose -f docker-compose.dev.yml logs -f"
echo ""
echo "🛑 To stop development environment:"
echo "   docker-compose -f docker-compose.dev.yml down"