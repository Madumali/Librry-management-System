# Use official Node.js runtime as base image
FROM node:18-alpine

# Install sqlite3
RUN apk add --no-cache sqlite

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose port
EXPOSE 5000

# Set environment variables
ENV NODE_ENV=development

# Run initDb.js first, then start the app
CMD ["sh", "-c", "node scripts/initDb.js && npm start"]

