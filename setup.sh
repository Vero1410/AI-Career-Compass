#!/bin/bash

# AI Career Compass - Setup Script

echo "🚀 AI Career Compass - Complete Setup"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo -e "${BLUE}Checking Node.js...${NC}"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓ Node.js installed: $(node -v)${NC}"
else
    echo -e "${YELLOW}✗ Node.js not found. Please install it.${NC}"
    exit 1
fi

# Check Python
echo -e "${BLUE}Checking Python...${NC}"
if command -v python3 &> /dev/null; then
    echo -e "${GREEN}✓ Python installed: $(python3 --version)${NC}"
else
    echo -e "${YELLOW}✗ Python not found. Please install it.${NC}"
    exit 1
fi

# Check PostgreSQL
echo -e "${BLUE}Checking PostgreSQL...${NC}"
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✓ PostgreSQL installed${NC}"
else
    echo -e "${YELLOW}⚠ PostgreSQL not found. Ensure it's running on localhost:5432${NC}"
fi

echo ""
echo -e "${BLUE}Setting up API Gateway...${NC}"
cd backend/api-gateway
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
fi
npm install
echo -e "${GREEN}✓ API Gateway setup complete${NC}"

echo ""
echo -e "${BLUE}Setting up ML Service...${NC}"
cd ../../backend/ml-service
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
fi
pip install -r requirements.txt
echo -e "${GREEN}✓ ML Service setup complete${NC}"

echo ""
echo -e "${BLUE}Setting up Frontend...${NC}"
cd ../../frontend
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
fi
npm install
echo -e "${GREEN}✓ Frontend setup complete${NC}"

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "Next steps:"
echo "1. Update .env files with your configuration"
echo "2. Initialize database:"
echo "   cd database/migrations && python 001_init_schema.py"
echo "3. Seed sample data:"
echo "   cd ../seeds && python seed_data.py"
echo "4. Start services (in separate terminals):"
echo "   - API Gateway: cd backend/api-gateway && npm run dev"
echo "   - ML Service: cd backend/ml-service && python -m uvicorn app.main:app --reload"
echo "   - Frontend: cd frontend && npm run dev"
echo ""
echo "Or use Docker Compose:"
echo "   docker-compose up --build"
