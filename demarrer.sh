#!/bin/sh
# Lance le serveur D_EARTH sur un NAS ou un Linux. Il faut Node 22.5 ou plus (sur Synology : paquet Node.js v22).
cd "$(dirname "$0")" || exit 1
for n in node /var/packages/Node.js_v24/target/usr/local/bin/node /var/packages/Node.js_v22/target/usr/local/bin/node; do
  if command -v "$n" >/dev/null 2>&1 && "$n" -e 'require("node:sqlite")' 2>/dev/null; then exec "$n" serveur/principal.js "$@"; fi
done
echo "Node 22.5 ou plus introuvable. Installez le paquet Node.js, puis relancez."; exit 1
