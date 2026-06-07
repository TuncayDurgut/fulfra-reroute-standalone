#!/bin/sh
set -e

# Railway provides PORT dynamically; default to 3000
export PORT="${PORT:-3000}"

echo "=== Fulfra Frontend ==="
echo "Starting nginx on port $PORT"

# IMPORTANT: Only substitute ${PORT} — leave nginx variables ($uri, $host, etc.) untouched
envsubst '${PORT}' < /etc/nginx/nginx.conf.template > /etc/nginx/conf.d/default.conf

echo "=== Generated nginx config ==="
cat /etc/nginx/conf.d/default.conf
echo "=== Starting nginx ==="

exec nginx -g 'daemon off;'
