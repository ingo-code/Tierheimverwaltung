#!/usr/bin/env bash
# Startet die Demo und setzt sie alle DEMO_RESET_MINUTES Minuten auf frische Daten zurück (0 = nie).
set -euo pipefail

readonly PGDATA=/tmp/pgdata
export PGHOST=/tmp PGUSER=tierheim

APP_KEY="base64:$(head -c 32 /dev/urandom | base64)"
export APP_KEY

# Ohne Vorgabe ein zufälliges Passwort, das nur im Log des Containers steht
if [ -z "${DEMO_STAFF_PASSWORD:-}" ]; then
    DEMO_STAFF_PASSWORD="$(head -c 12 /dev/urandom | base64 | tr '+/' '-_')"
    echo "Personal-Login: mara@tierheim.test / $DEMO_STAFF_PASSWORD"
fi
export DEMO_STAFF_PASSWORD

start_postgres() {
    rm -rf "$PGDATA"
    initdb -D "$PGDATA" -U "$PGUSER" --auth=trust --encoding=UTF8 --locale=C.UTF-8 >/dev/null
    # Wegwerfdaten: kein TCP, kein fsync, wenig Speicher
    pg_ctl -D "$PGDATA" -w -l /tmp/postgres.log \
        -o "-c listen_addresses='' -c unix_socket_directories=/tmp -c fsync=off -c shared_buffers=32MB" start >/dev/null
}

artisan() { php /app/backend/artisan "$@"; }

load_demo_data() {
    dropdb --if-exists --force tierheim
    createdb tierheim
    rm -rf /app/backend/storage/app/public/* /app/backend/storage/app/private/*
    artisan migrate --seed --force --quiet
}

start_api() {
    artisan storage:link --force --quiet
    # Reicht hier: erreichbar ist der Server nur für Next.js im selben Container
    cd /app/backend/public
    PHP_CLI_SERVER_WORKERS=4 php -S 127.0.0.1:8000 \
        ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php >/dev/null &
    api_pid=$!
}

echo "Demo wird vorbereitet …"
start_postgres
start_api

while true; do
    load_demo_data

    cd /app/frontend
    # HOSTNAME setzt Docker auf die Container-ID – Next.js soll auf allen Adressen lauschen
    HOSTNAME=0.0.0.0 node server.js &
    web_pid=$!
    echo "Demo läuft auf Port $PORT."

    waiting=("$api_pid" "$web_pid")
    timer_pid=""
    if [ "$DEMO_RESET_MINUTES" -gt 0 ]; then
        sleep "$((DEMO_RESET_MINUTES * 60))" &
        timer_pid=$!
        waiting+=("$timer_pid")
    fi

    ended=""
    wait -n -p ended "${waiting[@]}" || true
    if [ -z "$timer_pid" ] || [ "$ended" != "$timer_pid" ]; then
        echo "Ein Dienst wurde unerwartet beendet." >&2
        exit 1
    fi

    echo "Demo wird zurückgesetzt …"
    kill "$web_pid"
    wait "$web_pid" || true
done
