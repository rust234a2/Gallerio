FROM node:22-bookworm-slim

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

RUN sed -i \
    -e "s|http://deb.debian.org/debian-security|http://mirrors.aliyun.com/debian-security|g" \
    -e "s|http://deb.debian.org/debian|http://mirrors.aliyun.com/debian|g" \
    /etc/apt/sources.list.d/debian.sources \
  && apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npm run db:generate

COPY . .
RUN npm run build
RUN mkdir -p /app/data /app/uploads

ENV HOSTNAME=0.0.0.0
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed && npm run start"]
