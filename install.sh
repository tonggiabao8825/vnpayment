#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Payment Demo Application${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

# Function to install dependencies
install_deps() {
    local dir=$1
    local name=$2
    
    echo -e "${YELLOW}📦 Installing dependencies for $name...${NC}"
    cd $dir
    npm install
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $name dependencies installed successfully${NC}"
    else
        echo -e "${RED}❌ Failed to install $name dependencies${NC}"
        exit 1
    fi
    cd ..
}

# Install backend dependencies
install_deps "backend" "Backend"

# Install frontend dependencies  
install_deps "frontend" "Frontend"

echo -e "${GREEN}🎉 All dependencies installed successfully!${NC}"
echo -e "${YELLOW}📋 To start the application:${NC}"
echo -e "  1. Backend: ${GREEN}cd backend && npm run dev${NC}"
echo -e "  2. Frontend: ${GREEN}cd frontend && npm start${NC}"
echo -e ""
echo -e "${YELLOW}🌐 URLs:${NC}"
echo -e "  Backend API: ${GREEN}http://localhost:5000${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:3000${NC}"