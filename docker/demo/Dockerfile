# Demo-Image: Postgres, Laravel und Next.js in einem Container.
# Bewusst nur für die Demo: Die Daten sind Wegwerfdaten und werden bei jedem Start neu angelegt.
# Von außen ist nur Next.js erreichbar; Laravel lauscht auf 127.0.0.1, Postgres nur auf einem Unix-Socket.

FROM node:24-alpine AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ENV NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1 API_URL=http://127.0.0.1:8000
RUN npm run build

# Mit Dev-Paketen: die Demo-Tiere entstehen über Factories (Faker)
FROM node:24-alpine AS vendor
RUN apk add --no-cache composer
WORKDIR /build
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-interaction --no-progress --no-scripts --no-autoloader --ignore-platform-reqs
COPY backend/ ./
RUN composer dump-autoload --optimize --no-scripts --ignore-platform-reqs \
    && rm -rf vendor/laravel/pint vendor/bin

FROM node:24-alpine
RUN apk add --no-cache bash tini postgresql17 \
        php84 php84-ctype php84-curl php84-dom php84-exif php84-fileinfo php84-gd php84-iconv \
        php84-mbstring php84-openssl php84-pcntl php84-pdo_pgsql php84-phar php84-posix \
        php84-session php84-simplexml php84-tokenizer php84-xml php84-xmlwriter \
    && ln -sf /usr/bin/php84 /usr/local/bin/php \
    # Gleiche Grenze wie die Validierung (Fotos bis 10 MB)
    && printf 'upload_max_filesize=10M\npost_max_size=12M\nmemory_limit=256M\nexpose_php=Off\n' > /etc/php84/conf.d/99-demo.ini

WORKDIR /app
COPY --from=vendor --chown=node:node /build backend
COPY --from=frontend --chown=node:node /build/.next/standalone frontend
COPY --from=frontend --chown=node:node /build/.next/static frontend/.next/static
COPY --from=frontend --chown=node:node /build/public frontend/public
COPY --chmod=755 docker/demo/entrypoint.sh /usr/local/bin/demo-entrypoint

ENV APP_ENV=production APP_DEBUG=false APP_FAKER_LOCALE=de_DE LOG_CHANNEL=stderr \
    DB_CONNECTION=pgsql DB_HOST=/tmp DB_PORT=5432 DB_DATABASE=tierheim DB_USERNAME=tierheim \
    FILESYSTEM_PUBLIC_URL=/storage QUEUE_CONNECTION=sync MAIL_MAILER=array \
    API_URL=http://127.0.0.1:8000 NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 DEMO_RESET_MINUTES=60

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s \
    CMD wget -q -O /dev/null "http://127.0.0.1:$PORT/" || exit 1
ENTRYPOINT ["tini", "-g", "--", "demo-entrypoint"]
