# Use Node.js 20 Alpine (lightweight)
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port 5173 (Vite dev server)
EXPOSE 5173

# Start Vite dev server with --host flag to allow external access
CMD ["npm", "run", "dev", "--", "--host"]
