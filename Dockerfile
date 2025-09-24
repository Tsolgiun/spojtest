FROM node:20-bullseye

RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

ENV PORT=8080
ENV TMPDIR=/app/tmp

RUN mkdir -p /app/tmp \
  && chown node:node /app/tmp

USER node

CMD ["node", "server.js"]
