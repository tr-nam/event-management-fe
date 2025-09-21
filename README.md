# Event Management Frontend (React 18) Docker

## Clone dự án

```bash
git clone git@github.com:tr-nam/event-management-fe.git
cd event-management-fe
git checkout develop
```

## Dockerfile

```dockerfile
# Build stage
FROM node:18 AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve bằng Nginx
FROM nginx:1.27-alpine

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## docker-compose.yml

```yaml
version: "3.9"
services:
  frontend:
    build: .
    container_name: react_app
    ports:
      - "3000:80"
    environment:
      - VITE_API_URL=http://localhost:8000/api
```

## Cài đặt và chạy với Docker

1. Xây dựng Docker image:

```bash
docker-compose build
```

2. Chạy container:

```bash
docker-compose up -d
```

3. Kiểm tra ứng dụng

* Truy cập vào `http://localhost:3000`
* Frontend sẽ gọi API theo biến môi trường `VITE_API_URL`

4. Dừng container:

```bash
docker-compose down
```

## Lưu ý

* Đảm bảo backend Laravel đang chạy và cho phép CORS từ frontend.
* Nếu cần thay đổi API URL, chỉnh biến môi trường `VITE_API_URL` trong `docker-compose.yml`.
