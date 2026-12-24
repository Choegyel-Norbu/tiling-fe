# syntax=docker/dockerfile:1
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_BASE_URL=/api
ARG VITE_RESTRICT_TO_AUSTRALIA=true
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_RESTRICT_TO_AUSTRALIA=$VITE_RESTRICT_TO_AUSTRALIA
RUN npm run build

FROM nginx:1.27-alpine
ENV BACKEND_URL=http://backend:8082
COPY <<'EOF' /etc/nginx/templates/default.conf.template
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
    client_max_body_size 60m;

    location /api/ {
        proxy_pass ${BACKEND_URL};
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
