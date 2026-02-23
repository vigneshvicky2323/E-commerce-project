# VK Food Hub - CI/CD Pipeline Configuration

## 🔄 CONTINUOUS INTEGRATION & DEPLOYMENT

### GITHUB ACTIONS

#### .github/workflows/ci.yml
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  NODE_VERSION: '16'
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:5.0
        ports:
          - 27017:27017
        env:
          MONGO_INITDB_ROOT_USERNAME: admin
          MONGO_INITDB_ROOT_PASSWORD: password

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        working-directory: ./backend
        run: npm ci

      - name: Install frontend dependencies
        working-directory: ./frontend
        run: npm ci

      - name: Run backend tests
        working-directory: ./backend
        run: npm test
        env:
          MONGODB_TEST_URI: mongodb://admin:password@localhost:27017/food-delivery-test

      - name: Run frontend tests
        working-directory: ./frontend
        run: npm test -- --coverage --watchAll=false

      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          files: ./backend/coverage/lcov.info,./frontend/coverage/lcov.info

  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-results.sarif'

      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'

  build-and-deploy:
    name: Build and Deploy
    runs-on: ubuntu-latest
    needs: [test, security-scan]
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2

      - name: Log in to Container Registry
        uses: docker/login-action@v2
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v4
        with:
          images: ${{ env.IMAGE_NAME }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v4
        with:
          context: .
          file: ./backend/Dockerfile
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Deploy to production
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.PRODUCTION_HOST }}
          username: ${{ secrets.PRODUCTION_USER }}
          key: ${{ secrets.PRODUCTION_SSH_KEY }}
          script: |
            cd /opt/vk-food-hub
            docker-compose pull
            docker-compose up -d --force-recreate
            docker system prune -f

  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/develop'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Deploy to staging
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: ${{ secrets.STAGING_USER }}
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /opt/vk-food-hub-staging
            git pull origin develop
            docker-compose down
            docker-compose build
            docker-compose up -d
```

#### .github/workflows/frontend.yml
```yaml
name: Frontend CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    name: Frontend Tests
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '16'
          cache: 'npm'

      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci

      - name: Run tests
        working-directory: ./frontend
        run: npm test -- --coverage --watchAll=false

      - name: Build application
        working-directory: ./frontend
        run: npm run build

      - name: Run E2E tests
        working-directory: ./frontend
        run: npm run test:e2e

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./frontend/coverage/lcov.info

  deploy:
    name: Deploy Frontend
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./frontend
```

### GITLAB CI/CD

#### .gitlab-ci.yml
```yaml
stages:
  - test
  - build
  - security
  - deploy

variables:
  NODE_VERSION: "16"
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: "/certs"

cache:
  paths:
    - backend/node_modules/
    - frontend/node_modules/

test_backend:
  stage: test
  image: node:16-alpine
  services:
    - mongo:5.0
  variables:
    MONGODB_TEST_URI: mongodb://admin:password@mongo:27017/food-delivery-test
  script:
    - cd backend
    - npm ci
    - npm test
  coverage: '/backend/coverage'
  artifacts:
    reports:
      junit: backend/coverage/junit.xml
    paths:
      - backend/coverage/

test_frontend:
  stage: test
  image: node:16-alpine
  script:
    - cd frontend
    - npm ci
    - npm test -- --coverage --watchAll=false
  coverage: '/frontend/coverage'
  artifacts:
    reports:
      junit: frontend/coverage/junit.xml
    paths:
      - frontend/coverage/

build:
  stage: build
  image: docker:20.10.16
  services:
    - docker:20.10.16-dind
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA ./backend
    - docker build -t $CI_REGISTRY_IMAGE:frontend-$CI_COMMIT_SHA ./frontend
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    - docker push $CI_REGISTRY_IMAGE:frontend-$CI_COMMIT_SHA

security_scan:
  stage: security
  image: aquasec/trivy:latest
  script:
    - trivy image --exit-code 0 --severity HIGH,CRITICAL $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    - trivy fs --exit-code 0 --severity HIGH,CRITICAL .
  artifacts:
    reports:
      sast: gl-sast-report.json

deploy_production:
  stage: deploy
  image: alpine:3.17
  only:
    - main
  before_script:
    - apk add --no-cache openssh-client
  script:
    - echo "Deploying to production..."
    - ssh -o StrictHostKeyChecking=no $PRODUCTION_USER@$PRODUCTION_HOST "
        cd /opt/vk-food-hub &&
        docker-compose pull &&
        docker-compose down &&
        docker-compose up -d --force-recreate
      "
  environment:
    PRODUCTION_HOST: $PRODUCTION_HOST
    PRODUCTION_USER: $PRODUCTION_USER

deploy_staging:
  stage: deploy
  image: alpine:3.17
  only:
    - develop
  before_script:
    - apk add --no-cache openssh-client
  script:
    - echo "Deploying to staging..."
    - ssh -o StrictHostKeyChecking=no $STAGING_USER@$STAGING_HOST "
        cd /opt/vk-food-hub-staging &&
        git pull origin develop &&
        docker-compose down &&
        docker-compose build &&
        docker-compose up -d
      "
  environment:
    STAGING_HOST: $STAGING_HOST
    STAGING_USER: $STAGING_USER
```

### JENKINS PIPELINE

#### Jenkinsfile
```groovy
pipeline {
    agent any
    
    environment {
        NODE_VERSION = '16'
        MONGODB_TEST_URI = 'mongodb://admin:password@localhost:27017/food-delivery-test'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Test Backend') {
            steps {
                script {
                    sh 'cd backend && npm ci'
                    sh 'cd backend && npm test'
                }
            }
            post {
                always {
                    junit 'backend/coverage/junit.xml' {
                        allowEmptyResults: true
                    }
                }
            }
        }
        
        stage('Test Frontend') {
            steps {
                script {
                    sh 'cd frontend && npm ci'
                    sh 'cd frontend && npm test -- --coverage --watchAll=false'
                }
            }
            post {
                always {
                    junit 'frontend/coverage/junit.xml' {
                        allowEmptyResults: true
                    }
                }
            }
        }
        
        stage('Build') {
            when {
                branch 'main'
            }
            steps {
                script {
                    sh 'docker build -t vk-food-hub-backend:${BUILD_NUMBER} ./backend'
                    sh 'docker build -t vk-food-hub-frontend:${BUILD_NUMBER} ./frontend'
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                script {
                    sh 'trivy image --exit-code 0 --severity HIGH,CRITICAL vk-food-hub-backend:${BUILD_NUMBER}'
                    sh 'trivy fs --exit-code 0 --severity HIGH,CRITICAL .'
                }
            }
        }
        
        stage('Deploy Production') {
            when {
                branch 'main'
            }
            steps {
                script {
                    sh '''
                        ssh -o StrictHostKeyChecking=no user@production-server "
                            cd /opt/vk-food-hub &&
                            docker-compose pull &&
                            docker-compose down &&
                            docker-compose up -d --force-recreate
                        "
                    '''
                }
            }
        }
    }
}
```

### TESTING STRATEGY

#### Unit Tests
```bash
# Backend tests
cd backend
npm test -- --coverage

# Frontend tests
cd frontend
npm test -- --coverage --watchAll=false

# E2E tests
cd frontend
npm run test:e2e
```

#### Integration Tests
```bash
# API integration tests
cd backend
npm run test:integration

# Full stack tests
docker-compose -f docker-compose.test.yml up -d
npm run test:e2e
```

#### Performance Tests
```bash
# Load testing
npm install -g artillery
artillery run load-test.yml

# Performance monitoring
npm install -g lighthouse
lighthouse http://localhost:3000 --output=json --output-path=./lighthouse-results
```

### MONITORING & ALERTING

#### Monitoring Stack
```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus
    networks:
      - monitoring

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-storage:/var/lib/grafana
    networks:
      - monitoring

  node-exporter:
    image: prom/node-exporter
    ports:
      - "9100:9100"
    networks:
      - monitoring

volumes:
  grafana-storage:

networks:
  monitoring:
    driver: bridge
```

#### Alerting Configuration
```yaml
# monitoring/alerts.yml
groups:
  - name: vk-food-hub
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors per second"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High response time detected"
          description: "95th percentile response time is {{ $value }} seconds"
```

---

**🔄 CI/CD pipeline configuration complete!**

Your VK Food Hub now has comprehensive CI/CD pipelines for automated testing, building, security scanning, and deployment!
