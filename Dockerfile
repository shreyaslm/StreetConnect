FROM node:22.14-alpine

WORKDIR /app
COPY package.json ./
COPY server.mjs db.mjs partner.mjs geocode.mjs assistant.mjs qr.mjs test.mjs ./
COPY public ./public

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
ENV DATA_DIR=/app/data

RUN mkdir -p /app/data/uploads
EXPOSE 3000

CMD ["node", "server.mjs"]
