# Build stage
FROM node:22-alpine AS build
WORKDIR /src

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build
# Collect the output whatever the project is called (dist/<name>/browser)
RUN mkdir -p /app/publish && cp -r dist/*/browser/. /app/publish/

# Runtime stage
FROM nginx:alpine AS final
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/publish /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]