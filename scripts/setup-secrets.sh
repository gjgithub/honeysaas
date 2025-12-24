#!/bin/bash

# Generate secrets for .env file

echo "Generating secrets..."

NEXTAUTH_SECRET=$(openssl rand -base64 32)
WORKER_SECRET=$(openssl rand -base64 32)

echo ""
echo "Add these to your .env file:"
echo ""
echo "NEXTAUTH_SECRET=\"$NEXTAUTH_SECRET\""
echo "WORKER_SECRET=\"$WORKER_SECRET\""
echo ""

