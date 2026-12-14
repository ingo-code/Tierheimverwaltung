# Live-Demo auf einem Server

Das Image aus `docker/demo/Dockerfile` enthält Postgres, Laravel und Next.js. Erreichbar ist nur Next.js auf Port 3000;
die Laravel-API und die Datenbank sind von außen nicht ansprechbar.

```bash
docker build -f docker/demo/Dockerfile -t <docker-hub-name>/tierheim-demo:latest .
docker push <docker-hub-name>/tierheim-demo:latest
```

Auf dem Server als Compose-Service hinter dem Reverse-Proxy (HTTPS übernimmt der Proxy):

```yaml
  tierheim-demo:
    image: <docker-hub-name>/tierheim-demo:latest
    restart: unless-stopped
    environment:
      - DEMO_RESET_MINUTES=60
    mem_limit: 768m
    pids_limit: 256
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
```

Der Proxy leitet die Subdomain an `tierheim-demo:3000` weiter. Uploads bis 11 MB müssen erlaubt sein
(nginx: `client_max_body_size 12m`).

Der Proxy muss `X-Real-IP` auf die echte Besucher-Adresse setzen (Nginx Proxy Manager macht das von selbst) –
sonst greift das Limit pro Besucher:in nicht.

## Aktualisieren

Die Live-Demo läuft als einzelner Container `tierheim_demo` (ohne Compose) im Netzwerk des Proxys. Name und Netzwerk
müssen gleich bleiben, sonst findet der Proxy sie nicht. Nach `docker push` auf dem Server:

```bash
docker pull <docker-hub-name>/tierheim-demo:latest
docker stop tierheim_demo && docker rename tierheim_demo tierheim_demo_alt
docker run -d --name tierheim_demo --network npm-network --restart unless-stopped \
  --memory 768m --pids-limit 256 --cap-drop ALL --security-opt no-new-privileges:true \
  -e DEMO_RESET_MINUTES=60 <docker-hub-name>/tierheim-demo:latest
```

Läuft die neue Version, `docker rm tierheim_demo_alt`. Sonst zurück: `docker rm -f tierheim_demo`,
`docker rename tierheim_demo_alt tierheim_demo`, `docker start tierheim_demo`.

## Was man wissen sollte

- **Besucher:innen sind Gäste:** Sie sehen Gehege und Matching und geben bei Interesse Name und E-Mail an.
  Diese Angaben sieht jede Person mit Personal-Passwort; beim Zurücksetzen werden sie gelöscht.
- **Personal-Rechte** gibt es nur nach Anmeldung als `mara@tierheim.test`. Das Passwort kommt aus `DEMO_STAFF_PASSWORD`;
  fehlt es, steht ein zufälliges im Log (`docker logs <container>`, Zeile „Personal-Login“).
  Wer es kennt, kann Tiere ändern, löschen und Fotos hochladen. Darum setzt sich die Demo alle `DEMO_RESET_MINUTES` Minuten zurück (Standard 60, `0` = nie) und ist dabei kurz nicht erreichbar.
- **Niemals echte Daten eintragen.** Beim Start und bei jedem Zurücksetzen wird alles gelöscht.
- Mails werden nicht verschickt (`MAIL_MAILER=array`).
