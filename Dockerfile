# The Secret Office — amigo secreto do RH (Dona Deôla). Precisa de DATABASE_URL (a plataforma injeta) e CODIGO_ADMIN.
# As tabelas so_* são criadas sozinhas na primeira subida.
FROM node:22-bookworm-slim
WORKDIR /app
ENV TZ=America/Sao_Paulo NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .
EXPOSE 3000
CMD ["node", "servidor.js"]
