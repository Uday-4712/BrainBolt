#!/bin/sh
# Fix volume permissions so node user can write /app/data (e.g. brainbolt.db)
set -e
if [ -d /app/data ]; then
  chown -R node:node /app/data
fi
exec su-exec node "$@"
