# 🚀 AI-Powered Outreach Workflow Guide

## Complete Flow: From Search to Email

### Step 1: Find Influencers
1. Go to **Search** page
2. Use filters to find relevant influencers
3. Click **"Add to List"** on influencers you like

### Step 2: Create a List
1. Create a new list or add to existing one
2. Go to **Lists** page to view your saved influencers

### Step 3: Create Outreach Campaign
1. Go to **Outreach** page
2. Click **"New Campaign"**
3. Give it a name (e.g., "Summer 2026 Launch")
4. Click **"View Details"** on your campaign

### Step 4: Add Influencers to Campaign
1. Click **"Add Influencers"** button
2. Select a list from the dropdown
3. Check the influencers you want to contact
4. Click **"Add X Influencer(s)"**

### Step 5: Generate AI Emails ✨
1. Select influencers by checking the boxes
2. Click **"🤖 Generate Emails (X)"** button
3. **Optional**: Add brand/product info for better personalization
4. Choose email tone (Professional, Casual, or Enthusiastic)
5. Click **"Generate X Email(s)"**

### Step 6: Review & Edit Emails
1. AI generates personalized emails one by one
2. Review the subject line and body
3. Edit as needed (you have full control!)
4. Click **"Save & Next"** to move to the next influencer
5. Or **"Save & Finish"** on the last one

### Step 7: Send Emails (Manual for now)
1. Emails are saved as "Draft" status
2. Copy the email content
3. Send via your email client (Gmail, Outlook, etc.)
4. Mark as "Sent" in the campaign

---

## 🎯 What the AI Does

The AI analyzes each influencer's:
- **Name** and **username**
- **Platform** (Instagram, TikTok, YouTube)
- **Follower count** and **engagement rate**
- **Niche/category** (fashion, tech, fitness, etc.)
- **Bio** (if available)

Then generates a **personalized email** that:
- ✅ Addresses them by name
- ✅ Shows you know their content/niche
- ✅ Explains the collaboration clearly
- ✅ Matches your chosen tone
- ✅ Includes a clear call-to-action

---

## 💡 Tips for Best Results

### Brand Info
Be specific about:
- What your brand does
- What you're offering (product, payment, exposure)
- Campaign goals

**Example:**
```
We're a sustainable activewear brand launching our new eco-friendly yoga line. 
We're looking for fitness influencers to create authentic content showcasing 
the products. Compensation includes free products + $500 per post.
```

### Tone Selection
- **Professional**: Corporate brands, B2B, formal partnerships
- **Casual**: Lifestyle brands, friendly approach
- **Enthusiastic**: Exciting launches, younger audiences

---

## 🔄 Next Steps (Coming Soon)

- [ ] Direct email sending (Gmail/Outlook integration)
- [ ] Email tracking (opens, clicks, replies)
- [ ] Auto follow-up sequences
- [ ] Response management
- [ ] Performance analytics

---

## 🆘 Troubleshooting

### "Failed to generate email"
- Check your `OPENAI_API_KEY` in `.env.local`
- Restart dev server after adding the key
- System will use templates as fallback

### No influencers showing
- Make sure you added influencers to the campaign
- Check that your lists have influencers

### Email looks generic
- Add more brand info
- Make sure influencer profiles have bio/niche data
- Try different tone settings

---

## 📊 Campaign Status Guide

- **Draft**: Campaign created, not sent yet
- **Active**: Emails being sent
- **Paused**: Temporarily stopped
- **Completed**: All emails sent

## 📧 Email Status Guide

- **Not contacted**: No email generated yet
- **Draft**: Email generated and saved
- **Sent**: Email sent to influencer
- **Opened**: Influencer opened the email (requires tracking)
- **Replied**: Influencer responded

---

**Need help?** Check the console logs for detailed error messages!
