# Campus Event Management Platform - Makefile

.PHONY: help install dev build up down logs clean test backend-test frontend-test backend-install frontend-install mobile-install setup-db create-admin

# Default target
help:
	@echo "Campus Event Management Platform"
	@echo ""
	@echo "Available commands:"
	@echo "  make install          Install all dependencies"
	@echo "  make dev              Start development environment"
	@echo "  make build            Build all services"
	@echo "  make up               Start all services"
	@echo "  make down             Stop all services"
	@echo "  make logs             View logs"
	@echo "  make clean            Clean up containers and volumes"
	@echo "  make test             Run all tests"
	@echo "  make setup-db         Set up database and create tables"
	@echo "  make create-admin     Create admin user"
	@echo ""
	@echo "Individual services:"
	@echo "  make backend-install  Install backend dependencies"
	@echo "  make frontend-install Install frontend dependencies"
	@echo "  make mobile-install   Install mobile dependencies"
	@echo "  make backend-test     Run backend tests"
	@echo "  make frontend-test    Run frontend tests"

# Install all dependencies
install: backend-install frontend-install mobile-install

# Backend dependencies
backend-install:
	cd backend && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt

# Frontend dependencies
frontend-install:
	cd frontend && npm install

# Mobile dependencies
mobile-install:
	cd mobile && npm install

# Development environment
dev:
	docker-compose up --build

# Build all services
build:
	docker-compose build

# Start services
up:
	docker-compose up -d

# Stop services
down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f

# Clean up
clean:
	docker-compose down -v --remove-orphans
	docker system prune -f

# Set up database
setup-db:
	docker-compose exec backend python -c "from app.core.database import engine; from app.models import *; Base.metadata.create_all(bind=engine)"

# Create admin user
create-admin:
	docker-compose exec backend python create_admin.py

# Run all tests
test: backend-test frontend-test

# Backend tests
backend-test:
	cd backend && python -m pytest

# Frontend tests
frontend-test:
	cd frontend && npm test

# Development setup (full)
setup: install build up setup-db create-admin
	@echo "🎉 Setup complete!"
	@echo "🌐 Frontend: http://localhost:3000"
	@echo "🔧 Backend API: http://localhost:8000"
	@echo "📚 API Docs: http://localhost:8000/docs"
	@echo ""
	@echo "Default login credentials:"
	@echo "Admin: admin@example.com / password"
	@echo "Student: student@example.com / password"

# Quick start for development
quick-start:
	@echo "🚀 Starting Campus Event Management Platform..."
	docker-compose up --build -d
	@echo "⏳ Waiting for services to start..."
	sleep 10
	make setup-db
	make create-admin
	@echo ""
	@echo "🎉 Platform is ready!"
	@echo "🌐 Frontend: http://localhost:3000"
	@echo "🔧 Backend API: http://localhost:8000"
	@echo "📚 API Docs: http://localhost:8000/docs"