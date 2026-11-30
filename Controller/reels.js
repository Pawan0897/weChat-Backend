// ---- cache, to save YouTube quota ----
const ytCache = {};
const YT_CACHE_MS = 60 * 60 * 1000; // 1 hour

/**************** YouTube shorts (search + embed) */
const shorts = async (req, res, next) => {
    try {
        const q = (req.query.q || "funny").trim();
        const pageToken = req.query.pageToken || "";

        // 1. answer from the cache if we asked the same thing recently
        const cacheKey = q + "|" + pageToken;
        const cached = ytCache[cacheKey];
        if (cached && Date.now() - cached.time < YT_CACHE_MS) {
            return res.success(MSG.DATA_FETCHED, cached.data);
        }

        // 2. ask YouTube
        const params = new URLSearchParams({
            part: "snippet",
            type: "video",
            videoDuration: "short",
            videoEmbeddable: "true",
            maxResults: "10",
            q: q + " #shorts",
            key: process.env.YOUTUBE_API_KEY,
        });
        if (pageToken) params.set("pageToken", pageToken);

        const response = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString());
        const json = await response.json();
        if (!response.ok) throw new Error(json.error?.message || "YouTube request failed");

        // 3. keep only what the frontend needs
        const data = {
            nextPageToken: json.nextPageToken || null,
            list: json.items.map((item) => ({
                _id: "yt-" + item.id.videoId,
                videoId: item.id.videoId,
                title: item.snippet.title,
                channel: item.snippet.channelTitle,
                thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default.url,
                source: "youtube",
            })),
        };

        ytCache[cacheKey] = { time: Date.now(), data };
        return res.success(MSG.DATA_FETCHED, data);
    } catch (err) {
        next(err);
    }
};
module.exports = { shorts };