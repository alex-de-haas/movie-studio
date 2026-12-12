FROM node:24-bookworm-slim AS build
WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --ignore-scripts
COPY index.html *.config.* tsconfig.json ./
COPY public/ public/
COPY docs/design/ docs/design/
COPY src/ src/
RUN npm run build && npm prune --omit=dev --no-audit --no-fund --ignore-scripts

FROM node:24-bookworm-slim
LABEL org.opencontainers.image.source="https://github.com/alex-de-haas/movie-studio"
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4173 MOVIE_STUDIO_REQUIRE_HOSTY=1
WORKDIR /app
COPY --from=build /workspace/dist/ dist/
COPY --from=build /workspace/node_modules/ node_modules/
COPY package.json ./
COPY server/ server/
COPY src/persistence/schema.ts src/persistence/saveContract.ts src/persistence/
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 4173
CMD ["node", "server/server.mjs"]
