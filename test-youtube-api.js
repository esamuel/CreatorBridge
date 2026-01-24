// Test YouTube API directly
const YOUTUBE_API_KEY = "AIzaSyD2tZ_62u2p8Mkvaev4KpUMkh235lmANp4";
const username = "youtube";

async function testYouTubeAPI() {
    console.log("Testing YouTube API...");
    console.log("API Key:", YOUTUBE_API_KEY.substring(0, 10) + "...");
    console.log("Searching for:", username);

    try {
        // Try forUsername
        const url1 = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forUsername=${username}&key=${YOUTUBE_API_KEY}`;
        console.log("\n1. Trying forUsername...");
        const res1 = await fetch(url1);
        const data1 = await res1.json();
        console.log("Response:", JSON.stringify(data1, null, 2));

        if (data1.items && data1.items.length > 0) {
            console.log("✅ SUCCESS with forUsername!");
            console.log("Channel:", data1.items[0].snippet.title);
            console.log("Subscribers:", data1.items[0].statistics.subscriberCount);
            return;
        }

        // Try forHandle
        const url2 = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=${username}&key=${YOUTUBE_API_KEY}`;
        console.log("\n2. Trying forHandle...");
        const res2 = await fetch(url2);
        const data2 = await res2.json();
        console.log("Response:", JSON.stringify(data2, null, 2));

        if (data2.items && data2.items.length > 0) {
            console.log("✅ SUCCESS with forHandle!");
            console.log("Channel:", data2.items[0].snippet.title);
            console.log("Subscribers:", data2.items[0].statistics.subscriberCount);
            return;
        }

        // Try search
        const url3 = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${username}&type=channel&maxResults=1&key=${YOUTUBE_API_KEY}`;
        console.log("\n3. Trying search...");
        const res3 = await fetch(url3);
        const data3 = await res3.json();
        console.log("Response:", JSON.stringify(data3, null, 2));

        if (data3.items && data3.items.length > 0) {
            const channelId = data3.items[0].id.channelId || data3.items[0].snippet.channelId;
            console.log("Found channel ID:", channelId);

            // Get full channel details
            const url4 = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${YOUTUBE_API_KEY}`;
            console.log("\n4. Getting channel details...");
            const res4 = await fetch(url4);
            const data4 = await res4.json();
            console.log("Response:", JSON.stringify(data4, null, 2));

            if (data4.items && data4.items.length > 0) {
                console.log("✅ SUCCESS with search + channel details!");
                console.log("Channel:", data4.items[0].snippet.title);
                console.log("Subscribers:", data4.items[0].statistics.subscriberCount);
            }
        }

    } catch (error) {
        console.error("❌ ERROR:", error);
    }
}

testYouTubeAPI();
