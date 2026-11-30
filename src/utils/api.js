import { searchDemoArticles } from "./demoArticles";

const newsApiBaseUrl = import.meta.env.PROD
  ? "https://nomoreparties.co/news/v2/everything"
  : "https://newsapi.org/v2/everything";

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

export const fetchNews = async (query, apiKey, from, to, pageSize = 100) => {
  const trimmedQuery = query ? query.trim() : "";
  if (!trimmedQuery) {
    throw new Error("Please enter a keyword to search.");
  }

  // If no API key is configured, seamlessly use the curated editorial feed
  if (!apiKey || apiKey === "your_newsapi_key_here") {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return {
      articles: searchDemoArticles(trimmedQuery),
      isDemoFeed: true,
    };
  }

  try {
    const url = `${newsApiBaseUrl}?q=${encodeURIComponent(
      trimmedQuery,
    )}&apiKey=${encodeURIComponent(apiKey)}&from=${from}&to=${to}&pageSize=${pageSize}&language=en&sortBy=publishedAt`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`News API responded with status ${response.status}`);
    }

    const data = await response.json();
    return {
      articles: sanitizeArticles(data.articles || []),
      isDemoFeed: false,
    };
  } catch {
    // Fallback to curated demo feed if NewsAPI is rate-limited, CORS-blocked, or offline
    const fallbackArticles = searchDemoArticles(trimmedQuery);
    return {
      articles: fallbackArticles,
      isDemoFeed: true,
    };
  }
};
