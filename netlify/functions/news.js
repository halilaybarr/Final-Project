const FETCH_TIMEOUT_MS = 4500;
const USER_AGENT = "NewsExplorer/2.0 (+https://github.com/halilaybarr/Final-Project)";

const EDITORIAL_FEEDS = [
  { name: "The Guardian", url: "https://www.theguardian.com/world/rss", topics: ["world", "politics", "news", "global"] },
  { name: "The Guardian", url: "https://www.theguardian.com/technology/rss", topics: ["ai", "tech", "technology", "software", "cyber"] },
  { name: "The Guardian", url: "https://www.theguardian.com/environment/rss", topics: ["climate", "nature", "environment", "energy", "earth"] },
  { name: "The Guardian", url: "https://www.theguardian.com/science/rss", topics: ["science", "space", "health", "biology", "physics"] },
  { name: "The Guardian", url: "https://www.theguardian.com/business/rss", topics: ["business", "economy", "finance", "markets"] },
  { name: "The Guardian", url: "https://www.theguardian.com/culture/rss", topics: ["culture", "design", "art", "music", "film", "photography"] },
  { name: "WIRED", url: "https://www.wired.com/feed/rss", topics: ["ai", "tech", "technology", "science", "design", "culture"] },
  { name: "The New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml", topics: ["world", "business", "politics", "culture", "news"] },
  { name: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml", topics: ["world", "news", "climate", "business", "science"] },
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", topics: ["ai", "tech", "technology", "business", "startup"] },
  { name: "NPR", url: "https://feeds.npr.org/1001/rss.xml", topics: ["world", "news", "science", "health", "culture"] },
];

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, max-age=120, s-maxage=300, stale-while-revalidate=600",
  "Access-Control-Allow-Origin": "*",
};

const NAMED_ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&lsquo;": "‘",
  "&rsquo;": "’",
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&hellip;": "…",
};

const decodeHtmlEntities = (text = "") =>
  text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(
      /&(amp|lt|gt|quot|apos|#39|nbsp|mdash|ndash|lsquo|rsquo|ldquo|rdquo|hellip);/g,
      (match) => NAMED_ENTITIES[match] || match,
    );

const stripHtml = (raw = "") => {
  const withoutCdata = raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1");
  const decoded = decodeHtmlEntities(withoutCdata);
  return decodeHtmlEntities(
    decoded
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .replace(/\s*Continue reading\.{0,3}\s*$/i, "")
      .trim(),
  );
};

const extractTag = (xml, tagName) => {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = xml.match(regex);
  return match ? match[1].trim() : "";
};

const extractBestImage = (itemXml) => {
  const candidates = [];

  const mediaRegex = /<(?:media:content|media:thumbnail|enclosure)\b([^>]*)\/?>/gi;
  let match = mediaRegex.exec(itemXml);
  while (match !== null) {
    const attrs = match[1];
    const urlMatch = attrs.match(/\burl=["']([^"']+)["']/i);
    const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
    const widthMatch = attrs.match(/\bwidth=["'](\d+)["']/i);

    if (urlMatch) {
      const url = decodeHtmlEntities(urlMatch[1]);
      const isImageType = !typeMatch || typeMatch[1].startsWith("image/");
      if (isImageType && /^https?:\/\//i.test(url)) {
        const width = widthMatch ? Number(widthMatch[1]) : 400;
        candidates.push({ url, width });
      }
    }
    match = mediaRegex.exec(itemXml);
  }

  if (candidates.length === 0) {
    const imgMatch = itemXml.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
    if (imgMatch) {
      candidates.push({ url: decodeHtmlEntities(imgMatch[1]), width: 400 });
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => b.width - a.width);
  let bestUrl = candidates[0].url;

  // Upgrade BBC News low-res RSS thumbnails to crisp HD
  if (bestUrl.includes("ichef.bbci.co.uk/ace/standard/240/")) {
    bestUrl = bestUrl.replace("/ace/standard/240/", "/ace/standard/976/");
  }

  return bestUrl;
};

const parseRssItems = (xml, defaultSourceName) => {
  const items = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match = itemRegex.exec(xml);

  while (match !== null) {
    const block = match[1];
    const rawTitle = stripHtml(extractTag(block, "title"));
    const rawLink = stripHtml(extractTag(block, "link"));
    const rawDescription = stripHtml(extractTag(block, "description"));
    const rawDate = stripHtml(extractTag(block, "pubDate"));
    const rawSource = stripHtml(extractTag(block, "source"));
    const urlToImage = extractBestImage(block);

    if (rawTitle && rawLink && /^https?:\/\//i.test(rawLink)) {
      let title = rawTitle;
      let sourceName = rawSource || defaultSourceName;

      // Google News titles use "Headline - Publisher"
      if (defaultSourceName === "Google News") {
        const splitIndex = rawTitle.lastIndexOf(" - ");
        if (splitIndex > 15) {
          title = rawTitle.slice(0, splitIndex).trim();
          if (!rawSource) {
            sourceName = rawTitle.slice(splitIndex + 3).trim();
          }
        }
      }

      let description = rawDescription;
      // Avoid redundant description that just repeats the headline + source
      if (
        defaultSourceName === "Google News" &&
        description &&
        description.toLowerCase().startsWith(title.toLowerCase().slice(0, 32))
      ) {
        description = `Latest coverage from ${sourceName}. Open the full article for complete reporting and updates.`;
      }

      if (description.length > 260) {
        description = `${description.slice(0, 257).trimEnd()}...`;
      }

      const parsedDate = rawDate ? new Date(rawDate) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      items.push({
        title,
        description,
        url: rawLink,
        urlToImage,
        publishedAt,
        source: { name: sourceName || "Global News" },
      });
    }

    match = itemRegex.exec(xml);
  }

  return items;
};

const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/rss+xml, application/xml, application/json, text/xml;q=0.9, */*;q=0.8",
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchesTerm = (text, term) => {
  if (!text || !term) {
    return false;
  }
  if (term.length <= 3) {
    return new RegExp(`\\b${escapeRegex(term)}\\b`, "i").test(text);
  }
  return text.toLowerCase().includes(term.toLowerCase());
};

const scoreRelevance = (article, query) => {
  const normalized = query.trim().toLowerCase();
  const broadQueries = new Set(["news", "world", "latest", "top", "today", "headlines"]);
  if (broadQueries.has(normalized)) {
    return 10 + (article.urlToImage ? 3 : 0);
  }

  const tokens = normalized.split(/\s+/).filter((t) => t.length >= 2);
  let score = 0;

  if (matchesTerm(article.title, normalized)) {
    score += 12;
  }
  if (matchesTerm(article.description, normalized)) {
    score += 7;
  }

  tokens.forEach((token) => {
    if (matchesTerm(article.title, token)) {
      score += 6;
    }
    if (matchesTerm(article.description, token)) {
      score += 3;
    }
    if (matchesTerm(article.source?.name, token)) {
      score += 2;
    }
  });

  return score;
};

const deduplicateArticles = (articles) => {
  const seenUrls = new Set();
  const seenTitles = new Set();

  return articles.filter((article) => {
    if (!article || !article.title || article.title === "[Removed]" || !article.url) {
      return false;
    }
    const normUrl = article.url.split("?")[0].toLowerCase();
    const normTitle = article.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 64);

    if (seenUrls.has(normUrl) || (normTitle && seenTitles.has(normTitle))) {
      return false;
    }
    seenUrls.add(normUrl);
    if (normTitle) {
      seenTitles.add(normTitle);
    }
    return true;
  });
};

const fetchFromNewsApi = async ({ query, from, to, pageSize, apiKey }) => {
  const params = new URLSearchParams({
    q: query,
    language: "en",
    sortBy: "publishedAt",
    pageSize: String(Math.min(Number(pageSize) || 30, 50)),
  });
  if (from) {
    params.set("from", from);
  }
  if (to) {
    params.set("to", to);
  }

  const response = await fetchWithTimeout(
    `https://newsapi.org/v2/everything?${params.toString()}`,
    {
      headers: {
        "X-Api-Key": apiKey,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`NewsAPI returned ${response.status}`);
  }

  const data = await response.json();
  return deduplicateArticles(data.articles || []);
};

const fetchFromSpaceflightApi = async (query) => {
  const response = await fetchWithTimeout(
    `https://api.spaceflightnewsapi.net/v4/articles/?search=${encodeURIComponent(query)}&limit=10`,
  );
  if (!response.ok) {
    return [];
  }
  const data = await response.json();
  return (data.results || []).map((item) => ({
    title: item.title,
    description: item.summary || "",
    url: item.url,
    urlToImage: item.image_url || null,
    publishedAt: item.published_at || new Date().toISOString(),
    source: { name: item.news_site || "Spaceflight News" },
  }));
};

const fetchFromGoogleNewsRss = async (query) => {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query,
  )}&hl=en-US&gl=US&ceid=US:en`;
  const response = await fetchWithTimeout(url);
  if (!response.ok) {
    return [];
  }
  const xml = await response.text();
  return parseRssItems(xml, "Google News");
};

const selectFeedsForQuery = (query) => {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const scored = EDITORIAL_FEEDS.map((feed) => {
    const matchCount = tokens.reduce(
      (acc, token) =>
        acc + (feed.topics.some((topic) => topic.includes(token) || token.includes(topic)) ? 1 : 0),
      0,
    );
    return { feed, matchCount };
  });

  scored.sort((a, b) => b.matchCount - a.matchCount);
  // Query top 7 editorial feeds in parallel for fast response times
  return scored.slice(0, 7).map((entry) => entry.feed);
};

const fetchFromLiveFeeds = async (query, pageSize = 30) => {
  const selectedFeeds = selectFeedsForQuery(query);
  const isSpaceRelated = /\b(space|nasa|spacex|rocket|orbit|mars|moon|astronomy|telescope|satellite|science)\b/i.test(
    query,
  );

  const tasks = [
    ...selectedFeeds.map(async (feed) => {
      const response = await fetchWithTimeout(feed.url);
      if (!response.ok) {
        return [];
      }
      const xml = await response.text();
      return parseRssItems(xml, feed.name);
    }),
    fetchFromGoogleNewsRss(query).then((items) =>
      items.map((item) => ({ ...item, _fromSearchRss: true })),
    ),
  ];

  if (isSpaceRelated) {
    tasks.push(fetchFromSpaceflightApi(query));
  }

  const settled = await Promise.allSettled(tasks);

  const editorialMatches = [];
  const searchRssMatches = [];

  settled.forEach((result) => {
    if (result.status !== "fulfilled" || !Array.isArray(result.value)) {
      return;
    }

    result.value.forEach((article) => {
      if (article._fromSearchRss) {
        const { _fromSearchRss, ...cleanArticle } = article;
        if (_fromSearchRss) {
          searchRssMatches.push(cleanArticle);
        }
        return;
      }

      const relevance = scoreRelevance(article, query);
      if (relevance > 0) {
        editorialMatches.push({ article, relevance });
      }
    });
  });

  editorialMatches.sort((a, b) => {
    const imageDelta = (b.article.urlToImage ? 1 : 0) - (a.article.urlToImage ? 1 : 0);
    if (imageDelta !== 0) {
      return imageDelta;
    }
    if (b.relevance !== a.relevance) {
      return b.relevance - a.relevance;
    }
    return new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime();
  });

  const orderedEditorial = editorialMatches.map((entry) => entry.article);
  const combined = deduplicateArticles([
    ...orderedEditorial,
    ...searchRssMatches.slice(0, 18),
  ]);

  return combined.slice(0, Math.min(Number(pageSize) || 30, 50));
};

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: JSON_HEADERS,
      body: "",
    };
  }

  const params = event.queryStringParameters || {};
  const query = (params.q || "").trim();
  const from = params.from || "";
  const to = params.to || "";
  const pageSize = Math.min(Math.max(Number(params.pageSize) || 30, 1), 50);

  if (!query) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: "Please enter a keyword to search." }),
    };
  }

  // Tier 1: Server-side NewsAPI if a secret key is configured on Netlify
  const serverApiKey = process.env.NEWS_API_KEY || process.env.VITE_NEWS_API_KEY;
  if (serverApiKey && serverApiKey !== "your_newsapi_key_here") {
    try {
      const articles = await fetchFromNewsApi({
        query,
        from,
        to,
        pageSize,
        apiKey: serverApiKey,
      });

      if (articles.length > 0) {
        return {
          statusCode: 200,
          headers: JSON_HEADERS,
          body: JSON.stringify({
            articles,
            provider: "newsapi",
            isLive: true,
          }),
        };
      }
    } catch {
      // Fall through cleanly to live global editorial feeds
    }
  }

  // Tier 2: Zero-key live global editorial RSS + Google News Search aggregator
  try {
    const articles = await fetchFromLiveFeeds(query, pageSize);
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        articles,
        provider: "live-feeds",
        isLive: true,
      }),
    };
  } catch {
    return {
      statusCode: 502,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        error: "Unable to reach live news sources right now.",
      }),
    };
  }
};
