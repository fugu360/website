# Chatbot „Frag über Benjamin“

Der Chat auf der Website besteht aus zwei Teilen:

- **Chat-Fenster** (`src/components/ChatWidget.tsx`): Teil der normalen Website, wird mit `npm run build` gebaut.
- **Chat-Server** (`server/chat.ts`): ein kleiner Node-Server auf dem Pi. Er hält den API-Schlüssel geheim und fragt Claude. Apache leitet `/api/chat` an ihn weiter.

Der Bot kennt nur, was auf der Website steht: `src/data/homeContent.ts` (Deutsch) und `src/data/projects.ts`. Wenn du dort etwas änderst und neu baust, weiss der Bot es auch. Die SBB-Seite ist bewusst **nicht** im Wissen.

## Einmalige Einrichtung auf dem Pi

1. API-Schlüssel erstellen: https://platform.claude.com → API Keys. Unter *Billing* Guthaben aufladen und am besten ein monatliches Limit setzen.
2. Auf dem Pi:

   ```bash
   cd ~/nextapp
   git pull
   npm install
   bash deploy/install-chat.sh
   sudo nano /etc/portfolio-chat.env      # Schlüssel nach ANTHROPIC_API_KEY= einfügen
   sudo systemctl restart portfolio-chat
   curl http://127.0.0.1:3001/api/chat/health
   ```

3. Website wie gewohnt bauen und kopieren (siehe unten).

## Nach jedem Update

```bash
cd ~/nextapp && git pull && npm install && npm run build && npm run build:server \
  && sudo rm -rf /var/www/html/* && sudo cp -r dist/. /var/www/html/ \
  && sudo systemctl restart portfolio-chat && sudo systemctl reload apache2
```

## Kosten und Limits

- Modell: Claude Opus 5.5 mit tiefem Aufwand. Das Website-Wissen (rund 15 000 Tokens) wird eine Stunde lang gecacht. Eine Antwort kostet dann etwa 1 bis 2 Rappen; die erste Frage nach einer längeren Pause etwa 12 bis 15 Rappen, weil der Cache neu geschrieben wird.
- Limits im Server: höchstens 300 Antworten pro Tag insgesamt und 20 pro Besucher in 10 Minuten. Ein Gespräch hat höchstens 8 Fragen. Anpassbar in `/etc/portfolio-chat.env` (`CHAT_DAILY_LIMIT`, `CHAT_PER_IP_LIMIT`).
- Günstiger geht es mit `CHAT_MODEL=claude-haiku-5-5` in derselben Datei (etwa 40-mal billiger, Antworten etwas weniger fein).

## Prüfen und Fehlersuche

```bash
systemctl status portfolio-chat          # läuft der Server?
journalctl -u portfolio-chat -n 50       # Log: jede Antwort mit Token-Verbrauch
```

- „invalid or missing ANTHROPIC_API_KEY“ im Log: Schlüssel in `/etc/portfolio-chat.env` prüfen.
- Chat antwortet „nicht erreichbar“: Server läuft nicht oder Apache leitet nicht weiter (`sudo a2enconf portfolio-chat`, `sudo a2enmod proxy proxy_http`).
- Der Server braucht Node 18 oder neuer; empfohlen ist Node 22.

## Lokal testen

```bash
npm run build:server
ANTHROPIC_API_KEY=... npm run chat     # Server auf Port 3001
npm run dev                            # Vite leitet /api an den Server weiter
```
