# VPS Deployment

This guide deploys Gallerio on a Linux VPS with Docker Compose, SQLite, local uploads, and an Nginx reverse proxy.

## 1. Server Prerequisites

Use Ubuntu 22.04 or 24.04.

```bash
sudo apt update
sudo apt install -y git nginx ca-certificates curl
```

Install Docker:

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

Log out and back in so the Docker group takes effect, then check:

```bash
docker --version
docker compose version
```

## 2. Upload The Project

Clone the repository to the server:

```bash
sudo mkdir -p /var/www
sudo chown -R $USER:$USER /var/www
cd /var/www
git clone YOUR_REPOSITORY_URL gallerio
cd gallerio
```

If you are uploading a ZIP instead, unpack it to `/var/www/gallerio`.

## 3. Configure Production Environment

Create the production environment file:

```bash
cp .env.production.example .env.production
nano .env.production
```

Use real values:

```env
DATABASE_URL="file:/app/data/prod.db"
UPLOAD_DIR="/app/uploads"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="replace-with-a-strong-password"
SESSION_SECRET="replace-with-at-least-32-random-characters"
```

Create persistent host directories:

```bash
mkdir -p data uploads
```

## 4. Start The App

Build and start the container:

```bash
docker compose up -d --build
```

Check logs:

```bash
docker compose logs -f gallerio
```

The app listens on the server at `http://127.0.0.1:3000`.

## 5. Configure Nginx

Create an Nginx site:

```bash
sudo nano /etc/nginx/sites-available/gallerio
```

Use this config, replacing `example.com` with your domain:

```nginx
server {
    listen 80;
    server_name example.com;

    client_max_body_size 120M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/gallerio /etc/nginx/sites-enabled/gallerio
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Enable HTTPS

Install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com
```

After that, public pages use:

- Participant submission: `https://example.com/submit`
- Public gallery: `https://example.com/gallery`
- Selected works: `https://example.com/selected`
- Administrator login: `https://example.com/admin/login`

## 7. Update The App

Pull new code and rebuild:

```bash
cd /var/www/gallerio
git pull
docker compose up -d --build
```

Database migrations and administrator seeding run automatically when the container starts.

## 8. Backup

Back up these paths before upgrades or server migration:

```bash
tar -czf gallerio-backup-$(date +%Y%m%d).tar.gz data uploads .env.production
```

The SQLite database is stored in `data/prod.db`. Uploaded photos are stored in `uploads/`.
