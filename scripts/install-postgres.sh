#!/bin/bash

# Install PostgreSQL on macOS

echo "🍺 Installing Homebrew (if not installed)..."
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "Homebrew not found. Installing..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    
    # Add Homebrew to PATH for Apple Silicon
    if [ -f /opt/homebrew/bin/brew ]; then
        echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
else
    echo "✅ Homebrew is already installed"
fi

echo ""
echo "📦 Installing PostgreSQL..."
brew install postgresql@14

echo ""
echo "🚀 Starting PostgreSQL service..."
brew services start postgresql@14

echo ""
echo "⏳ Waiting for PostgreSQL to start..."
sleep 3

echo ""
echo "📊 Creating database..."
createdb honeysaas 2>/dev/null || echo "Database might already exist (that's okay)"

echo ""
echo "✅ PostgreSQL is installed and running!"
echo ""
echo "📋 Connection string:"
echo "postgresql://$(whoami)@localhost:5432/honeysaas?schema=public"
echo ""
echo "✅ Ready to configure and start the app!"

