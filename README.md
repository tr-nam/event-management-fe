# Event Management Frontend (React 18) Docker

## Clone dự án

```bash
git clone git@github.com:tr-nam/event-management-fe.git
cd event-management-fe
git checkout develop
```

## Dockerfile

```dockerfile
# Stage 1: Build React app
FROM node:18 AS build
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve bằng Nginx
FROM nginx:alpine

# Copy file build
COPY --from=build /app/dist /usr/share/nginx/html

# Copy cấu hình Nginx SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

## docker-compose.yml

```yaml
version: "3.9"
services:
  app:
    build: .
    container_name: react_app
    ports:
      - "3000:80"
```

## Cài đặt và chạy với Docker

1. Build image và khởi chạy container:

```bash
docker-compose up --build
```

2. Copy file `.env.example`:

```bash
cp .env.example .env
```

3. Kiểm tra ứng dụng

* Truy cập vào `http://localhost:3000`
* Frontend sẽ gọi API theo biến môi trường `VITE_API_URL`


## Lưu ý

* Đảm bảo backend Laravel đang chạy và cho phép CORS từ frontend.
* Nếu cần thay đổi API URL, chỉnh biến môi trường `VITE_API_URL` trong `docker-compose.yml`.
