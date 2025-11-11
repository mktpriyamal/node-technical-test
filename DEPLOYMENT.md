# CRM Customer Management - Deployment Guide

This guide covers deploying the CRM Customer Management application using Docker containers.

## Architecture Overview

The application consists of three main components:
- **Frontend**: React SPA built with Vite
- **Backend**: Node.js/Express API with TypeScript
- **Database**: PostgreSQL 15

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB+ available RAM
- 5GB+ available disk space

## Quick Start

### Production Deployment

1. **Clone and navigate to the project:**
   ```bash
   git clone <repository-url>
   cd crm-customer-management
   ```

2. **Run the deployment script:**
   ```bash
   ./scripts/deploy.sh
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api
   - Health Check: http://localhost:3000/health

### Development Environment

1. **Start development environment:**
   ```bash
   ./scripts/dev.sh
   ```

2. **Access development servers:**
   - Frontend: http://localhost:5173 (with hot reload)
   - Backend: http://localhost:3000 (with auto-restart)
   - Database: localhost:5433

## Manual Deployment

### Production (Single Container)

```bash
# Build the application
docker-compose build

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec app sh -c "cd backend && npx prisma migrate deploy"

# View logs
docker-compose logs -f
```

### Development (Separate Containers)

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# Run migrations
docker-compose -f docker-compose.dev.yml exec backend-dev npx prisma migrate dev

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

## Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://crm_user:crm_password@postgres:5432/crm_db
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
```

### Database Configuration

The PostgreSQL database is configured with:
- **Database**: crm_db
- **User**: crm_user
- **Password**: crm_password (change in production!)
- **Port**: 5432 (internal), 5432 (external)

### Nginx Configuration (Optional)

For production deployments with SSL and load balancing:

```bash
# Start with Nginx reverse proxy
docker-compose --profile production up -d
```

## Database Management

### Migrations

```bash
# Run pending migrations
docker-compose exec app sh -c "cd backend && npx prisma migrate deploy"

# Create new migration (development)
docker-compose -f docker-compose.dev.yml exec backend-dev npx prisma migrate dev --name migration_name

# Reset database (development only)
docker-compose -f docker-compose.dev.yml exec backend-dev npx prisma migrate reset
```

### Backup and Restore

```bash
# Backup database
docker-compose exec postgres pg_dump -U crm_user crm_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U crm_user crm_db < backup.sql
```

### Database Access

```bash
# Connect to database
docker-compose exec postgres psql -U crm_user -d crm_db

# View database with Prisma Studio (development)
docker-compose -f docker-compose.dev.yml exec backend-dev npx prisma studio
```

## Monitoring and Logs

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f postgres

# Development environment
docker-compose -f docker-compose.dev.yml logs -f backend-dev
```

### Health Checks

The application includes built-in health checks:

```bash
# Application health
curl http://localhost:3000/health

# Database health
docker-compose exec postgres pg_isready -U crm_user -d crm_db
```

### Resource Usage

```bash
# View container stats
docker stats

# View disk usage
docker system df
```

## Scaling and Performance

### Horizontal Scaling

```yaml
# In docker-compose.yml
services:
  app:
    deploy:
      replicas: 3
    # ... rest of configuration
```

### Database Connection Pooling

Prisma automatically handles connection pooling. For high-load scenarios, consider:
- Increasing `connection_limit` in DATABASE_URL
- Using PgBouncer as a connection pooler
- Implementing read replicas

### Caching

Consider adding Redis for session storage and caching:

```yaml
services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

## Security Considerations

### Production Security Checklist

- [ ] Change default database passwords
- [ ] Use environment-specific secrets
- [ ] Enable SSL/TLS (configure nginx.conf)
- [ ] Set up firewall rules
- [ ] Enable Docker security scanning
- [ ] Use non-root users in containers
- [ ] Regularly update base images

### SSL Configuration

1. **Obtain SSL certificates:**
   ```bash
   # Using Let's Encrypt
   certbot certonly --standalone -d your-domain.com
   ```

2. **Update nginx.conf:**
   ```nginx
   server {
       listen 443 ssl http2;
       ssl_certificate /etc/nginx/ssl/cert.pem;
       ssl_certificate_key /etc/nginx/ssl/key.pem;
       # ... rest of configuration
   }
   ```

3. **Mount certificates:**
   ```yaml
   volumes:
     - /etc/letsencrypt/live/your-domain.com:/etc/nginx/ssl:ro
   ```

## Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Check database status
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Verify connection string
docker-compose exec app env | grep DATABASE_URL
```

#### Frontend Not Loading
```bash
# Check if static files are built
docker-compose exec app ls -la /app/frontend/dist

# Verify backend is serving static files
curl -I http://localhost:3000/
```

#### Port Already in Use
```bash
# Find process using port
lsof -ti:3000

# Kill process
kill -9 $(lsof -ti:3000)

# Or use different ports in docker-compose.yml
```

### Performance Issues

#### High Memory Usage
```bash
# Check container memory usage
docker stats --no-stream

# Limit container memory
# Add to docker-compose.yml:
deploy:
  resources:
    limits:
      memory: 512M
```

#### Slow Database Queries
```bash
# Enable query logging
docker-compose exec postgres psql -U crm_user -d crm_db -c "ALTER SYSTEM SET log_statement = 'all';"

# View slow queries
docker-compose logs postgres | grep "duration:"
```

## Maintenance

### Updates

```bash
# Pull latest images
docker-compose pull

# Rebuild with latest code
docker-compose build --no-cache

# Restart services
docker-compose up -d
```

### Cleanup

```bash
# Remove unused containers and images
docker system prune -a

# Remove volumes (⚠️ This will delete data!)
docker-compose down -v
```

### Backup Strategy

1. **Database backups:**
   ```bash
   # Daily backup script
   #!/bin/bash
   DATE=$(date +%Y%m%d_%H%M%S)
   docker-compose exec postgres pg_dump -U crm_user crm_db > "backup_${DATE}.sql"
   ```

2. **Volume backups:**
   ```bash
   # Backup persistent volumes
   docker run --rm -v crm_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_data.tar.gz /data
   ```

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review application logs: `docker-compose logs -f`
3. Verify configuration files
4. Check Docker and system resources

## Production Checklist

Before deploying to production:

- [ ] Update all default passwords
- [ ] Configure SSL certificates
- [ ] Set up monitoring and alerting
- [ ] Configure automated backups
- [ ] Test disaster recovery procedures
- [ ] Set up log aggregation
- [ ] Configure firewall rules
- [ ] Enable security scanning
- [ ] Document runbook procedures
- [ ] Test scaling procedures