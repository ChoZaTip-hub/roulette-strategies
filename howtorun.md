# How to Run RouletteStrat Premium on Ubuntu Server

## Prerequisites

- Ubuntu 20.04 / 22.04 / 24.04 LTS
- Root or sudo access

---

## Step 1: Update System

```bash
sudo apt update && sudo apt upgrade -y
```

## Step 2: Install Node.js 20

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify installation:

```bash
node --version   # Should show v20.x.x
npm --version    # Should show 10.x.x
```

## Step 3: Install PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
```

Start and enable PostgreSQL:

```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Step 4: Create Database and User

```bash
sudo -u postgres psql
```

Inside the PostgreSQL prompt, run:

```sql
CREATE USER roulette WITH PASSWORD 'your_strong_password_here';
CREATE DATABASE roulettedb OWNER roulette;
GRANT ALL PRIVILEGES ON DATABASE roulettedb TO roulette;
\q
```

## Step 5: Upload Project Files

Upload the project files to your server. For example using `scp`:

```bash
scp -r ./your-project-folder user@your-server-ip:/home/user/roulette-app
```

Or clone from your repository:

```bash
cd /home/user
git clone https://your-repo-url.git roulette-app
```

## Step 6: Import Database (Optional)

If you have the `database_export.zip` file:

```bash
cd /home/user/roulette-app
sudo apt install -y unzip
unzip database_export.zip
sudo -u postgres psql roulettedb < database_export.sql
```

## Step 7: Install Dependencies

```bash
cd /home/user/roulette-app
npm install
```

## Step 8: Set Environment Variables

Create a `.env` file in the project root:

```bash
nano .env
```

Add the following content:

```env
DATABASE_URL=postgresql://roulette:your_strong_password_here@localhost:5432/roulettedb
SESSION_SECRET=generate_a_random_secret_string_here
NODE_ENV=production
PORT=5000
```

To generate a random session secret:

```bash
openssl rand -hex 32
```

Copy the output and paste it as the `SESSION_SECRET` value.

## Step 9: Push Database Schema

If you did NOT import the database in Step 6, push the schema:

```bash
npx drizzle-kit push
```

This will create all the required tables. The app will seed default data (admin and demo accounts) on first run.

## Step 10: Build the Application

```bash
npm run build
```

## Step 11: Run the Application

### Option A: Run Directly

```bash
npm start
```

The app will be available at `http://your-server-ip:5000`

### Option B: Run with PM2 (Recommended for Production)

Install PM2:

```bash
sudo npm install -g pm2
```

Start the application:

```bash
pm2 start npm --name "roulette-app" -- start
```

Make PM2 start on boot:

```bash
pm2 startup
pm2 save
```

Useful PM2 commands:

```bash
pm2 status              # Check app status
pm2 logs roulette-app   # View logs
pm2 restart roulette-app # Restart the app
pm2 stop roulette-app   # Stop the app
```

## Step 12: Set Up Nginx Reverse Proxy (Optional)

Install Nginx:

```bash
sudo apt install -y nginx
```

Create a site configuration:

```bash
sudo nano /etc/nginx/sites-available/roulette
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/roulette /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

## Step 13: Add SSL with Let's Encrypt (Optional)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

Certbot will automatically configure SSL and set up auto-renewal.

---

## Default Accounts

After running the app for the first time, these accounts are created automatically:

| Role  | Email               | Password |
|-------|---------------------|----------|
| Admin | admin@roulette.com  | Admin123 |
| Demo  | demo@roulette.com   | Demo123  |

**Important:** Change these passwords after your first login.

---

## Firewall Setup

Allow required ports:

```bash
sudo ufw allow 22      # SSH
sudo ufw allow 80      # HTTP
sudo ufw allow 443     # HTTPS
sudo ufw enable
```

---

## Troubleshooting

**App won't start:**
- Check that `DATABASE_URL` in `.env` is correct
- Make sure PostgreSQL is running: `sudo systemctl status postgresql`
- Check logs: `pm2 logs roulette-app` or check terminal output

**Database connection refused:**
- Verify PostgreSQL is listening: `sudo netstat -tlnp | grep 5432`
- Check pg_hba.conf allows local connections: `sudo nano /etc/postgresql/*/main/pg_hba.conf`

**Port 5000 already in use:**
- Find what is using it: `sudo lsof -i :5000`
- Change the `PORT` value in `.env` to another port (e.g., 3000)

**Permission errors:**
- Make sure the project folder is owned by your user: `sudo chown -R $USER:$USER /home/user/roulette-app`
