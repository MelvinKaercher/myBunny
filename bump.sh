#!/bin/sh
# Neue Versionsnummer setzen (vor jedem Push ausführen): index.html (Anzeige auf der Foto-Seite) und sw.js (Cache-Version).
V=$(date +%Y%m%d-%H%M)
sed -i "s/const APP_VERSION = '[^']*'/const APP_VERSION = '$V'/" index.html
sed -i "s/const CACHE = '[^']*'/const CACHE = 'mybunny-$V'/" sw.js
echo "Version $V"
