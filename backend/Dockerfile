FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

RUN mkdir -p uploads processed

EXPOSE 5000

USER node

CMD ["node", "server.js"]
