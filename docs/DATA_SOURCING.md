# CreatorBridge - Data Sourcing Options

## Overview

To populate your influencer database with 300K+ Instagram profiles, you have several options. Here's a comparison:

---

## Option 1: Third-Party Influencer Data APIs (Recommended)

### Best Services:

| Service | Profiles | Price | Best For |
|---------|----------|-------|----------|
| **Modash** | 250M+ | $99-499/mo | Full database access, great API |
| **HypeAuditor** | 75M+ | $299+/mo | Audience analytics, fraud detection |
| **Phyllo** | 100M+ | Pay-per-use | Real-time data, OAuth connect |
| **Inbeat** | 50M+ | $35-200/mo | Budget-friendly, good filtering |
| **Upfluence** | 5M+ | Enterprise | Campaign management included |
| **CreatorIQ** | Enterprise | $$$$ | Large brands only |

### How it works:
```
Your App → API Request → Data Provider → JSON Response
                              ↓
                    - Username, bio, avatar
                    - Followers, engagement rate
                    - Contact email (if available)
                    - Audience demographics
                    - Niche/categories
```

### Pros:
✅ Ready-to-use data  
✅ Updated regularly  
✅ Contact emails included  
✅ Audience analytics  
✅ Legal & compliant  

### Cons:
❌ Monthly cost ($100-500+)  
❌ Rate limits  
❌ Dependency on provider  

---

## Option 2: CSV/Bulk Import

### How it works:
1. Purchase a database from data brokers (e.g., LeadsData, SocialDataAPI)
2. Download as CSV
3. Import into Supabase using our import script

### Sample CSV format:
```csv
username,full_name,followers,engagement_rate,email,country,niche
fashionista_nyc,Sarah Style,125000,3.45,sarah@email.com,US,fashion
fitness_guru,Mike Strong,89000,5.12,mike@fit.com,US,fitness
```

### Pros:
✅ One-time cost  
✅ Full control over data  
✅ No API dependencies  

### Cons:
❌ Data gets stale quickly  
❌ Manual updates needed  
❌ Quality varies by source  

---

## Option 3: Instagram Graph API (Limited)

### What you can access:
- **Business/Creator accounts only** (not personal)
- Own account insights
- Hashtag search (limited)
- Basic Discovery API

### Requirements:
- Meta Developer Account
- Instagram App ID & Secret
- User OAuth consent

### Limitations:
❌ Cannot scrape other users' data  
❌ Only 30 hashtag queries/7 days  
❌ No bulk profile lookup  
❌ Requires user login  

### Best for:
- Verifying connected creators
- Getting real-time stats for opted-in users
- Campaign performance tracking

---

## Option 4: Hybrid Approach (Best Value)

Combine multiple sources:

```
┌─────────────────────────────────────────────────────────────┐
│                    CreatorBridge Database                    │
├─────────────────────────────────────────────────────────────┤
│  Source 1: Bulk CSV Import (300K profiles - one-time)       │
│  Source 2: Modash API (real-time enrichment)                │
│  Source 3: Instagram Graph API (verified connections)        │
│  Source 4: User submissions (creators apply to be listed)   │
└─────────────────────────────────────────────────────────────┘
```

### Implementation:
1. **Initial seed**: Import 300K profiles from CSV ($200-500 one-time)
2. **Enrichment**: Use Modash/HypeAuditor API to update high-value profiles
3. **Verification**: Instagram OAuth for connected creators
4. **Organic growth**: Let creators self-register

---

## Recommended Implementation

### Phase 1: MVP (Week 1-2)
```javascript
// Use mock data for development
const mockInfluencers = generateMockData(1000);

// Or import a small CSV for testing
await importCSV('sample_influencers.csv');
```

### Phase 2: Production Data (Week 3-4)
```javascript
// Option A: Purchase bulk data
// ~$300 for 300K profiles from LeadsData or similar

// Option B: Integrate Modash API
const modash = new ModashClient(API_KEY);
const profiles = await modash.searchInfluencers({
  platform: 'instagram',
  followers: { min: 10000, max: 1000000 },
  country: 'US',
  limit: 1000
});
```

### Phase 3: Real-time Updates (Month 2+)
```javascript
// Refresh profiles on-demand
async function refreshProfile(username: string) {
  const fresh = await modash.getProfile(username);
  await supabase.from('influencers').upsert(fresh);
}

// Scheduled batch updates
// Cron: Run every week for top 10% profiles
```

---

## Cost Comparison

| Approach | Initial Cost | Monthly Cost | Data Quality |
|----------|-------------|--------------|--------------|
| CSV Only | $300-500 | $0 | ⭐⭐⭐ (stale) |
| API Only | $0 | $200-500 | ⭐⭐⭐⭐⭐ |
| Hybrid | $300-500 | $100-200 | ⭐⭐⭐⭐ |
| Build Own | $0 | $50-100 | ⭐⭐ (slow) |

---

## Quick Start with Mock Data

For now, let's seed the database with realistic mock data:

```bash
# Generate 1,000 mock influencers
npm run seed:influencers

# Or with specific count
npx tsx scripts/seed-influencers.ts --count 10000
```

This creates realistic profiles with:
- Random usernames/names
- Follower counts (1K - 10M)
- Engagement rates (0.5% - 15%)
- Countries (weighted: US 40%, UK 15%, etc.)
- Niches (fashion, fitness, food, etc.)
- Some with contact emails

---

## API Integration Example (Modash)

```typescript
// lib/services/modash.ts
import axios from 'axios';

export class ModashService {
  private apiKey: string;
  private baseUrl = 'https://api.modash.io/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async searchInfluencers(params: {
    platform: 'instagram' | 'tiktok' | 'youtube';
    followers_min?: number;
    followers_max?: number;
    engagement_min?: number;
    country?: string;
    niche?: string;
    limit?: number;
  }) {
    const res = await axios.get(`${this.baseUrl}/instagram/search`, {
      headers: { Authorization: `Bearer ${this.apiKey}` },
      params
    });
    return res.data.creators;
  }

  async getProfile(username: string) {
    const res = await axios.get(
      `${this.baseUrl}/instagram/profile/${username}`,
      { headers: { Authorization: `Bearer ${this.apiKey}` } }
    );
    return res.data;
  }
}
```

---

## Next Steps

1. **For development**: Use the mock data seeder
2. **For production**: 
   - Sign up for Modash trial (14 days free)
   - Or purchase CSV from a data broker
3. **For scale**: Implement hybrid approach with caching

Need help setting up any of these? Let me know!
