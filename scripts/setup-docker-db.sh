#!/bin/bash

# Setup PostgreSQL in Docker for HoneySaaS

echo "🐳 Setting up PostgreSQL in Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running!"
    echo ""
    echo "Please:"
    echo "1. Install Docker Desktop from: https://www.docker.com/products/docker-desktop"
    echo "2. Open Docker Desktop"
    echo "3. Wait for it to start (whale icon in menu bar)"
    echo "4. Run this script again"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check if container already exists
if docker ps -a --format '{{.Names}}' | grep -q '^honeysaas-db$'; then
    echo "📦 Container 'honeysaas-db' already exists"
    read -p "Remove and recreate? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🗑️  Removing existing container..."
        docker stop honeysaas-db > /dev/null 2>&1
        docker rm honeysaas-db > /dev/null 2>&1
    else
        echo "✅ Using existing container"
        docker start honeysaas-db > /dev/null 2>&1
        echo "✅ Database container started"
        echo ""
        echo "Connection string:"
        echo "postgresql://postgres:password@localhost:5432/honeysaas?schema=public"
        exit 0
    fi
fi

# Start PostgreSQL container
echo "🚀 Starting PostgreSQL container..."
docker run --name honeysaas-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=honeysaas \
  -p 5432:5432 \
  -d postgres:14

if [ $? -eq 0 ]; then
    echo "✅ PostgreSQL container started!"
    echo ""
    echo "⏳ Waiting for database to be ready..."
    sleep 3
    
    # Test connection
    for i in {1..10}; do
        if docker exec honeysaas-db pg_isready -U postgres > /dev/null 2>&1; then
            echo "✅ Database is ready!"
            echo ""
            echo "📋 Connection string:"
            echo "postgresql://postgres:password@localhost:5432/honeysaas?schema=public"
            echo ""
            echo "✅ Ready to push schema!"
            exit 0
        fi
        echo "   Waiting... ($i/10)"
        sleep 1
    done
    
    echo "⚠️  Database might still be starting. Try running:"
    echo "   npx prisma db push"
else
    echo "❌ Failed to start container"
    exit 1
fi

