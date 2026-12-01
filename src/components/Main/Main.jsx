import React, { useState, useMemo, useRef, useEffect } from "react";
import SearchForm from "../SearchForm/SearchForm";
import Preloader from "../Preloader/Preloader";
import NewsCard from "../NewsCard/NewsCard";
import About from "../About/About";
import "./Main.css";

const Main = ({
  articles,
  isLoading,
  hasSearched,
  error,
  visibleCards,
  currentSearchKeyword,
  isDemoFeed,
  feedProvider,
  onSearch,
  onShowMore,
  isLoggedIn,
  onSaveArticle,
  onRemoveArticle,
  isArticleSaved,
  onOpenLoginModal,
}) => {
  const [sortBy, setSortBy] = useState("relevant");
  const resultsRef = useRef(null);

  useEffect(() => {
    if (isLoading && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isLoading]);

  const sortedArticles = useMemo(() => {
    if (sortBy === "relevant") {
      return articles;
    }
    const list = [...articles];
    list.sort((a, b) => {
      const timeA = new Date(a.publishedAt || 0).getTime();
      const timeB = new Date(b.publishedAt || 0).getTime();
      return sortBy === "newest" ? timeB - timeA : timeA - timeB;
    });
    return list;
  }, [articles, sortBy]);

  const displayedArticles = sortedArticles.slice(0, visibleCards);
  const remainingCards = Math.max(sortedArticles.length - visibleCards, 0);
  const hasMoreCards = remainingCards > 0;

  return (
    <main className="main">
      <SearchForm
        onSearch={onSearch}
        initialQuery={currentSearchKeyword}
        isLoading={isLoading}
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
                      Showing {displayedArticles.length} of {articles.length}{" "}
                      article{articles.length !== 1 ? "s" : ""}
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
            )}
          </div>
        </section>
      )}

      <About />
    </main>
  );
};

export default Main;
