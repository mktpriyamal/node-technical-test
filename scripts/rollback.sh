#!/bin/bash

# Rollback Script for CRM Customer Management
# This script rolls back to a previous version

set -e

# Configuration
ENVIRONMENT=${1:-production}
TARGET_VERSION=${2}
BACKUP_FILE=${3}

echo "🔄 Starting rollback process..."
echo "Environment: $ENVIRONMENT"
echo "Target Version: $TARGET_VERSION"
echo "Backup File: $BACKUP_FILE"

# Validate inputs
if [ -z "$TARGET_VERSION" ]; then
    echo "❌ Error: Target version is required"
    echo "Usage: $0 <environment> <target_version> [backup_file]"
    exit 1
fi

# Get current version for logging
CURRENT_VERSION=$(docker-compose ps app --format "table {{.Image}}" | tail -n +2 | head -1 | cut -d':' -f2)
echo "Current Version: $CURRENT_VERSION"

# Create emergency backup before rollback
echo "📦 Creating emergency backup before rollback..."
EMERGENCY_BACKUP="emergency-backup-$(date +%Y%m%d_%H%M%S).sql"
docker-compose exec -T postgres pg_dump -U crm_user crm_db > "$EMERGENCY_BACKUP"

if [ $? -eq 0 ]; then
    echo "✅ Emergency backup created: $EMERGENCY_BACKUP"
else
    echo "❌ Emergency backup failed! Continuing with rollback..."
fi

# Stop current application
echo "🛑 Stopping current application..."
docker-compose stop app

# Rollback database if backup file is provided
if [ -n "$BACKUP_FILE" ] && [ -f "$BACKUP_FILE" ]; then
    echo "🔄 Rolling back database..."
    
    # Create a temporary database for validation
    docker-compose exec postgres createdb -U crm_user crm_db_temp || true
    
    # Test restore on temporary database
    docker-compose exec -T postgres psql -U crm_user crm_db_temp < "$BACKUP_FILE"
    
    if [ $? -eq 0 ]; then
        echo "✅ Backup validation successful"
        
        # Drop current database and restore from backup
        docker-compose exec postgres dropdb -U crm_user crm_db --if-exists
        docker-compose exec postgres createdb -U crm_user crm_db
        docker-compose exec -T postgres psql -U crm_user crm_db < "$BACKUP_FILE"
        
        # Cleanup temporary database
        docker-compose exec postgres dropdb -U crm_user crm_db_temp --if-exists
        
        echo "✅ Database rollback completed"
    else
        echo "❌ Backup validation failed! Aborting database rollback."
        docker-compose exec postgres dropdb -U crm_user crm_db_temp --if-exists
        exit 1
    fi
else
    echo "⚠️ No backup file provided, skipping database rollback"
fi

# Update docker-compose.yml with target version
echo "📝 Updating configuration to target version..."
if [[ "$TARGET_VERSION" == ghcr.io/* ]]; then
    IMAGE_NAME="$TARGET_VERSION"
else
    IMAGE_NAME="ghcr.io/$GITHUB_REPOSITORY:$TARGET_VERSION"
fi

sed -i.bak "s|image: .*|image: $IMAGE_NAME|g" docker-compose.yml

# Pull target image
echo "📥 Pulling target image..."
docker pull "$IMAGE_NAME"

# Start application with target version
echo "🚀 Starting application with target version..."
docker-compose up -d app

# Wait for application to be ready
echo "⏳ Waiting for application to be ready..."
timeout 300 bash -c '
    while true; do
        if curl -f http://localhost:3000/health > /dev/null 2>&1; then
            echo "✅ Application is ready"
            break
        fi
        echo "⏳ Waiting for application..."
        sleep 5
    done
'

if [ $? -ne 0 ]; then
    echo "❌ Rollback failed! Application is not responding."
    echo "🔄 Attempting to restore previous version..."
    
    # Restore previous version
    sed -i.bak "s|image: .*|image: ghcr.io/$GITHUB_REPOSITORY:$CURRENT_VERSION|g" docker-compose.yml
    docker-compose up -d app
    
    exit 1
fi

# Run health checks
echo "🏥 Running health checks..."

# Check application health
if ! curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "❌ Application health check failed!"
    exit 1
fi

# Check database connectivity
if ! docker-compose exec app sh -c "cd backend && npx prisma db execute --stdin <<< 'SELECT 1;'" > /dev/null 2>&1; then
    echo "❌ Database connectivity check failed!"
    exit 1
fi

# Test basic functionality
echo "🧪 Testing basic functionality..."
if ! curl -f http://localhost:3000/api/customers > /dev/null 2>&1; then
    echo "❌ API functionality test failed!"
    exit 1
fi

# Cleanup
echo "🧹 Cleaning up..."
docker image prune -f

# Upload emergency backup to cloud storage
if [ -f "$EMERGENCY_BACKUP" ] && command -v aws &> /dev/null; then
    aws s3 cp "$EMERGENCY_BACKUP" "s3://crm-backups/emergency/" || echo "⚠️ Failed to upload emergency backup to S3"
    rm "$EMERGENCY_BACKUP"
fi

echo "✅ Rollback completed successfully!"
echo "📊 Rollback summary:"
echo "- Previous Version: $CURRENT_VERSION"
echo "- Current Version: $TARGET_VERSION"
echo "- Environment: $ENVIRONMENT"
echo "- Rollback time: $(date)"

# Send rollback notification
if [ -n "$SLACK_WEBHOOK_URL" ]; then
    curl -X POST -H 'Content-type: application/json' \
        --data "{\"text\":\"🔄 CRM Customer Management rollback completed!\nFrom: $CURRENT_VERSION\nTo: $TARGET_VERSION\nEnvironment: $ENVIRONMENT\"}" \
        "$SLACK_WEBHOOK_URL" || echo "⚠️ Failed to send Slack notification"
fi

echo "🌐 Application is available at: http://localhost:3000"