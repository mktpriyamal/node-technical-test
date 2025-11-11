# CI/CD Pipeline Documentation

This document describes the Continuous Integration and Continuous Deployment (CI/CD) pipeline for the CRM Customer Management application.

## Overview

The CI/CD pipeline is built using GitHub Actions and provides:
- **Continuous Integration**: Automated testing, security scanning, and code quality checks
- **Continuous Deployment**: Automated deployment to staging and production environments
- **Release Management**: Automated versioning and release creation
- **Maintenance**: Automated dependency updates and cleanup

## Pipeline Architecture

```mermaid
graph TD
    A[Code Push] --> B[CI Pipeline]
    B --> C[Unit Tests]
    B --> D[E2E Tests]
    B --> E[Security Scan]
    B --> F[Code Quality]
    
    C --> G{All Tests Pass?}
    D --> G
    E --> G
    F --> G
    
    G -->|Yes| H[Build Docker Image]
    G -->|No| I[Fail Build]
    
    H --> J[Push to Registry]
    J --> K[Deploy to Staging]
    K --> L{Manual Approval}
    L -->|Approved| M[Deploy to Production]
    L -->|Rejected| N[End]
    
    M --> O[Health Checks]
    O --> P[Notify Success]
```

## Workflows

### 1. CI Pipeline (`.github/workflows/ci.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

**Jobs:**
- **Backend Tests**: Unit tests with PostgreSQL service
- **Frontend Tests**: Linting, type checking, and build
- **E2E Tests**: End-to-end testing with Playwright
- **Security Scan**: npm audit and Snyk scanning
- **Code Quality**: ESLint and SonarCloud analysis

**Services:**
- PostgreSQL 15 for database testing

### 2. CD Pipeline (`.github/workflows/cd.yml`)

**Triggers:**
- Push to `main` branch
- Git tags starting with `v*`
- Manual workflow dispatch

**Jobs:**
- **Build and Push**: Docker image build and push to GitHub Container Registry
- **Security Scan**: Trivy vulnerability scanning of Docker images
- **Deploy Staging**: Automatic deployment to staging environment
- **Deploy Production**: Manual approval required for production deployment
- **Rollback**: Manual rollback capability

**Environments:**
- `staging`: Automatic deployment from main branch
- `production`: Manual approval required, triggered by tags or manual dispatch

### 3. Release Pipeline (`.github/workflows/release.yml`)

**Triggers:**
- Push to `main` branch (automatic versioning)
- Manual workflow dispatch with version input

**Jobs:**
- **Version Determination**: Semantic versioning or manual version
- **Pre-Release Tests**: Full test suite execution
- **Release Creation**: Git tag creation and GitHub release
- **Notifications**: Slack notifications and deployment issue creation

### 4. Dependency Updates (`.github/workflows/dependency-update.yml`)

**Triggers:**
- Weekly schedule (Mondays at 9 AM UTC)
- Manual workflow dispatch

**Jobs:**
- **Update Dependencies**: Automated dependency updates for backend and frontend
- **Security Updates**: Automatic security vulnerability fixes
- **Pull Request Creation**: Automated PR creation for dependency updates

### 5. Cleanup (`.github/workflows/cleanup.yml`)

**Triggers:**
- Weekly schedule (Sundays at 2 AM UTC)
- Manual workflow dispatch

**Jobs:**
- **Cleanup Artifacts**: Remove artifacts older than 30 days
- **Cleanup Docker Images**: Remove old container images (keep latest 10)
- **Cleanup Workflow Runs**: Remove old workflow runs (keep successful main branch runs)
- **Cleanup Branches**: Remove merged branches older than 30 days

## Configuration

### Required Secrets

Set these secrets in your GitHub repository settings:

```bash
# Container Registry
GITHUB_TOKEN                 # Automatically provided by GitHub

# Notifications
SLACK_WEBHOOK_URL           # Slack webhook for notifications

# Security Scanning (Optional)
SNYK_TOKEN                  # Snyk security scanning token
SONAR_TOKEN                 # SonarCloud analysis token

# Cloud Storage (Optional)
AWS_ACCESS_KEY_ID           # AWS credentials for backup storage
AWS_SECRET_ACCESS_KEY       # AWS credentials for backup storage
```

### Environment Variables

Configure these in your deployment environment:

```bash
# Application
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://your-domain.com

# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Monitoring (Optional)
SENTRY_DSN=your-sentry-dsn
NEW_RELIC_LICENSE_KEY=your-newrelic-key
```

### Dependabot Configuration

Automated dependency updates are configured in `.github/dependabot.yml`:
- **npm packages**: Backend and frontend dependencies
- **Docker images**: Base image updates
- **GitHub Actions**: Workflow dependency updates

## Deployment Strategies

### Staging Deployment

**Automatic Deployment:**
- Triggered on every push to `main` branch
- Uses latest Docker image
- Runs database migrations automatically
- Performs smoke tests

**Environment:**
- URL: `https://crm-staging.example.com`
- Database: Staging PostgreSQL instance
- Monitoring: Basic health checks

### Production Deployment

**Manual Approval Required:**
- Triggered by Git tags (`v*`) or manual dispatch
- Requires approval from designated reviewers
- Zero-downtime deployment strategy
- Comprehensive health checks

**Deployment Process:**
1. Create database backup
2. Pull new Docker image
3. Deploy with blue-green strategy
4. Run database migrations
5. Perform health checks
6. Switch traffic to new version
7. Monitor for issues

**Environment:**
- URL: `https://crm.example.com`
- Database: Production PostgreSQL instance
- Monitoring: Full observability stack

## Rollback Procedures

### Automatic Rollback

Rollback is triggered automatically if:
- Health checks fail after deployment
- Database migration fails
- Application doesn't respond within timeout

### Manual Rollback

Use the rollback workflow for manual rollback:

```bash
# Via GitHub Actions UI
1. Go to Actions tab
2. Select "CD Pipeline" workflow
3. Click "Run workflow"
4. Select "rollback" environment
5. Provide target version

# Via API
curl -X POST \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/owner/repo/actions/workflows/cd.yml/dispatches \
  -d '{"ref":"main","inputs":{"environment":"production","action":"rollback"}}'
```

### Rollback Script

The rollback script (`scripts/rollback.sh`) provides:
- Database restoration from backup
- Docker image rollback
- Health check validation
- Notification sending

## Monitoring and Observability

### Health Checks

**Application Health:**
- Endpoint: `/health`
- Checks: Database connectivity, service status
- Timeout: 30 seconds
- Retry: 3 attempts

**Database Health:**
- Command: `pg_isready`
- Interval: 10 seconds
- Timeout: 5 seconds
- Retries: 5 attempts

### Metrics and Logging

**Application Metrics:**
- Response times
- Error rates
- Database query performance
- Memory and CPU usage

**Deployment Metrics:**
- Deployment frequency
- Lead time for changes
- Mean time to recovery
- Change failure rate

### Notifications

**Slack Integration:**
- Deployment notifications
- Failure alerts
- Rollback notifications
- Maintenance updates

**Channels:**
- `#deployments`: All deployment activities
- `#production`: Production-specific notifications
- `#maintenance`: Cleanup and maintenance activities

## Security

### Container Security

**Image Scanning:**
- Trivy vulnerability scanner
- SARIF report upload to GitHub Security
- Fail deployment on high-severity vulnerabilities

**Base Images:**
- Use official Node.js Alpine images
- Regular base image updates via Dependabot
- Multi-stage builds for minimal attack surface

### Dependency Security

**Automated Scanning:**
- npm audit for known vulnerabilities
- Snyk security scanning
- Dependabot security updates

**Security Policies:**
- Automatic security updates for patch versions
- Manual review for major version updates
- Block deployment on high-severity vulnerabilities

### Access Control

**GitHub Permissions:**
- Branch protection rules
- Required status checks
- Deployment environment protection
- Manual approval for production

**Container Registry:**
- GitHub Container Registry (GHCR)
- Package-level permissions
- Automatic cleanup of old images

## Best Practices

### Code Quality

**Pre-commit Checks:**
- ESLint for code style
- TypeScript type checking
- Prettier for code formatting
- Unit test execution

**Pull Request Requirements:**
- All CI checks must pass
- Code review required
- Branch must be up to date
- No merge conflicts

### Testing Strategy

**Test Pyramid:**
- Unit tests: Fast, isolated, comprehensive
- Integration tests: API and database interactions
- E2E tests: Critical user journeys
- Smoke tests: Post-deployment validation

**Test Data Management:**
- Isolated test databases
- Seed data for consistent testing
- Cleanup between test runs
- No production data in tests

### Deployment Safety

**Progressive Deployment:**
- Deploy to staging first
- Automated smoke tests
- Manual approval for production
- Blue-green deployment strategy

**Rollback Readiness:**
- Database backups before deployment
- Previous version availability
- Automated rollback triggers
- Manual rollback procedures

## Troubleshooting

### Common Issues

**Build Failures:**
```bash
# Check workflow logs
gh run list --workflow=ci.yml
gh run view <run-id>

# Local reproduction
docker build -t crm-test .
docker run --rm crm-test npm test
```

**Deployment Failures:**
```bash
# Check deployment logs
kubectl logs -f deployment/crm-app

# Manual health check
curl -f https://crm.example.com/health

# Database connectivity
docker-compose exec app npx prisma db execute --stdin <<< 'SELECT 1;'
```

**Test Failures:**
```bash
# Run tests locally
cd backend && npm test
cd frontend && npm test

# E2E test debugging
cd backend && npm run test:e2e -- --debug
```

### Recovery Procedures

**Database Issues:**
1. Check database connectivity
2. Verify migration status
3. Restore from backup if needed
4. Re-run migrations

**Application Issues:**
1. Check application logs
2. Verify environment variables
3. Test health endpoints
4. Rollback if necessary

**Infrastructure Issues:**
1. Check container status
2. Verify resource availability
3. Check network connectivity
4. Scale resources if needed

## Metrics and KPIs

### DORA Metrics

**Deployment Frequency:**
- Target: Multiple deployments per day
- Current: Tracked via GitHub Actions

**Lead Time for Changes:**
- Target: < 1 hour from commit to production
- Measured: Commit timestamp to deployment completion

**Mean Time to Recovery:**
- Target: < 30 minutes
- Measured: Issue detection to resolution

**Change Failure Rate:**
- Target: < 15%
- Measured: Failed deployments / total deployments

### Quality Metrics

**Test Coverage:**
- Target: > 80% code coverage
- Tracked: Via SonarCloud and Codecov

**Security Vulnerabilities:**
- Target: 0 high-severity vulnerabilities
- Tracked: Via Snyk and Trivy scans

**Code Quality:**
- Target: A rating on SonarCloud
- Tracked: Technical debt, code smells, duplications

## Maintenance

### Regular Tasks

**Weekly:**
- Review dependency updates
- Check security scan results
- Monitor deployment metrics
- Clean up old artifacts

**Monthly:**
- Review and update CI/CD pipelines
- Analyze deployment metrics
- Update documentation
- Security audit

**Quarterly:**
- Review and update deployment strategies
- Evaluate new tools and practices
- Update disaster recovery procedures
- Team training and knowledge sharing

### Continuous Improvement

**Pipeline Optimization:**
- Reduce build times
- Improve test reliability
- Enhance security scanning
- Optimize resource usage

**Process Improvement:**
- Gather team feedback
- Analyze failure patterns
- Update best practices
- Automate manual processes

This CI/CD pipeline provides a robust, secure, and efficient deployment process for the CRM Customer Management application, ensuring high-quality releases with minimal manual intervention.