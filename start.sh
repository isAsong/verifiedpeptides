#!/bin/bash
# verifiedpeptides.vip — Next.js on patched Node, loopback only (nginx proxies 127.0.0.1:3000)
cd /www/wwwroot/web/verifiedpeptides || exit 1
export PATH=/www/server/nodejs/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin
export HOME=/home/www
export NODE_ENV=production
exec /www/server/nodejs/v24.22.1/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
