# Automatisch uitrollen

Werkwijze: werk op `dev`, open een pull request `dev` → `main`. Na het mergen draait CI op `main`; slaagt die, dan wacht
de uitrol (`.github/workflows/deploy.yml`) op goedkeuring. Pas na **Review deployments → Approve** in Actions gaat hij live.
Handmatig: Actions → Deploy → Run workflow (op `main`); ook dan is goedkeuring nodig.

Beveiliging op GitHub:
- `main` is beschermd: alleen via een pull request, CI (`build`) moet geslaagd zijn en up-to-date zijn met `main`,
  geen force-push en niet verwijderen. Geldt ook voor beheerders.
- De omgeving `production` vraagt goedkeuring van AbbasCG vóór elke uitrol en staat alleen uitrol vanaf `main` toe.

## Wat er op de server gebeurt
`/usr/local/sbin/stagejacht-deploy` (kopie van `deploy/stagejacht-deploy.sh`):
1. controleert dat de commit op `main` staat;
2. bouwt in `/opt/stagejacht-releases/build` (mislukt dat, dan verandert de live site niet);
3. maakt een back-up van de database (`/var/backups/stagejacht`, laatste 10) en van de huidige code;
4. werkt het databaseschema bij (`db/schema.sql`, veilig om opnieuw te draaien);
5. zet de nieuwe code in `/opt/stagejacht` en herstart pm2 (`stagejacht`);
6. controleert of de site antwoordt; zo niet, dan gaat de code automatisch terug naar de vorige versie.

Nooit aangeraakt: `.env.local`, `data/` (cv's) en `docker-compose.yml` op de server. Log: `/var/log/stagejacht-deploy.log`.

Het script wordt niet automatisch bijgewerkt. Na een wijziging op de server:
```bash
cd /opt/stagejacht && install -m 750 -o root -g root deploy/stagejacht-deploy.sh /usr/local/sbin/stagejacht-deploy
```

## GitHub-instellingen (eenmalig)
Settings → Environments → `production` (deployment branches: alleen `main`), met deze secrets:
- `DEPLOY_SSH_KEY`: de privésleutel die op de server vastzit aan het deploy-script;
- `DEPLOY_HOST`: het IP-adres van de server;
- `DEPLOY_KNOWN_HOSTS`: de uitvoer van `ssh-keyscan -t ed25519 <host>` (vergelijk de vingerafdruk).
