# Deployment Guide - Campus Event Management Platform

## Overview

This guide covers various deployment strategies for the Campus Event Management Platform, from local development to production cloud deployments.

## Table of Contents

1. [Local Development](#local-development)
2. [Production Deployment](#production-deployment)
3. [Cloud Providers](#cloud-providers)
4. [Environment Configuration](#environment-configuration)
5. [Security Considerations](#security-considerations)
6. [Monitoring and Logging](#monitoring-and-logging)

## Local Development

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local frontend development)
- Python 3.9+ (for local backend development)
- PostgreSQL (optional, can use Docker)

### Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd campus-event-platform

# Start all services
make quick-start

# Or manually:
docker-compose up --build -d
make setup-db
make create-admin
```

### Local Development Setup

1. **Backend Development:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

2. **Frontend Development:**
```bash
cd frontend
npm install
npm run dev
```

3. **Mobile Development:**
```bash
cd mobile
npm install
npx expo start
```

## Production Deployment

### Environment Variables

Create `.env` files for each service:

**Backend (.env):**
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/campus_events
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DEBUG=false
```

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api/v1
```

### Docker Production Build

1. **Build production images:**
```bash
# Backend
cd backend
docker build -t campus-events-backend:latest .

# Frontend
cd frontend
docker build -t campus-events-frontend:latest .
```

2. **Production docker-compose:**
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: campus_events
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  backend:
    image: campus-events-backend:latest
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/campus_events
      SECRET_KEY: ${SECRET_KEY}
      DEBUG: "false"
    depends_on:
      - postgres
    restart: unless-stopped

  frontend:
    image: campus-events-frontend:latest
    environment:
      NEXT_PUBLIC_API_URL: ${API_URL}
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

## Cloud Providers

### AWS Deployment

#### Using AWS ECS (Elastic Container Service)

1. **Build and push images to ECR:**
```bash
# Create ECR repositories
aws ecr create-repository --repository-name campus-events-backend
aws ecr create-repository --repository-name campus-events-frontend

# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Tag and push images
docker tag campus-events-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/campus-events-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/campus-events-backend:latest
```

2. **Create ECS task definition:**
```json
{
  "family": "campus-events",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/campus-events-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "DATABASE_URL",
          "value": "postgresql://user:pass@rds-endpoint:5432/campus_events"
        }
      ]
    }
  ]
}
```

#### Using AWS Lambda (Serverless)

1. **Install serverless framework:**
```bash
npm install -g serverless
serverless plugin install -n serverless-python-requirements
```

2. **Create serverless.yml:**
```yaml
service: campus-events-api

provider:
  name: aws
  runtime: python3.9
  region: us-east-1
  environment:
    DATABASE_URL: ${env:DATABASE_URL}
    SECRET_KEY: ${env:SECRET_KEY}

functions:
  api:
    handler: handler.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
          cors: true
```

### Google Cloud Platform

#### Using Cloud Run

1. **Build and deploy:**
```bash
# Configure gcloud
gcloud config set project your-project-id

# Build and push to Container Registry
cd backend
gcloud builds submit --tag gcr.io/your-project-id/campus-events-backend

# Deploy to Cloud Run
gcloud run deploy campus-events-backend \
  --image gcr.io/your-project-id/campus-events-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

#### Using App Engine

1. **Create app.yaml:**
```yaml
runtime: python39

env_variables:
  DATABASE_URL: postgresql://user:pass@/campus_events?host=/cloudsql/project:region:instance
  SECRET_KEY: your-secret-key

beta_settings:
  cloud_sql_instances: project:region:instance
```

2. **Deploy:**
```bash
gcloud app deploy
```

### Azure Deployment

#### Using Container Instances

1. **Create resource group:**
```bash
az group create --name campus-events-rg --location eastus
```

2. **Deploy containers:**
```bash
az container create \
  --resource-group campus-events-rg \
  --name campus-events-backend \
  --image campus-events-backend:latest \
  --dns-name-label campus-events-api \
  --ports 8000
```

### DigitalOcean App Platform

1. **Create .do/app.yaml:**
```yaml
name: campus-events
services:
- name: backend
  source_dir: /backend
  github:
    repo: your-username/campus-events
    branch: main
  run_command: uvicorn app.main:app --host 0.0.0.0 --port 8000
  environment_slug: python
  instance_count: 1
  instance_size_slug: basic-xxs
  routes:
  - path: /api
- name: frontend
  source_dir: /frontend
  github:
    repo: your-username/campus-events
    branch: main
  build_command: npm run build
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  routes:
  - path: /
databases:
- name: campus-events-db
  engine: PG
  version: "13"
```

## Environment Configuration

### Production Environment Variables

```bash
# Security
SECRET_KEY=<generate-secure-random-key>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database
DATABASE_URL=postgresql://user:password@host:port/database

# CORS
BACKEND_CORS_ORIGINS=https://your-domain.com,https://api.your-domain.com

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# File Storage (optional)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

### SSL/TLS Configuration

1. **Using Let's Encrypt with Nginx:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location /api/ {
        proxy_pass http://backend:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        proxy_pass http://frontend:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Security Considerations

### Application Security

1. **Environment Variables:**
   - Never commit secrets to version control
   - Use environment-specific configuration
   - Rotate keys regularly

2. **Database Security:**
   - Use connection pooling
   - Enable SSL connections
   - Regular backups
   - Access control

3. **API Security:**
   - Rate limiting
   - Input validation
   - CORS configuration
   - JWT token expiration

### Infrastructure Security

1. **Network Security:**
   - Use VPC/private networks
   - Configure security groups
   - Enable DDoS protection

2. **Access Control:**
   - Use IAM roles and policies
   - Enable multi-factor authentication
   - Principle of least privilege

## Monitoring and Logging

### Application Monitoring

1. **Health Checks:**
```python
# Add to main.py
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}
```

2. **Metrics Collection:**
```python
# Install prometheus client
pip install prometheus-client

# Add metrics
from prometheus_client import Counter, Histogram
REQUEST_COUNT = Counter('requests_total', 'Total requests')
REQUEST_LATENCY = Histogram('request_duration_seconds', 'Request latency')
```

### Logging Configuration

```python
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('app.log')
    ]
)
```

### External Monitoring Services

1. **Sentry for Error Tracking:**
```python
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FastApiIntegration()]
)
```

2. **DataDog for APM:**
```python
from ddtrace import patch
patch(fastapi=True, requests=True, psycopg=True)
```

## Backup and Disaster Recovery

### Database Backups

1. **Automated PostgreSQL Backups:**
```bash
# Daily backup script
#!/bin/bash
pg_dump $DATABASE_URL > backups/campus_events_$(date +%Y%m%d).sql
aws s3 cp backups/campus_events_$(date +%Y%m%d).sql s3://your-backup-bucket/
```

2. **Point-in-time Recovery:**
```bash
# Enable WAL archiving in PostgreSQL
archive_mode = on
archive_command = 'aws s3 cp %p s3://your-backup-bucket/wal/%f'
```

### Application Backups

1. **File Storage Backup:**
```bash
# Sync uploaded files to cloud storage
aws s3 sync ./uploads s3://your-backup-bucket/uploads/
```

2. **Configuration Backup:**
```bash
# Backup configuration and secrets
kubectl get secrets -o yaml > secrets-backup.yaml
```

## Performance Optimization

### Database Optimization

1. **Connection Pooling:**
```python
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,
    max_overflow=0
)
```

2. **Query Optimization:**
```python
# Add database indexes
CREATE INDEX idx_events_start_datetime ON events(start_datetime);
CREATE INDEX idx_registrations_user_id ON registrations(user_id);
CREATE INDEX idx_attendance_event_id ON attendances(event_id);
```

### Caching

1. **Redis Cache:**
```python
import redis
from functools import wraps

redis_client = redis.Redis(host='redis', port=6379, db=0)

def cache_result(expiration=300):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, expiration, json.dumps(result))
            return result
        return wrapper
    return decorator
```

### CDN and Static Assets

1. **CloudFlare Configuration:**
```bash
# Enable CloudFlare for static assets
# Configure cache rules for /static/* paths
# Enable minification for CSS/JS
```

## Troubleshooting

### Common Issues

1. **Database Connection Issues:**
```bash
# Check connection
docker-compose exec backend python -c "from app.core.database import engine; print(engine.execute('SELECT 1').scalar())"
```

2. **Memory Issues:**
```bash
# Monitor memory usage
docker stats
```

3. **SSL Certificate Issues:**
```bash
# Check certificate validity
openssl x509 -in cert.pem -text -noout
```

### Debugging

1. **Enable Debug Mode:**
```python
# In production, use structured logging instead
import logging
logging.basicConfig(level=logging.DEBUG)
```

2. **Health Check Endpoints:**
```bash
# Check backend health
curl http://localhost:8000/api/v1/health

# Check database connectivity
curl http://localhost:8000/api/v1/health/db
```

## Support and Maintenance

### Regular Maintenance Tasks

1. **Weekly:**
   - Review application logs
   - Check database performance
   - Update dependencies

2. **Monthly:**
   - Security updates
   - Backup verification
   - Performance analysis

3. **Quarterly:**
   - Security audit
   - Disaster recovery testing
   - Capacity planning

For additional support or questions about deployment, please refer to the main README.md or create an issue in the repository.