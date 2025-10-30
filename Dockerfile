# Stage: development
FROM node:20 AS development
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
# Chạy nodemon để theo dõi package.json và code
CMD ["npx", "nodemon"]


# Stage: build
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
RUN npm rebuild lightningcss --update-binary
COPY . .
RUN npm run build

# Stage: production
FROM node:20 AS production
WORKDIR /app
COPY --from=build /app/dist /app/dist
RUN npm install -g serve
EXPOSE 123
CMD ["serve", "-s", "/app/dist", "-l", "123"]
