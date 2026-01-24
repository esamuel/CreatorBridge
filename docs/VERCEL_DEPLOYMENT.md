# 🚀 Vercel Deployment Guide for CreatorBridge

## ✅ Prerequisites

Your code is already pushed to GitHub at: `https://github.com/esamuel/CreatorBridge`

---

## 🎯 Deployment Steps

### **Option 1: Via Vercel Dashboard (Easiest)**

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/new
   - Sign in with GitHub

2. **Import Repository**
   - Click "Import Git Repository"
   - Select `esamuel/CreatorBridge`
   - Click "Import"

3. **Configure Project**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)

4. **Add Environment Variables** ⚠️ **IMPORTANT**
   
   Click "Environment Variables" and add these:

   ```
   NEXT_PUBLIC_SUPABASE_URL = [Your Supabase URL]
   NEXT_PUBLIC_SUPABASE_ANON_KEY = [Your Supabase Anon Key]
   SUPABASE_SERVICE_ROLE_KEY = [Your Supabase Service Role Key]
   ```

   **Where to find these values:**
   - Open your `.env.local` file
   - Copy the values (without quotes)
   - Paste into Vercel

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Your site will be live at: `https://creator-bridge-[random].vercel.app`

---

### **Option 2: Via Vercel CLI**

Once the CLI installation completes:

1. **Login to Vercel**
   ```bash
   vercel login
   ```
   - Follow the prompts to authenticate

2. **Deploy to Preview**
   ```bash
   vercel
   ```
   - Answer the setup questions:
     - Set up and deploy? **Y**
     - Which scope? Select your account
     - Link to existing project? **N**
     - Project name? **CreatorBridge** (or press Enter)
     - Directory? **./** (press Enter)
     - Override settings? **N**

3. **Add Environment Variables**
   ```bash
   # Add Supabase URL
   vercel env add NEXT_PUBLIC_SUPABASE_URL
   # Paste your Supabase URL when prompted
   # Select: Production, Preview, Development

   # Add Supabase Anon Key
   vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
   # Paste your anon key
   # Select: Production, Preview, Development

   # Add Service Role Key
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   # Paste your service role key
   # Select: Production, Preview, Development
   ```

4. **Deploy to Production**
   ```bash
   vercel --prod
   ```

---

## 🔑 Environment Variables Needed

Copy these from your `.env.local` file:

```bash
# Required
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional (if you use these features)
RAPIDAPI_KEY=your-rapidapi-key
YOUTUBE_API_KEY=your-youtube-api-key
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-key
```

---

## ✅ Post-Deployment Checklist

After deployment:

1. **Visit Your Site**
   - URL will be: `https://creator-bridge-[random].vercel.app`
   - Or your custom domain if configured

2. **Test Authentication**
   - Try logging in
   - Verify Supabase connection works

3. **Test Audit System**
   - Navigate to a report page
   - Check if Audit Tab loads
   - Try creating audit data via browser console

4. **Check API Endpoints**
   - Test: `https://your-site.vercel.app/api/influencers/search`
   - Should return data (if logged in)

5. **Monitor Build Logs**
   - Go to Vercel Dashboard → Deployments
   - Click on your deployment
   - Check "Build Logs" for any errors

---

## 🎨 Custom Domain (Optional)

1. **Go to Vercel Dashboard**
   - Select your project
   - Go to "Settings" → "Domains"

2. **Add Domain**
   - Enter your domain (e.g., `creatorbridge.com`)
   - Follow DNS configuration instructions

3. **Update DNS**
   - Add CNAME record pointing to Vercel
   - Wait for DNS propagation (5-30 minutes)

---

## 🔧 Troubleshooting

### **Build Fails**

**Check build logs:**
```bash
vercel logs [deployment-url]
```

**Common issues:**
- Missing environment variables
- TypeScript errors
- Dependency issues

**Solution:**
```bash
# Test build locally first
npm run build

# If it works locally but fails on Vercel:
# - Check environment variables are set
# - Verify Node version (should be 18+)
```

### **Environment Variables Not Working**

**Verify they're set:**
1. Go to Vercel Dashboard
2. Project Settings → Environment Variables
3. Make sure all variables are present
4. Redeploy if you added variables after initial deployment

### **API Routes Return 404**

**Solution:**
- Vercel automatically handles API routes
- Check that files are in `src/app/api/` directory
- Verify routes are exported correctly

### **Database Connection Fails**

**Check:**
1. Supabase URL is correct
2. Keys are correct (no extra spaces)
3. Supabase project is active
4. RLS policies allow access

---

## 📊 Monitoring

### **View Deployment Status**
```bash
vercel ls
```

### **View Logs**
```bash
vercel logs [deployment-url]
```

### **View Analytics**
- Go to Vercel Dashboard
- Select your project
- Click "Analytics"

---

## 🚀 Continuous Deployment

**Automatic deployments are now enabled!**

Every time you push to GitHub:
- **main branch** → Production deployment
- **other branches** → Preview deployment

**Preview URLs:**
- Each PR gets its own preview URL
- Test changes before merging

---

## 🎊 Success!

Once deployed, your CreatorBridge app will be:
- ✅ Live on the internet
- ✅ Globally distributed (CDN)
- ✅ HTTPS enabled
- ✅ Automatically scaled
- ✅ Auto-deployed on every push

**Your Audit System will work identically to localhost!**

---

## 📝 Quick Reference

```bash
# Login
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod

# View deployments
vercel ls

# View logs
vercel logs

# Add environment variable
vercel env add VARIABLE_NAME

# Pull environment variables
vercel env pull
```

---

**Need help?** Check the Vercel docs: https://vercel.com/docs
