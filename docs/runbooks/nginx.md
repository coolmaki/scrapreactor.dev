# nginx self-hosted deployment

Deploy scrapreactor.dev to your own machine behind nginx. Assumes a
Debian/Ubuntu or similar system.

## Build

```bash
npm ci
npm run build       # outputs to dist/
```

Copy `dist/` to wherever you serve static files — this guide uses
`/var/www/scrapreactor.dev/`.

## nginx configuration

```nginx
# /etc/nginx/sites-available/scrapreactor.dev

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name scrapreactor.dev www.scrapreactor.dev;

    # Let's Encrypt ACME challenge
    location /.well-known/acme-challenge/ {
        root /var/www/letsencrypt;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name scrapreactor.dev www.scrapreactor.dev;

    root /var/www/scrapreactor.dev;
    index index.html;

    # SSL (use certbot to manage these)
    ssl_certificate     /etc/letsencrypt/live/scrapreactor.dev/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/scrapreactor.dev/privkey.pem;

    # Required by @sqlite.org/sqlite-wasm for OPFS
    add_header Cross-Origin-Opener-Policy   "same-origin"  always;
    add_header Cross-Origin-Embedder-Policy "require-corp"  always;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options      "nosniff"        always;
    add_header Referrer-Policy             "strict-origin-when-cross-origin" always;

    # gzip
    gzip on;
    gzip_types text/css application/javascript text/html application/json;
    gzip_min_length 256;

    # Cache: hashed assets can live forever; index.html must be checked every visit
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /icons/ {
        expires 30d;
    }

    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache";
    }

    # No access to dotfiles
    location ~ /\. {
        deny all;
    }
}
```

## SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d scrapreactor.dev -d www.scrapreactor.dev
sudo systemctl enable certbot.timer   # auto-renewal
```

## Deploy

```bash
# Build and copy
npm ci && npm run build
sudo rsync -a --delete dist/ /var/www/scrapreactor.dev/
sudo nginx -t && sudo systemctl reload nginx
```

## Verify

```bash
# Check headers
curl -sI https://scrapreactor.dev/index.html | grep -i cross-origin
# Should print:
# cross-origin-opener-policy: same-origin
# cross-origin-embedder-policy: require-corp
```
