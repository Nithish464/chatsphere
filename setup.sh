#!/bin/bash
echo "🚀 Setting up ChatSphere..."

echo "📦 Installing backend dependencies..."
cd backend && npm install

echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install

echo "⚙️  Creating .env file..."
cd ../backend
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✅ .env created! Edit backend/.env and add your MONGO_URI"
else
  echo "✅ .env already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "👉 Next steps:"
echo "   1. Edit backend/.env → set your MONGO_URI"
echo "   2. Run backend:  cd backend && npm run dev"
echo "   3. Run frontend: cd frontend && npm start"
echo "   4. Open: http://localhost:3000"
echo ""
echo "💡 MongoDB free cloud: https://www.mongodb.com/atlas"
