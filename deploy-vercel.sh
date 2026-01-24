#!/bin/bash

# Vercel Deployment Script
# Run this to deploy CreatorBridge to Vercel

echo "🚀 CreatorBridge - Vercel Deployment"
echo "===================================="
echo ""

# Step 1: Login
echo "Step 1: Login to Vercel"
echo "This will open your browser for authentication..."
vercel login

# Step 2: Deploy to preview
echo ""
echo "Step 2: Deploying to preview environment..."
vercel

echo ""
echo "✅ Preview deployment complete!"
echo ""
echo "⚠️  IMPORTANT: Add environment variables before production deployment"
echo ""
echo "Run these commands to add your environment variables:"
echo ""
echo "  vercel env add NEXT_PUBLIC_SUPABASE_URL"
echo "  vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo "  vercel env add SUPABASE_SERVICE_ROLE_KEY"
echo ""
echo "Then deploy to production with:"
echo "  vercel --prod"
echo ""
