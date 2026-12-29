FROM node:22-bookworm
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js engine.js ./
EXPOSE 8080
CMD ["node","--no-node-snapshot","server.js"]
