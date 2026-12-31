FROM infisical/cli:0.45.20@sha256:774eb8052e6c1ca0a527ae4666ce1e5d8e06fb5b01664631104d3d8c27a418c9 AS infisical

FROM node:26-slim AS build
WORKDIR /app
ENV CI=true
RUN npm install -g pnpm@12.26.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN DATABASE_URL=file:relleno.db \
	ORIGIN=http://localhost:3000 \
	BETTER_AUTH_SECRET=relleno-solo-para-construir \
	pnpm build

FROM node:26-slim AS deps
WORKDIR /app
ENV CI=true
RUN npm install -g pnpm@12.26.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

FROM node:26-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATABASE_URL=file:/app/datos/retfix.db
ENV INFISICAL_API_URL=https://secretos.bnex.cl \
	INFISICAL_DISABLE_UPDATE_CHECK=true \
	INFISICAL_DISABLE_TELEMETRY=1
COPY --from=infisical /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=infisical /bin/infisical /usr/local/bin/infisical
COPY --chmod=755 scripts/arrancar.sh /usr/local/bin/arrancar
WORKDIR /app
RUN install -d -o node -g node datos
COPY --from=build /app/build ./build
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
	CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["arrancar"]
