#!/usr/bin/env bash
# Stagejacht: automatische uitrol. Staat op de server als /usr/local/sbin/stagejacht-deploy en wordt ALLEEN aangeroepen door de
# GitHub-actie (.github/workflows/deploy.yml), via een SSH-sleutel die in /root/.ssh/authorized_keys vastzit op dit script
# (command="...",restrict). Het enige wat de actie meestuurt is een commit-sha (komt binnen als SSH_ORIGINAL_COMMAND).
#
# Stappen:
#   1. controleren: 40-teken sha, staat op origin/main
#   2. bouwen in een aparte map (de live site blijft draaien; mislukt het bouwen, dan verandert er niets)
#   3. back-up: database (pg_dump) + huidige code
#   4. database-schema bijwerken (db/schema.sql, veilig om opnieuw te draaien)
#   5. code vervangen (.env.local, data/ en docker-compose.yml blijven), pm2 herstarten
#   6. gezondheidscontrole; mislukt die, dan automatisch terug naar de vorige code (database blijft zoals hij is)
#
# Dit script wordt NIET automatisch bijgewerkt vanuit de repository: na een wijziging opnieuw installeren met
#   install -m 750 -o root -g root deploy/stagejacht-deploy.sh /usr/local/sbin/stagejacht-deploy
set -euo pipefail
umask 022

LIVE=/opt/stagejacht
WORK=/opt/stagejacht-releases
BUILD="$WORK/build"
PREV="$WORK/previous"
BACKUPS=/var/backups/stagejacht
LOG=/var/log/stagejacht-deploy.log
PM2_NAME=stagejacht
DB_CONTAINER=stagejacht-db-1
HEALTH_URL=http://127.0.0.1:3000/
export HOME=/root PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

SHA="${SSH_ORIGINAL_COMMAND:-${1:-}}"
log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }
[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || { echo "Ongeldige aanroep: verwacht een volledige commit-sha (40 tekens)." >&2; exit 2; }

exec 9>/var/lock/stagejacht-deploy.lock
flock -n 9 || { echo "Er loopt al een uitrol." >&2; exit 3; }

# Bestanden en mappen die alleen op de server horen en nooit door een uitrol worden aangeraakt.
KEEP=(--exclude=/.git/ --exclude=/.env.local --exclude=/.env --exclude=/data/ --exclude=/docker-compose.yml)

log "Start uitrol $SHA"

# 1. Controleren
git -C "$LIVE" fetch --quiet origin main
git -C "$LIVE" cat-file -e "$SHA^{commit}" 2>/dev/null || { log "FOUT: commit $SHA bestaat niet op GitHub."; exit 4; }
git -C "$LIVE" merge-base --is-ancestor "$SHA" origin/main || { log "FOUT: $SHA staat niet op main. Afgebroken."; exit 4; }
[ -f "$LIVE/.env.local" ] || { log "FOUT: $LIVE/.env.local ontbreekt."; exit 4; }

# 2. Bouwen in een aparte map
mkdir -p "$WORK" "$BACKUPS"; chmod 700 "$WORK" "$BACKUPS"
rm -rf "$BUILD"; mkdir -p "$BUILD"
git -C "$LIVE" archive "$SHA" | tar -x -C "$BUILD"
cp "$LIVE/.env.local" "$BUILD/.env.local"   # NEXT_PUBLIC_*-waarden worden tijdens het bouwen ingebakken
chmod 600 "$BUILD/.env.local"
log "Bouwen..."
if ! ( cd "$BUILD" && npm ci --no-audit --no-fund >>"$LOG" 2>&1 && npm run build >>"$LOG" 2>&1 ); then
  log "FOUT: bouwen mislukt. De live site is NIET gewijzigd. Zie $LOG."
  rm -rf "$BUILD"; exit 5
fi
rm -f "$BUILD/.env.local"
[ -f "$BUILD/.next/BUILD_ID" ] || { log "FOUT: geen .next/BUILD_ID na het bouwen."; rm -rf "$BUILD"; exit 5; }

# 3. Back-up van database en huidige code
TS="$(date +%Y%m%d-%H%M%S)"
docker exec "$DB_CONTAINER" pg_dump -U stagejacht stagejacht | gzip > "$BACKUPS/pre-deploy-$TS-${SHA:0:8}.sql.gz"
chmod 600 "$BACKUPS/pre-deploy-$TS-${SHA:0:8}.sql.gz"
ls -1t "$BACKUPS"/pre-deploy-*.sql.gz 2>/dev/null | tail -n +11 | xargs -r rm -f   # hoogstens 10 bewaren
# Nooit langer dan 14 dagen (zo staat het in de privacyverklaring, zie BACKUP_DAGEN in lib/juridisch.js).
# Op de server ruimt daarnaast een dagelijkse cron-regel op, ook als er een tijd niet wordt uitgerold.
find "$BACKUPS" -maxdepth 1 -name 'pre-deploy-*.sql.gz' -mtime +13 -delete
OLD_SHA="$(git -C "$LIVE" rev-parse HEAD)"
rm -rf "$PREV"; mkdir -p "$PREV"
rsync -a "${KEEP[@]}" "$LIVE/" "$PREV/"
log "Back-up gemaakt (database + code van $OLD_SHA)."

# 4. Database-schema bijwerken (idempotent)
if ! ( cd "$LIVE" && node "$BUILD/scripts/db-init.mjs" >>"$LOG" 2>&1 ); then
  log "FOUT: database-schema bijwerken mislukt. Code NIET gewijzigd."; rm -rf "$BUILD"; exit 6
fi
# db-init.mjs leest db/schema.sql naast zichzelf (uit de nieuwe versie) en .env.local uit de huidige map.

rollback() {
  log "FOUT: vervangen of gezondheidscontrole mislukt. Terug naar $OLD_SHA."
  trap - ERR
  rsync -a --delete "${KEEP[@]}" "$PREV/" "$LIVE/"
  git -C "$LIVE" reset --quiet --mixed "$OLD_SHA" || true
  pm2 restart "$PM2_NAME" >/dev/null 2>&1 || true
  log "Terugdraaien klaar (database niet teruggedraaid; back-up: $BACKUPS/pre-deploy-$TS-${SHA:0:8}.sql.gz)."
  exit 7
}

# 5. Code vervangen en herstarten (elke fout vanaf hier draait automatisch terug)
trap rollback ERR
rsync -a --delete "${KEEP[@]}" "$BUILD/" "$LIVE/"
git -C "$LIVE" reset --quiet --mixed "$SHA"   # git-status klopt weer met de live code; werkbestanden blijven zoals rsync ze zette
chmod -R go-w "$LIVE"; chmod 600 "$LIVE/.env.local"
pm2 restart "$PM2_NAME" >/dev/null

# 6. Gezondheidscontrole (maximaal 60 seconden)
ok=""
for _ in $(seq 1 20); do
  sleep 3
  code="$(curl -s -o /dev/null -m 10 -w '%{http_code}' -H 'Host: stagejacht.nl' "$HEALTH_URL" || echo 000)"
  if [ "$code" = 200 ]; then ok=1; break; fi
done
[ -n "$ok" ] || rollback
trap - ERR

rm -rf "$BUILD"
log "Uitrol klaar: $SHA staat live."
