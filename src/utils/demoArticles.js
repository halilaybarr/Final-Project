const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();

export const DEMO_ARTICLES = [
  {
    title: "Next-Generation Reasoning Models Reshape Scientific Discovery Labs",
    description:
      "Research teams across Boston, Zurich, and Tokyo are pairing autonomous reasoning systems with wet-lab robotics, compressing multi-year materials research into weeks.",
    url: "https://www.nature.com/articles/d41586-025-00101-x",
    urlToImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(4),
    source: { name: "Nature Technology" },
    tags: ["ai", "technology", "tech", "science", "research", "robotics", "future", "innovation"],
  },
  {
    title: "Open-Weight AI Models Close the Gap on Edge Devices and Laptops",
    description:
      "New quantization breakthroughs allow sub-10B parameter models to run offline at conversational speeds, shifting privacy-first software architecture toward local inference.",
    url: "https://www.wired.com/tag/artificial-intelligence/",
    urlToImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(9),
    source: { name: "Wired" },
    tags: ["ai", "technology", "tech", "software", "programming", "hardware", "privacy", "developers"],
  },
  {
    title: "Inside the Quiet Boom of Grid-Scale Thermal Batteries",
    description:
      "By storing surplus wind and solar energy as heat inside insulated carbon bricks, industrial utilities are delivering 24/7 clean steam at half the cost of lithium storage.",
    url: "https://www.technologyreview.com/topic/climate-change/",
    urlToImage:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(14),
    source: { name: "MIT Technology Review" },
    tags: ["climate", "energy", "technology", "tech", "sustainability", "nature", "science", "green"],
  },
  {
    title: "Deep-Ocean Mapping Reveals Thousands of Uncharted Hydrothermal Vents",
    description:
      "High-resolution sonar sweeps across the South Pacific have uncovered sprawling mineral spires teeming with bioluminescent ecosystems previously unknown to marine biology.",
    url: "https://www.sciencedaily.com/news/earth_climate/marine_science/",
    urlToImage:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(22),
    source: { name: "Science Daily" },
    tags: ["science", "ocean", "nature", "biology", "earth", "discovery", "marine", "climate"],
  },
  {
    title: "How Rewilding Corridors Brought Apex Wildlife Back to Alpine Valleys",
    description:
      "A decade of cross-border habitat bridges across Europe and North America is restoring biodiversity faster than ecologists projected in 2015.",
    url: "https://www.nationalgeographic.com/environment/",
    urlToImage:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(28),
    source: { name: "National Geographic" },
    tags: ["nature", "wildlife", "climate", "environment", "yellowstone", "earth", "mountains", "travel"],
  },
  {
    title: "Why Minimalist Editorial Design Is Returning to the Modern Web",
    description:
      "After years of noisy feeds and autoplay clutter, independent publishers and software studios are betting on generous whitespace, crisp serif typography, and calm reading flows.",
    url: "https://www.itsnicethat.com/categories/digital",
    urlToImage:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(34),
    source: { name: "It's Nice That" },
    tags: ["design", "web", "typography", "culture", "technology", "tech", "ux", "art"],
  },
  {
    title: "James Webb Telescope Captures Detailed Weather Maps of a Distant Exoplanet",
    description:
      "Astronomers used mid-infrared spectroscopy to trace silicate clouds sweeping across a tidally locked gas giant 280 light-years from Earth.",
    url: "https://science.nasa.gov/mission/webb/",
    urlToImage:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(40),
    source: { name: "NASA Science" },
    tags: ["space", "science", "astronomy", "universe", "nasa", "discovery", "tech"],
  },
  {
    title: "Global Supply Chains Shift Toward Regional Micro-Factories",
    description:
      "Automated local manufacturing hubs are cutting shipping emissions and lead times for consumer electronics, medical devices, and specialty textiles.",
    url: "https://www.reuters.com/business/",
    urlToImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(46),
    source: { name: "Reuters Business" },
    tags: ["business", "economy", "world", "markets", "finance", "manufacturing", "global"],
  },
  {
    title: "Coastal Cities Adopt Sponge Architecture to Outsmart Extreme Rainfall",
    description:
      "Permeable boulevards, sunken wetland parks, and bioswales in Copenhagen, Singapore, and Seattle are absorbing millions of gallons during cloudburst storms.",
    url: "https://www.archdaily.com/tag/urbanism",
    urlToImage:
      "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(54),
    source: { name: "ArchDaily" },
    tags: ["climate", "design", "architecture", "cities", "world", "sustainability", "urban"],
  },
  {
    title: "AI Diagnostic Triage Cuts Emergency Radiology Wait Times by 60%",
    description:
      "Hospitals piloting clinician-in-the-loop imaging assistants report faster detection of strokes and fractures while giving physicians more face-to-face time with patients.",
    url: "https://www.statnews.com/category/health-tech/",
    urlToImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(62),
    source: { name: "STAT Health" },
    tags: ["health", "ai", "science", "medicine", "technology", "tech", "healthcare"],
  },
  {
    title: "Vinyl Pressing Plants Hit 30-Year High as Independent Labels Expand",
    description:
      "Driven by collector editions and listening-bar culture from Tokyo to London, boutique mastering houses are investing in eco-friendly bio-vinyl compounds.",
    url: "https://pitchfork.com/news/",
    urlToImage:
      "https://images.unsplash.com/photo-1461360228754-6e81c478b882?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(70),
    source: { name: "Pitchfork" },
    tags: ["music", "culture", "art", "business", "vinyl", "lifestyle", "design"],
  },
  {
    title: "High-Speed Night Trains Stage a Comeback Across European Capitals",
    description:
      "Redesigned sleeper cabins with private workspaces and panoramic lounges are tempting short-haul flyers back onto low-carbon rail corridors.",
    url: "https://www.bbc.com/travel",
    urlToImage:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(78),
    source: { name: "BBC Travel" },
    tags: ["travel", "world", "climate", "europe", "culture", "sustainability", "design"],
  },
  {
    title: "Breakthrough Solid-State Electrolytes Double EV Cold-Weather Range",
    description:
      "Engineers unveiled a ceramic separator that maintains 92% discharge efficiency at minus twenty degrees Celsius, tackling one of electric mobility's toughest hurdles.",
    url: "https://electrek.co/",
    urlToImage:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(86),
    source: { name: "Electrek" },
    tags: ["technology", "tech", "climate", "energy", "science", "business", "cars", "ev"],
  },
  {
    title: "Small-Scale Coffee Roasters Embrace Direct-Trade Soil Sensors",
    description:
      "Farm cooperatives in Colombia and Ethiopia are sharing real-time microclimate telemetry with specialty roasters to protect heirloom harvests from erratic weather.",
    url: "https://sprudge.com/",
    urlToImage:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(94),
    source: { name: "Sprudge" },
    tags: ["coffee", "food", "business", "climate", "culture", "world", "agriculture"],
  },
  {
    title: "Ancient Forest Canopies Store Far More Carbon Than Satellite Models Estimated",
    description:
      "Airborne LiDAR scans of old-growth temperate rainforests reveal complex multi-tier biomass layers that redefine conservation priorities worldwide.",
    url: "https://www.theguardian.com/environment",
    urlToImage:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(102),
    source: { name: "The Guardian" },
    tags: ["nature", "climate", "science", "forest", "environment", "photography", "earth"],
  },
  {
    title: "Central Banks Pilot Instant Cross-Border Settlement Rails for Small Exporters",
    description:
      "A joint corridor connecting Southeast Asia and Europe reduced international invoice clearing from four business days to under eleven seconds.",
    url: "https://www.ft.com/markets",
    urlToImage:
      "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(110),
    source: { name: "Financial Times" },
    tags: ["business", "finance", "economy", "world", "markets", "technology", "fintech"],
  },
  {
    title: "How Community Darkrooms Are Sparking a Film Photography Revival",
    description:
      "Neighborhood print collectives in New York, Berlin, and Istanbul are pairing analog silver-gelatin printing with digital archiving workshops for a new generation.",
    url: "https://www.aperture.org/",
    urlToImage:
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(118),
    source: { name: "Aperture" },
    tags: ["photography", "art", "culture", "design", "nature", "lifestyle"],
  },
  {
    title: "Orbital Debris Cleanup Mission Completes First Autonomous Capture Test",
    description:
      "A magnetic tug spacecraft successfully rendezvoused with a tumbling retired booster in low-Earth orbit, paving the way for commercial orbital maintenance.",
    url: "https://spacenews.com/",
    urlToImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    publishedAt: hoursAgo(126),
    source: { name: "SpaceNews" },
    tags: ["space", "science", "technology", "tech", "world", "aerospace", "future"],
  },
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchesTerm = (text, term) => {
  if (term.length <= 3) {
    return new RegExp(`\\b${escapeRegex(term)}\\b`, "i").test(text);
  }
  return text.toLowerCase().includes(term);
};

export const searchDemoArticles = (query) => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const broadQueries = new Set(["news", "world", "latest", "top", "today", "all"]);

  if (broadQueries.has(normalized)) {
    return DEMO_ARTICLES;
  }

  const scored = DEMO_ARTICLES.map((article) => {
    const titleLower = article.title.toLowerCase();
    const descLower = article.description.toLowerCase();
    const tags = article.tags || [];
    const haystack = [article.title, article.description, article.source.name, ...tags]
      .join(" ");

    let score = 0;
    if (matchesTerm(haystack, normalized)) {
      score += 10;
    }
    tokens.forEach((token) => {
      if (token.length < 2) {
        return;
      }
      if (
        tags.some((tag) =>
          token.length <= 3 ? tag === token : tag.includes(token) || token.includes(tag),
        )
      ) {
        score += 6;
      }
      if (matchesTerm(titleLower, token)) {
        score += 5;
      }
      if (matchesTerm(descLower, token)) {
        score += 3;
      }
    });

    return { article, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.article);

  return scored;
};
