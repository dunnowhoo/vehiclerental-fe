# STAGE 1: BUILD
FROM node:20 AS build-stage

WORKDIR /app

# Variabel yang DITERIMA saat docker build --build-arg
ARG VITE_API_URL
ARG VITE_AUTH_SERVICE_URL
ARG VITE_API_POLICY_URL

# Variabel yang DITETAPKAN di environment container
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL
ENV VITE_API_POLICY_URL=$VITE_API_POLICY_URL

# Copy package files dan instal dependensi
COPY package*.json ./
RUN npm ci

# Copy semua source code dan assets
# Ini penting agar Mercy.svg dan file lain tersedia di /app
COPY . .

# Buat file .env.production untuk Vite
# Gunakan echo untuk menimpa file dan pastikan variabel diakses saat build
RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production && \
    echo "VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL" >> .env.production && \
    echo "VITE_API_POLICY_URL=$VITE_API_POLICY_URL" >> .env.production

# Jalankan build frontend
RUN npm run build

# STAGE 2: PRODUCTION/NGINX
FROM nginx:alpine

# Hapus file default Nginx
RUN rm -rf /usr/share/nginx/html/*

# Salin hasil build dari stage 1 ke direktori Nginx
COPY --from=build-stage /app/dist /usr/share/nginx/html
# Copy konfigurasi Nginx (asumsi ada file nginx.conf di root repository)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]