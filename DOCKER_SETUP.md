# Docker Setup Guide

## Step 1: Start Docker Desktop

Docker Desktop is installed but needs to be started:

1. **Open Docker Desktop** (I just tried to open it for you)
2. **Wait for it to start** - Look for the whale icon 🐳 in your menu bar
3. **When it's ready** - The whale icon will stop animating and Docker will be "running"

## Step 2: Verify Docker is Running

Once Docker Desktop is running, run:
```bash
./scripts/setup-docker-db.sh
```

Or I can run it for you once Docker is started!

## Step 3: Automatic Setup

Once Docker is running, I'll:
- ✅ Start PostgreSQL container
- ✅ Configure connection string
- ✅ Push database schema
- ✅ Start the app

---

## Quick Commands

**Start Docker Desktop:**
```bash
open -a Docker
```

**Check if Docker is running:**
```bash
docker info
```

**Setup database (once Docker is running):**
```bash
./scripts/setup-docker-db.sh
```

**Or let me do it:**
Just say "Docker is running" and I'll set everything up!

