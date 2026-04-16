# SSH Terminal

A browser-based SSH terminal. Open the website, enter host + credentials, and you get a full interactive shell — no local terminal app required.

## How it works

```
browser  <--WebSocket-->  Node.js server  <--SSH-->  remote host
  xterm.js                ws + ssh2
```

The browser can't speak SSH directly, so this app runs a small Node.js server that:

1. Serves the static web UI (`public/`).
2. Accepts a WebSocket connection from the browser at `/ws`.
3. Opens an SSH session to the host the user requested (via the `ssh2` library).
4. Pipes data in both directions, including terminal resize events.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
# 1. install deps (this also copies xterm.js into public/vendor)
npm install

# 2. copy the example env file and edit as needed
cp .env.example .env

# 3. start the server
npm start

# 4. open the UI
open http://localhost:3000
```

Fill in Host / Port / Username / Password and click **Connect**.

## Configuration

All configuration is via environment variables. See [`.env.example`](.env.example).

| Variable              | Default     | Meaning                                                        |
|-----------------------|-------------|----------------------------------------------------------------|
| `PORT`                | `3000`      | Web server port                                                |
| `HOST`                | `0.0.0.0`   | Bind address (use `127.0.0.1` to restrict to localhost)        |
| `ALLOWED_HOSTS`       | *(empty)*   | Comma-separated allow list of SSH hosts. Empty = allow any.    |
| `MAX_SESSIONS_PER_IP` | `5`         | Max concurrent SSH sessions per client IP                      |
| `SSH_READY_TIMEOUT`   | `20000`     | ms to wait for the SSH handshake before giving up              |

## Project layout

```
ssh-terminal/
├── server.js              # Express + WebSocket + ssh2 relay
├── public/
│   ├── index.html         # Connect form + terminal pane
│   ├── style.css
│   ├── app.js             # xterm.js client + WebSocket glue
│   └── vendor/            # xterm.js (copied from node_modules on install)
├── scripts/
│   └── copy-vendor.js     # Postinstall: copies xterm assets into public/vendor
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## Production deployment

You should **always** put this behind HTTPS + WSS. Passwords travel over the WebSocket from the browser, so the transport must be encrypted.

### Option A: Docker Compose + reverse proxy (recommended)

`docker-compose.yml` only binds to `127.0.0.1:3000`. Put a reverse proxy (Caddy / nginx / Traefik) in front for TLS termination.

```bash
# set an allow list if you only want users to reach specific hosts
echo 'ALLOWED_HOSTS=db.internal,bastion.internal' > .env

docker compose up -d --build
docker compose logs -f
```

**Caddy example** (auto-HTTPS from Let's Encrypt):

```caddyfile
ssh.example.com {
    reverse_proxy 127.0.0.1:3000
}
```

Caddy automatically upgrades WebSocket connections, so no extra config is needed. `wss://ssh.example.com/ws` will work out of the box.

**nginx example**:

```nginx
server {
    listen 443 ssl http2;
    server_name ssh.example.com;

    ssl_certificate     /etc/letsencrypt/live/ssh.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ssh.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket upgrade
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # SSH sessions are long-lived
        proxy_read_timeout 1h;
        proxy_send_timeout 1h;
    }
}
```

### Option B: systemd on a VM

```ini
# /etc/systemd/system/ssh-terminal.service
[Unit]
Description=SSH Terminal
After=network.target

[Service]
Type=simple
User=ssh-terminal
WorkingDirectory=/opt/ssh-terminal
EnvironmentFile=/opt/ssh-terminal/.env
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/opt/ssh-terminal

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now ssh-terminal
```

Then point a reverse proxy at `127.0.0.1:3000` as above.

## Security notes

This is a powerful tool — anyone who can reach the web UI can use your server to open outbound SSH connections. Treat it accordingly:

- **Always deploy behind HTTPS/WSS.** Passwords are sent over the WebSocket.
- **Put it behind authentication.** The app itself has no login. In production, front it with:
  - an OAuth/OIDC proxy (oauth2-proxy, Cloudflare Access, Tailscale Serve, etc.), or
  - HTTP Basic Auth at the reverse proxy, or
  - a VPN / private network.
- **Use `ALLOWED_HOSTS`** to restrict which SSH servers users can reach from the UI.
- **Prefer key-based auth on the target servers** and disable password auth where possible. This app currently collects passwords in the UI because that was the requirement; it would be straightforward to extend `server.js` to accept a `privateKey` field and pass it to `ssh2`'s `connect()`.
- **Host key verification** is not enforced by default. For a hardened deployment, set a `hostVerifier` callback in `server.js` that checks the server's host key fingerprint against a pinned list.
- **Rate limit** the reverse proxy (e.g. nginx `limit_req`) if you expose this on the public internet.
- **Logging**: the app does not log passwords, but it does log connect errors. Review `docker compose logs` before sharing them.

## Development

```bash
npm run dev    # starts with --watch so changes to server.js auto-reload
```

Edit `public/app.js` and reload the page to iterate on the client.

## License

MIT
