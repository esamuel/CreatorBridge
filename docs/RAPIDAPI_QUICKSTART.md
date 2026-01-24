# RapidAPI Instagram - Quick Start Guide

## 🚀 Setup (5 minutes)

### Step 1: Get Your API Key

1. Go to **https://rapidapi.com/hub**
2. Sign up for a free account
3. Search for **"Instagram Scraper API"** or **"Instagram Data API"**
4. Subscribe to the **FREE tier** (100 requests/month)
5. Copy your **X-RapidAPI-Key** from the dashboard

### Step 2: Add to Environment

Add this to your `.env.local` file:

```bash
# RapidAPI Instagram
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_INSTAGRAM_HOST=instagram-scraper-api2.p.rapidapi.com
```

### Step 3: Create Data Source

The system will automatically create a RapidAPI data source when you first search.

Or create it manually:

```bash
# In Supabase SQL Editor
INSERT INTO data_sources (provider, name, platform, status)
VALUES ('rapidapi_instagram', 'RapidAPI Instagram', 'instagram', 'active');
```

### Step 4: Test It!

1. Go to `/app/search`
2. Search for `@instagram` or `#fashion`
3. You should see **real Instagram data**! 🎉

---

## 📊 What You Get

### ✅ Real Data Included:
- Full profile information
- Follower/following counts
- Post count
- Bio and profile picture
- Verified status
- Business account info
- Contact email (if public)
- Website URL
- Recent posts (last 20)
- **Calculated engagement rate** (from real posts)
- **Average likes and comments**
- **Auto-detected niches** (from bio)

### ❌ Not Included (requires paid platforms):
- Audience demographics (age, gender, location)
- Fake follower detection
- Historical growth data
- Brand affinity analysis

---

## 💰 Pricing

| Tier | Cost | Requests/Month | Best For |
|------|------|----------------|----------|
| **Free** | $0 | 100 | Testing |
| **Basic** | $10 | 1,000 | MVP/Early Stage |
| **Pro** | $30 | 10,000 | Growing Business |
| **Ultra** | $100 | 100,000 | Scale |

**Cost per profile**: $0.01 (Basic) vs $0.60 (Modash) = **60x cheaper!**

---

## 🔍 Search Examples

### Username Search
```
@cristiano
@kyliejenner
@therock
```

### Hashtag Search
```
#fashion
#travel
#fitness
#beauty
```

### Keyword Search
```
fashion blogger
fitness coach
travel photographer
```

---

## ⚡ Performance

- **Response time**: 1-3 seconds per profile
- **Rate limit**: Based on your tier
- **Concurrent requests**: Up to 5 simultaneous
- **Data freshness**: Real-time (scraped on demand)

---

## 🛠️ Troubleshooting

### Error: "RAPIDAPI_KEY environment variable is not set"
**Solution**: Add your API key to `.env.local`

### Error: "Rate limit exceeded"
**Solution**: Upgrade your RapidAPI plan or wait for reset

### Error: "Profile not found"
**Solution**: 
- Check username spelling
- Account might be private
- Account might be deleted

### No results for hashtag search
**Solution**: 
- Try a more popular hashtag
- Some hashtags may be restricted
- Use keyword search instead

---

## 📈 Upgrade Path

### Month 1-2: Free Tier
- 100 requests/month
- Test the integration
- Validate data quality

### Month 3-6: Basic ($10/mo)
- 1,000 requests/month
- ~30 searches per day
- Perfect for MVP

### Month 6+: Pro ($30/mo)
- 10,000 requests/month
- ~300 searches per day
- Scale your user base

### Future: Add Modash
- When you need audience demographics
- When fraud detection becomes critical
- When you have budget ($299/mo)

---

## 🎯 Best Practices

1. **Cache aggressively**: Store profiles in your database
2. **Rate limit wisely**: Don't waste requests on duplicates
3. **Filter private accounts**: They won't have useful data
4. **Use batch operations**: Group searches when possible
5. **Monitor usage**: Track your monthly request count

---

## 🔗 Useful Links

- **RapidAPI Hub**: https://rapidapi.com/hub
- **Instagram Scraper API**: https://rapidapi.com/search/instagram
- **API Documentation**: Available in RapidAPI dashboard
- **Support**: RapidAPI support chat

---

## ✅ Next Steps

1. ✅ Get your RapidAPI key
2. ✅ Add to `.env.local`
3. ✅ Test a search
4. ✅ Monitor your usage
5. ✅ Upgrade when needed

**You're all set!** Start searching for real influencers now. 🚀
