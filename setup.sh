#!/bin/bash

# Setup script for Mini Microservices Backend
# This script helps set up the project environment

echo "🚀 Setting up Mini Microservices Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 14 ]; then
    echo "❌ Node.js version 14 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Generate a random JWT secret
JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || echo "your-super-secret-jwt-key-change-in-production-$(date +%s)")

echo ""
echo "📦 Installing dependencies..."

# Install root dependencies
if [ -f "package.json" ]; then
    npm install --silent
fi

# Install auth-service dependencies
echo "  Installing auth-service dependencies..."
cd auth-service && npm install --silent && cd ..

# Install product-service dependencies
echo "  Installing product-service dependencies..."
cd product-service && npm install --silent && cd ..

# Install api-gateway dependencies
echo "  Installing api-gateway dependencies..."
cd api-gateway && npm install --silent && cd ..

echo ""
echo "⚙️  Setting up environment variables..."

# Create .env files if they don't exist
if [ ! -f "auth-service/.env" ]; then
    echo "  Creating auth-service/.env..."
    cat > auth-service/.env << EOF
PORT=3001
JWT_SECRET=$JWT_SECRET
DB_PATH=./auth.db
EOF
fi

if [ ! -f "product-service/.env" ]; then
    echo "  Creating product-service/.env..."
    cat > product-service/.env << EOF
PORT=3002
DB_PATH=./product.db
JWT_SECRET=$JWT_SECRET
EOF
fi

if [ ! -f "api-gateway/.env" ]; then
    echo "  Creating api-gateway/.env..."
    cat > api-gateway/.env << EOF
PORT=3000
AUTH_SERVICE_URL=http://localhost:3001
PRODUCT_SERVICE_URL=http://localhost:3002
JWT_SECRET=$JWT_SECRET
EOF
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "  1. Review the .env files in each service directory"
echo "  2. Start all services with: npm run start:all"
echo "  3. Or start services individually in separate terminals"
echo ""
echo "📚 For more information, see README.md"
echo ""
