# Docker Setup Guide

## Files Created

The following Docker configuration files have been created:

1. **server/Dockerfile** - Docker image for Node.js backend
2. **server/.dockerignore** - Files to exclude from server image
3. **client/Dockerfile** - Multi-stage Docker image for React frontend
4. **client/.dockerignore** - Files to exclude from client image
5. **client/nginx.conf** - Nginx configuration for serving React app
6. **docker-compose.yml** - Orchestration file for all services
7. **.dockerignore** - Root level ignore file

## Quick Start

### Prerequisites
- Docker installed
- Docker Compose installed

### Build and Run All Services

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up

# Or start in background
docker-compose up -d
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: localhost:3306

## Services

### 1. Database (MySQL)
- Container: `library-db`
- Port: 3306
- User: `library_user`
- Password: `library_password`
- Database: `library_management`

### 2. Server (Node.js)
- Container: `library-server`
- Port: 5000
- Environment: Development mode
- Auto-reload enabled via volumes

### 3. Client (React + Nginx)
- Container: `library-client`
- Port: 3000
- Serves built React application

## Common Commands

```bash
# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f server
docker-compose logs -f client
docker-compose logs -f db

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Restart a specific service
docker-compose restart server

# Execute command in container
docker-compose exec server npm run init-db

# Scale services (if applicable)
docker-compose up -d --scale client=2
```

## Environment Variables

The following environment variables are used:

**Server (.env.docker)**
- `DB_HOST` - Database host (default: db)
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `JWT_SECRET` - JWT secret key
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (default: development)

**Client (environment variables in docker-compose.yml)**
- `REACT_APP_API_URL` - API base URL

## Production Deployment

For production, make the following changes:

1. Update `NODE_ENV` to `production` in docker-compose.yml
2. Change `JWT_SECRET` to a strong secret key
3. Update database credentials
4. Remove volume mounts from services
5. Use health checks and resource limits
6. Configure proper logging

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs <service_name>

# Rebuild without cache
docker-compose build --no-cache
```

### Database connection issues
```bash
# Ensure database is healthy
docker-compose ps

# Check database logs
docker-compose logs db
```

### Port conflicts
Change ports in `docker-compose.yml` if ports 3000, 5000, or 3306 are already in use.

## Additional Notes

- Database initialization happens automatically on first run
- Hot-reload is enabled for both client and server during development
- API requests from client to server are proxied through nginx
- All services are connected on the `library-network` bridge network
