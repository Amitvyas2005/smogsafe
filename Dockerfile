# SmogSafe — Cloud Run image. No dependencies: plain Node + static files.
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY server.js ./
COPY lib ./lib
COPY public ./public
EXPOSE 8080
ENV PORT=8080
USER node
CMD ["node", "server.js"]
