FROM node:22-alpine
WORKDIR /app
# Copy dependency files first for better caching
COPY package*.json ./
RUN npm install --production
# Copy the rest of the application
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]