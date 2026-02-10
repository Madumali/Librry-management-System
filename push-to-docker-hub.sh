#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get Docker Hub username from argument or ask user
if [ -z "$1" ]; then
    echo -e "${YELLOW}Please enter your Docker Hub username:${NC}"
    read DOCKER_USERNAME
else
    DOCKER_USERNAME=$1
fi

# Get image tag from argument or use default
IMAGE_TAG=${2:-"1.0"}

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}Docker Hub Push Script${NC}"
echo -e "${BLUE}======================================${NC}"
echo -e "Docker Hub Username: ${GREEN}$DOCKER_USERNAME${NC}"
echo -e "Image Tag: ${GREEN}$IMAGE_TAG${NC}"
echo ""

# Check if Docker is running
echo -e "${BLUE}Checking if Docker daemon is running...${NC}"
if ! docker ps > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Docker daemon is not running!${NC}"
    echo "Please start Docker Desktop and try again."
    exit 1
fi
echo -e "${GREEN}✅ Docker daemon is running${NC}"
echo ""

# Step 1: Build images
echo -e "${BLUE}Step 1: Building Docker images...${NC}"
echo ""

echo -e "${YELLOW}Building server image...${NC}"
docker build -t library-server:$IMAGE_TAG ./server
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Failed to build server image${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Server image built successfully${NC}"
echo ""

echo -e "${YELLOW}Building client image...${NC}"
docker build -t library-client:$IMAGE_TAG ./client
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Failed to build client image${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Client image built successfully${NC}"
echo ""

# Step 2: Tag images
echo -e "${BLUE}Step 2: Tagging images for Docker Hub...${NC}"
echo ""

docker tag library-server:$IMAGE_TAG $DOCKER_USERNAME/library-server:$IMAGE_TAG
docker tag library-server:$IMAGE_TAG $DOCKER_USERNAME/library-server:latest
echo -e "${GREEN}✅ Server image tagged${NC}"

docker tag library-client:$IMAGE_TAG $DOCKER_USERNAME/library-client:$IMAGE_TAG
docker tag library-client:$IMAGE_TAG $DOCKER_USERNAME/library-client:latest
echo -e "${GREEN}✅ Client image tagged${NC}"
echo ""

# Display local images
echo -e "${BLUE}Local Docker images:${NC}"
docker images | grep -E "library|REPOSITORY"
echo ""

# Step 3: Login to Docker Hub
echo -e "${BLUE}Step 3: Logging in to Docker Hub...${NC}"
echo -e "${YELLOW}Enter your Docker Hub password when prompted:${NC}"
docker login -u $DOCKER_USERNAME

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Docker Hub login failed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Successfully logged in to Docker Hub${NC}"
echo ""

# Step 4: Push images
echo -e "${BLUE}Step 4: Pushing images to Docker Hub...${NC}"
echo ""

echo -e "${YELLOW}Pushing server image ($IMAGE_TAG)...${NC}"
docker push $DOCKER_USERNAME/library-server:$IMAGE_TAG
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Failed to push server image${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Server image ($IMAGE_TAG) pushed${NC}"
echo ""

echo -e "${YELLOW}Pushing server image (latest)...${NC}"
docker push $DOCKER_USERNAME/library-server:latest
echo -e "${GREEN}✅ Server image (latest) pushed${NC}"
echo ""

echo -e "${YELLOW}Pushing client image ($IMAGE_TAG)...${NC}"
docker push $DOCKER_USERNAME/library-client:$IMAGE_TAG
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}❌ Failed to push client image${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Client image ($IMAGE_TAG) pushed${NC}"
echo ""

echo -e "${YELLOW}Pushing client image (latest)...${NC}"
docker push $DOCKER_USERNAME/library-client:latest
echo -e "${GREEN}✅ Client image (latest) pushed${NC}"
echo ""

# Summary
echo -e "${BLUE}======================================${NC}"
echo -e "${GREEN}✅ All images pushed successfully!${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""
echo -e "${BLUE}Your Docker Hub repositories:${NC}"
echo -e "${GREEN}📦 Server: https://hub.docker.com/r/$DOCKER_USERNAME/library-server${NC}"
echo -e "${GREEN}📦 Client: https://hub.docker.com/r/$DOCKER_USERNAME/library-client${NC}"
echo ""
echo -e "${BLUE}You can now pull and run these images with:${NC}"
echo -e "${YELLOW}docker pull $DOCKER_USERNAME/library-server:$IMAGE_TAG${NC}"
echo -e "${YELLOW}docker pull $DOCKER_USERNAME/library-client:$IMAGE_TAG${NC}"
echo ""
