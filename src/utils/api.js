import { searchDemoArticles } from "./demoArticles";

const sanitizeArticles = (rawArticles = []) => {
  const seenUrls = new Set();
  return rawArticles.filter((article) => {
    if (!article || !article.title || article.title === "[Removed]" || !article.url) {
      return false;
    }
    if (seenUrls.has(article.url)) {
      return false;
    }
    seenUrls.add(article.url);
    return true;
  });
};

export const fetchNews = async (query, from, to, pageSize = 30) => {
  const trimmedQuery = query ? query.trim() : "";
  if (!trimmedQuery) {
    throw new Error("Please enter a keyword to search.");
  }

  const params = new URLSearchParams({
    q: trimmedQuery,
    pageSize: String(pageSize),
  });
  if (from) {
    params.set("from", from);
  }
  if (to) {
    params.set("to", to);
  }

  try {
    const response = await fetch(`/api/news?${params.toString()}`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`News proxy responded with status ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("Unexpected response from news endpoint");
    }

    const data = await response.json();
    return {
      articles: sanitizeArticles(data.articles || []),
      provider: data.provider || "live-feeds",
      isLive: Boolean(data.isLive),
      isDemoFeed: !data.isLive,
    };
  } catch {
    // Graceful offline / static-preview fallback
    return {
      articles: searchDemoArticles(trimmedQuery),
      provider: "demo",
      isLive: false,
      isDemoFeed: true,
    };
  }
};
