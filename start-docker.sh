#!/bin/bash

echo "🐳 Starting Task Management System with Collabora Online in Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check if docker-compose.yml exists
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Error: docker-compose.yml not found. Please run this script from the project root."
    exit 1
fi

echo "📦 Building and starting services..."
echo "This may take 5-10 minutes on first run..."
echo ""

# Build and start services
docker compose up --build -d

# Wait for services to be healthy
echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker compose ps

echo ""
echo "✨ Startup complete!"
echo ""
echo "🌐 Access the application:"
echo "   Frontend:   http://localhost:5173"
echo "   Backend:    http://localhost:8080"
echo "   Collabora:  http://localhost:9980"
echo ""
echo "📝 View logs:"
echo "   docker compose logs -f"
echo ""
echo "🛑 Stop services:"
echo "   docker compose down"
echo ""
