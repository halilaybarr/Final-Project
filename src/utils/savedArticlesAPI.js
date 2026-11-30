const SAVED_ARTICLES_KEY = "newsexplorer_saved_articles";

const DEFAULT_SAVED_ARTICLES = [
  {
    _id: "65f7368dfb74bd6a92114c85",
    title: "Deep-Ocean Mapping Reveals Thousands of Uncharted Hydrothermal Vents",
    url: "https://www.sciencedaily.com/news/earth_climate/marine_science/",
    urlToImage:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80",
    description:
      "Marine biologists have identified sprawling mineral spires teeming with bioluminescent ecosystems previously unknown in the Pacific Ocean depths.",
    source: { name: "Science Daily" },
    publishedAt: "2026-11-24T10:30:00Z",
    keyword: "Nature",
  },
  {
    _id: "65f7371e7bce9e7d331b11a0",
    title: "AI Diagnostic Triage Cuts Emergency Radiology Wait Times by 60%",
    url: "https://www.statnews.com/category/health-tech/",
    urlToImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
    description:
      "Hospitals piloting clinician-in-the-loop imaging assistants report faster detection of strokes and fractures while giving physicians more time with patients.",
    source: { name: "STAT Health" },
    publishedAt: "2026-11-25T14:15:00Z",
    keyword: "Technology",
  },
  {
    _id: "65f7372a8bce9e7d331b11a1",
    title: "Inside the Quiet Boom of Grid-Scale Thermal Batteries",
    url: "https://www.technologyreview.com/topic/climate-change/",
    urlToImage:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80",
    description:
      "By storing surplus wind and solar energy as heat inside insulated carbon bricks, industrial utilities are delivering round-the-clock clean power.",
    source: { name: "MIT Technology Review" },
    publishedAt: "2026-11-26T08:45:00Z",
    keyword: "Climate",
  },
  {
    _id: "65f7372b8bce9e7d331b11a2",
    title: "How Rewilding Corridors Brought Apex Wildlife Back to Alpine Valleys",
    url: "https://www.nationalgeographic.com/environment/",
    urlToImage:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
    description:
      "A decade of cross-border habitat bridges is restoring biodiversity faster than ecologists projected, showcasing resilient ecosystem recovery.",
    source: { name: "National Geographic" },
    publishedAt: "2026-11-27T12:20:00Z",
    keyword: "Nature",
  },
  {
    _id: "65f7372c8bce9e7d331b11a3",
    title: "How Community Darkrooms Are Sparking a Film Photography Revival",
    url: "https://www.aperture.org/",
    urlToImage:
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=80",
    description:
      "Neighborhood print collectives are pairing analog silver-gelatin darkrooms with archival workshops for a new generation of visual storytellers.",
    source: { name: "Aperture" },
    publishedAt: "2026-11-28T16:30:00Z",
    keyword: "Photography",
  },
];

const readStoredArticles = () => {
  try {
    const raw = localStorage.getItem(SAVED_ARTICLES_KEY);
    if (raw === null) {
      localStorage.setItem(
        SAVED_ARTICLES_KEY,
        JSON.stringify(DEFAULT_SAVED_ARTICLES),
      );
      return DEFAULT_SAVED_ARTICLES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SAVED_ARTICLES;
  }
};

const writeStoredArticles = (articles) => {
  try {
    localStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify(articles));
  } catch {
    // Ignore storage quota errors
  }
};

export function getItems() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(readStoredArticles());
    }, 150);
  });
}

export function saveArticle(article) {
  return new Promise((resolve, reject) => {
    if (!article || !article.title) {
      reject(new Error("Invalid article data."));
      return;
    }

    const current = readStoredArticles();
    const existing = current.find((item) => item.url === article.url);
    if (existing) {
      resolve(existing);
      return;
    }

    const keyword = article.keyword
      ? article.keyword.charAt(0).toUpperCase() + article.keyword.slice(1)
      : "General";

    const newArticle = {
      _id: `ne-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      url: article.url,
      title: article.title,
      urlToImage: article.urlToImage,
      description: article.description,
      source: article.source,
      publishedAt: article.publishedAt,
      keyword,
      savedAt: new Date().toISOString(),
    };

    const updated = [newArticle, ...current];
    writeStoredArticles(updated);
    resolve(newArticle);
  });
}

export function removeArticle(articleIdentifier) {
  return new Promise((resolve, reject) => {
    if (!articleIdentifier) {
      reject(new Error("Article identifier is required."));
      return;
    }

    const current = readStoredArticles();
    const updated = current.filter(
      (item) => item._id !== articleIdentifier && item.url !== articleIdentifier,
    );
    writeStoredArticles(updated);

    resolve({
      message: "Article removed successfully",
      deletedId: articleIdentifier,
    });
  });
}

export const deleteArticle = removeArticle;
