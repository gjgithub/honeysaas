# Install PostgreSQL Locally - Step by Step

## Quick Install (Recommended)

Run this command in your terminal:

```bash
./scripts/install-postgres.sh
```

This will:
1. Install Homebrew (if needed)
2. Install PostgreSQL
3. Start PostgreSQL service
4. Create the database
5. Show you the connection string

**Note:** You'll be prompted for your password during Homebrew installation.

---

## Manual Install (If script doesn't work)

### Step 1: Install Homebrew

Open Terminal and run:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

You'll be asked for your password. This is normal and safe.

### Step 2: Add Homebrew to PATH (Apple Silicon Macs)

If you're on Apple Silicon (M1/M2/M3/M4), run:
```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```

### Step 3: Install PostgreSQL

```bash
brew install postgresql@14
```

### Step 4: Start PostgreSQL

```bash
brew services start postgresql@14
```

### Step 5: Create Database

```bash
createdb honeysaas
```

---

## Verify Installation

Check if PostgreSQL is running:
```bash
psql --version
pg_isready
```

---

## Once Installed

Just tell me "PostgreSQL is installed" and I'll:
- ✅ Configure the connection string
- ✅ Push the database schema
- ✅ Start the app!

