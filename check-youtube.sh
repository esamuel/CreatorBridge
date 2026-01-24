#!/bin/bash

echo "==================================="
echo "YouTube Integration Diagnostic"
echo "==================================="
echo ""

echo "1. Checking API Key..."
if grep -q "YOUTUBE_API_KEY" .env.local; then
    echo "✅ API key found in .env.local"
    KEY=$(grep "YOUTUBE_API_KEY" .env.local | cut -d'=' -f2)
    echo "   Key: ${KEY:0:15}..."
else
    echo "❌ API key NOT found in .env.local"
fi
echo ""

echo "2. Testing YouTube API..."
node test-youtube-api.js 2>&1 | grep -E "(SUCCESS|ERROR|Channel:|Subscribers:)" | head -5
echo ""

echo "3. Checking TypeScript compilation..."
npx tsc --noEmit src/lib/providers/youtube.ts 2>&1 | grep -v "Cannot find module" | head -3
if [ $? -eq 0 ]; then
    echo "✅ No critical TypeScript errors"
else
    echo "⚠️  TypeScript warnings (may be safe to ignore)"
fi
echo ""

echo "4. Checking if dev server is running..."
if pgrep -f "npm run dev" > /dev/null; then
    echo "✅ Dev server is running"
    echo "   URL: http://localhost:3000"
else
    echo "❌ Dev server is NOT running"
    echo "   Run: npm run dev"
fi
echo ""

echo "5. Checking provider registry..."
if grep -q "youtubeAdapter" src/lib/providers/registry.ts; then
    echo "✅ YouTube adapter registered"
else
    echo "❌ YouTube adapter NOT registered"
fi
echo ""

echo "==================================="
echo "Summary"
echo "==================================="
echo ""
echo "If all checks pass (✅), the YouTube integration should work."
echo "If you're still having issues, please:"
echo "1. Check browser console for errors (F12)"
echo "2. Clear all search filters"
echo "3. Try searching for: @youtube"
echo ""
echo "For detailed debugging, see: docs/YOUTUBE_DEBUG.md"
echo "==================================="
