# Use Node.js 18 Alpine (lightweight)
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port 4000
EXPOSE 4000

# Start the server
CMD ["npm", "start"]
