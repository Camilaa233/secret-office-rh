# Passeio 3D pelo escritório da Dona Deôla.
FROM node:22-bookworm-slim
WORKDIR /app
ENV TZ=America/Sao_Paulo NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .
EXPOSE 3000
CMD ["node", "servidor.js"]
