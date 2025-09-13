#!/bin/bash

docker stop $(docker ps -a -q)
docker rm -v -f $(docker ps -qa)
docker volume rm -f $(docker volume ls -q)

echo "🚀 Starting LinkedIn Clone Application..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node > /dev/null 2>&1; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "📦 Installing dependencies..."
npm install
cd core-service && npm install
cd ../people-graph-service && npm install
cd ..

echo "🐳 Starting databases..."
docker-compose up -d

echo "⏳ Waiting for databases to be ready..."
cd core-service && npm install
pwd
sleep 30

echo "🗃️  Running database migrations..."
npm run migrate

echo "🌱 Seeding database..."
npm run seed
cd ..

echo "🌐 Starting services..."
npm run run

echo ""
echo "✅ Application started successfully!"
echo ""
echo "🔗 Available services:"
echo "   Core Service: http://localhost:3001/api/health"
echo "   Graph Service: http://localhost:3002/api/health" 
echo "   Neo4j Browser: http://localhost:7474 (neo4j/neo4jpassword)"
echo ""
echo "📋 Import postman-collection.json to test the API"
echo ""
echo "To stop the application:"
echo "   Ctrl+C (to stop services)"
echo "   npm run docker:down (to stop databases)"
