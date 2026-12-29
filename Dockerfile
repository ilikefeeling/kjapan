FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node dist ./dist
COPY --chown=node:node dist-server ./dist-server

USER node

EXPOSE 3000

CMD ["node", "dist-server/server.cjs"]
