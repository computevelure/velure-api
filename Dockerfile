FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY src ./src
RUN mkdir -p /data/artifacts && chown -R node:node /data
USER node
ENV NODE_ENV=production PORT=8787 VELURE_HOST=0.0.0.0 VELURE_DATA_DIR=/data/artifacts
EXPOSE 8787
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s CMD node -e "fetch('http://127.0.0.1:8787/health').then(r=>{if(!r.ok)process.exitCode=1}).catch(()=>{process.exitCode=1})"
CMD ["node","src/cli.mjs"]
