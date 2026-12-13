# Step 1: Pehle Frontend ko banao (Build karo)
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Step 2: Ab usko Nginx me daalo (Nginx = Gatekeeper, yaad hai na?)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]