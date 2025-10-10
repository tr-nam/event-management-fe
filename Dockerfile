# Stage: development (dùng Node 22)
# Stage: development
FROM node:22 AS development
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Chạy nodemon để theo dõi package.json và code
CMD ["npx", "nodemon"]


# Stage: build
FROM node:22 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage: production
FROM nginx:alpine AS production
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist ./
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
