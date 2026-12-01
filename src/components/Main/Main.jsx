import React, { useState, useMemo, useRef, useEffect } from "react";
import SearchForm from "../SearchForm/SearchForm";
import Preloader from "../Preloader/Preloader";
import NewsCard from "../NewsCard/NewsCard";
import About from "../About/About";
import "./Main.css";

const TIMEFRAMES = [
  { id: "all", label: "Any time", maxAgeMs: Infinity },
  { id: "24h", label: "24h", maxAgeMs: 24 * 60 * 60 * 1000 },
  { id: "7d", label: "7 days", maxAgeMs: 7 * 24 * 60 * 60 * 1000 },
  { id: "30d", label: "30 days", maxAgeMs: 30 * 24 * 60 * 60 * 1000 },
];

const Main = ({
  articles,
  isLoading,
  hasSearched,
  error,
  visibleCards,
  currentSearchKeyword,
  isDemoFeed,
  feedProvider,
  recentSearches,
  onClearRecentSearches,
  onSearch,
  onShowMore,
  isLoggedIn,
  onSaveArticle,
  onRemoveArticle,
  isArticleSaved,
  onOpenLoginModal,
  onOpenArticle,
}) => {
  const [sortBy, setSortBy] = useState("relevant");
  const [timeframe, setTimeframe] = useState("all");
  const [selectedSource, setSelectedSource] = useState("all");
  const resultsRef = useRef(null);

  // Reset filters when a new search completes
  useEffect(() => {
    setTimeframe("all");
    setSelectedSource("all");
    setSortBy("relevant");
  }, [currentSearchKeyword, articles]);

  useEffect(() => {
    if (isLoading && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isLoading]);

  const sourceOptions = useMemo(() => {
    const counts = {};
    articles.forEach((article) => {
      const name = article?.source?.name || "News Source";
      counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [articles]);

  const filteredAndSortedArticles = useMemo(() => {
    const activeTimeframe = TIMEFRAMES.find((t) => t.id === timeframe);
    const maxAgeMs = activeTimeframe ? activeTimeframe.maxAgeMs : Infinity;
    const now = Date.now();

    const filtered = articles.filter((article) => {
      if (selectedSource !== "all") {
        const sourceName = article?.source?.name || "News Source";
        if (sourceName !== selectedSource) {
          return false;
        }
      }

      if (maxAgeMs !== Infinity && article.publishedAt) {
        const publishedTs = new Date(article.publishedAt).getTime();
        if (!Number.isNaN(publishedTs) && now - publishedTs > maxAgeMs) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === "relevant") {
      return filtered;
    }

    const list = [...filtered];
    list.sort((a, b) => {
      const timeA = new Date(a.publishedAt || 0).getTime();
      const timeB = new Date(b.publishedAt || 0).getTime();
      return sortBy === "newest" ? timeB - timeA : timeA - timeB;
    });
    return list;
  }, [articles, sortBy, timeframe, selectedSource]);

  const hasActiveFilters = timeframe !== "all" || selectedSource !== "all";
  const displayedArticles = filteredAndSortedArticles.slice(0, visibleCards);
  const remainingCards = Math.max(
    filteredAndSortedArticles.length - visibleCards,
    0,
  );
  const hasMoreCards = remainingCards > 0;

  const handleResetFilters = () => {
    setTimeframe("all");
    setSelectedSource("all");
  };

  return (
    <main className="main">
      <SearchForm
        onSearch={onSearch}
        initialQuery={currentSearchKeyword}
        isLoading={isLoading}
        recentSearches={recentSearches}
        onClearRecentSearches={onClearRecentSearches}
      />

      {hasSearched && (
        <section
          ref={resultsRef}
          className="search-results"
          aria-label="Search results"
        >
          <div className="search-results__container">
            {isLoading && <Preloader />}

            {!isLoading && error && (
              <div className="search-results__empty">
                <div className="search-results__empty-icon" aria-hidden="true">
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M20 20L16.2 16.2M8.5 11h5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h2 className="search-results__empty-title">Nothing found</h2>
                <p className="search-results__empty-text">{error}</p>
                <div className="search-results__empty-actions">
                  {["AI", "Climate", "Science", "Design"].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      className="search-results__suggestion"
                      onClick={() => onSearch(topic)}
                    >
                      Try &ldquo;{topic}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!isLoading && !error && articles.length > 0 && (
              <>
                <div className="search-results__header">
                  <div className="search-results__heading-group">
                    <h2 className="search-results__title">Search results</h2>
                    <p className="search-results__meta">
                      Showing {displayedArticles.length} of{" "}
                      {filteredAndSortedArticles.length} article
                      {filteredAndSortedArticles.length !== 1 ? "s" : ""}
                      {currentSearchKeyword
                        ? ` for "${currentSearchKeyword}"`
                        : ""}
                      {isDemoFeed ? (
                        <span className="search-results__feed-pill">
                          Curated feed
                        </span>
                      ) : (
                        <span className="search-results__feed-pill search-results__feed-pill_live">
                          <span
                            className="search-results__live-dot"
                            aria-hidden="true"
                          />
                          {feedProvider === "newsapi"
                            ? "Live · NewsAPI"
                            : "Live global feed"}
                        </span>
                      )}
                    </p>
                  </div>

                  <div
                    className="search-results__sort"
                    role="group"
                    aria-label="Sort articles"
                  >
                    <button
                      type="button"
                      className={`search-results__sort-btn ${
                        sortBy === "relevant"
                          ? "search-results__sort-btn_active"
                          : ""
                      }`}
                      onClick={() => setSortBy("relevant")}
                    >
                      Top
                    </button>
                    <button
                      type="button"
                      className={`search-results__sort-btn ${
                        sortBy === "newest"
                          ? "search-results__sort-btn_active"
                          : ""
                      }`}
                      onClick={() => setSortBy("newest")}
                    >
                      Newest
                    </button>
                    <button
                      type="button"
                      className={`search-results__sort-btn ${
                        sortBy === "oldest"
                          ? "search-results__sort-btn_active"
                          : ""
                      }`}
                      onClick={() => setSortBy("oldest")}
                    >
                      Oldest
                    </button>
                  </div>
                </div>

                <div
                  className="search-results__filters"
                  aria-label="Filter results"
                >
                  <div
                    className="search-results__timeframes"
                    role="group"
                    aria-label="Filter by date range"
                  >
                    {TIMEFRAMES.map((tf) => (
                      <button
                        key={tf.id}
                        type="button"
                        className={`search-results__filter-chip ${
                          timeframe === tf.id
                            ? "search-results__filter-chip_active"
                            : ""
                        }`}
                        onClick={() => setTimeframe(tf.id)}
                      >
                        {tf.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-results__source-wrap">
                    <label
                      htmlFor="source-filter-select"
                      className="search-results__source-label"
                    >
                      Source:
                    </label>
                    <select
                      id="source-filter-select"
                      className="search-results__source-select"
                      value={selectedSource}
                      onChange={(e) => setSelectedSource(e.target.value)}
                    >
                      <option value="all">
                        All sources ({sourceOptions.length})
                      </option>
                      {sourceOptions.map(([sourceName, count]) => (
                        <option key={sourceName} value={sourceName}>
                          {sourceName} ({count})
                        </option>
                      ))}
                    </select>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="search-results__reset-filters"
                        onClick={handleResetFilters}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {displayedArticles.length > 0 ? (
                  <>
                    <div className="search-results__cards">
                      {displayedArticles.map((article) => (
                        <NewsCard
                          key={article.url || article.title}
                          article={article}
                          isLoggedIn={isLoggedIn}
                          onSaveArticle={onSaveArticle}
                          onRemoveArticle={onRemoveArticle}
                          isArticleSaved={isArticleSaved}
                          onOpenLoginModal={onOpenLoginModal}
                          onOpenArticle={(selected) =>
                            onOpenArticle &&
                            onOpenArticle(selected, filteredAndSortedArticles)
                          }
                        />
                      ))}
                    </div>

                    {hasMoreCards && (
                      <div className="search-results__more-wrap">
                        <button
                          type="button"
                          className="search-results__show-more"
                          onClick={onShowMore}
                        >
                          Show more ({remainingCards} more)
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="search-results__empty">
                    <h3 className="search-results__empty-title">
                      No articles match these filters
                    </h3>
                    <p className="search-results__empty-text">
                      Try widening the date range or switching back to all
                      sources.
                    </p>
                    <button
                      type="button"
                      className="search-results__suggestion"
                      onClick={handleResetFilters}
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      <About />
    </main>
  );
};

export default Main;
