FROM node:24-slim

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ENV PORT=3001
EXPOSE 3001

CMD ["npm", "run", "voice:dev"]
