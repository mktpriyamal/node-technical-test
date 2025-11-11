#!/bin/bash

# Production Deployment Script for CRM Customer Management
# This script is designed to be called by GitHub Actions CD pipeline

set -e

# Configuration
IMAGE_TAG=${1:-latest}
ENVIRONMENT=${2:-production}
BACKUP_ENABLED=${3:-true}
HEALTH_CHECK_TIMEOUT=${4:-300}

echo "🚀 Starting production deployment..."
echo "Image Tag: $IMAGE_TAG"
echo "Environment: $ENVIRONMENT"
echo "Backup Enabled: $BACKUP_ENABLED"

# Validate required environment variables
required_vars=("DATABASE_URL" "CORS_ORIGIN")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Error: $var environment variable is not set"
        exit 1
    fi
done

# Create backup if enabled
if [ "$BACKUP_ENABLED" = "true" ]; then
    echo "📦 Creating database backup..."
    BACKUP_FILE="backup-$(date +%Y%m%d_%H%M%S).sql"
    
    # Create backup using docker-compose
    docker-compose exec -T postgres pg_dump -U crm_user crm_db > "$BACKUP_FILE"
    
    if [ $? -eq 0 ]; then
        echo "✅ Backup created: $BACKUP_FILE"
        
        # Upload backup to cloud storage (example with AWS S3)
        if command -v aws &> /dev/null; then
            aws s3 cp "$BACKUP_FILE" "s3://crm-backups/production/" || echo "⚠️ Failed to upload backup to S3"
        fi
    else
        echo "❌ Backup failed! Aborting deployment."
        exit 1
    fi
fi

# Pull new image
echo "📥 Pulling new Docker image..."
docker pull "ghcr.io/$GITHUB_REPOSITORY:$IMAGE_TAG"

# Update docker-compose.yml with new image tag
echo "📝 Updating docker-compose configuration..."
sed -i.bak "s|image: .*|image: ghcr.io/$GITHUB_REPOSITORY:$IMAGE_TAG|g" docker-compose.yml

# Deploy with zero-downtime strategy
echo "🔄 Deploying new version..."

# Start new container alongside old one
docker-compose up -d --no-deps --scale app=2 app

# Wait for new container to be healthy
echo "⏳ Waiting for new container to be healthy..."
timeout $HEALTH_CHECK_TIMEOUT bash -c '
    while true; do
        if curl -f http://localhost:3000/health > /dev/null 2>&1; then
            echo "✅ Health check passed"
            break
        fi
        echo "⏳ Waiting for health check..."
        sleep 5
    done
'

if [ $? -ne 0 ]; then
    echo "❌ Health check failed! Rolling back..."
    docker-compose up -d --scale app=1 app
    exit 1
fi

# Run database migrations
echo "🔄 Running database migrations..."
docker-compose exec app sh -c "cd backend && npx prisma migrate deploy"

if [ $? -ne 0 ]; then
    echo "❌ Migration failed! Rolling back..."
    docker-compose up -d --scale app=1 app
    exit 1
fi

# Scale down to single instance
echo "📉 Scaling down to single instance..."
docker-compose up -d --scale app=1 app

# Final health check
echo "🏥 Running final health checks..."
sleep 10

# Check application health
if ! curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "❌ Final health check failed!"
    exit 1
fi

# Check database connectivity
if ! docker-compose exec app sh -c "cd backend && npx prisma db execute --stdin <<< 'SELECT 1;'" > /dev/null 2>&1; then
    echo "❌ Database connectivity check failed!"
    exit 1
fi

# Cleanup old images
echo "🧹 Cleaning up old Docker images..."
docker image prune -f

# Remove backup file from local storage (it's already uploaded to cloud)
if [ "$BACKUP_ENABLED" = "true" ] && [ -f "$BACKUP_FILE" ]; then
    rm "$BACKUP_FILE"
fi

echo "✅ Production deployment completed successfully!"
echo "🌐 Application is available at: $CORS_ORIGIN"

# Send deployment notification (if webhook URL is provided)
if [ -n "$SLACK_WEBHOOK_URL" ]; then
    curl -X POST -H 'Content-type: application/json' \
        --data "{\"text\":\"🎉 CRM Customer Management deployed to production!\nImage: $IMAGE_TAG\nEnvironment: $ENVIRONMENT\"}" \
        "$SLACK_WEBHOOK_URL" || echo "⚠️ Failed to send Slack notification"
fi

echo "📊 Deployment metrics:"
echo "- Image: ghcr.io/$GITHUB_REPOSITORY:$IMAGE_TAG"
echo "- Deployment time: $(date)"
echo "- Environment: $ENVIRONMENT"
echo "- Backup created: $BACKUP_ENABLED"