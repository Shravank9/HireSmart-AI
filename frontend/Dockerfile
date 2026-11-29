# =============================================================================
# HireSmart AI — React Frontend Dockerfile
# Multi-stage: Node 20 build → Nginx alpine serve
# Used for Docker Compose local testing (production deploys on Vercel)
# =============================================================================

# Stage 1: Build React app with Vite
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci --frozen-lockfile

COPY . .
# Build with Docker backend URL (overridden per environment)
ARG VITE_API_URL=http://localhost:8080/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine AS serve
WORKDIR /usr/share/nginx/html

# Copy built assets
COPY --from=build /app/dist .

# Nginx config: SPA routing (all routes → index.html)
RUN printf 'server {\n\
    listen 80;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    gzip on;\n\
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;\n\
    location / {\n\
        try_files $uri $uri/ /index.html;\n\
    }\n\
    location /api/ {\n\
        proxy_pass http://backend:8080/api/;\n\
        proxy_set_header Host $host;\n\
        proxy_set_header X-Real-IP $remote_addr;\n\
    }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
