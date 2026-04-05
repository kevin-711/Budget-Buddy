FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

RUN npm prune --production

EXPOSE 4000

CMD ["sh", "-c", "npx sequelize-cli db:migrate --env production && node dist/server.js"]
