import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import SavedNewsHeader from "../SavedNewsHeader/SavedNewsHeader";
import NewsCard from "../NewsCard/NewsCard";
import "./SavedNews.css";

const SavedNews = ({
  savedArticles,
  isLoggedIn,
  currentUser,
  onRemoveArticle,
  onOpenLoginModal,
  onOpenArticle,
}) => {
  const [activeKeyword, setActiveKeyword] = useState("All");

  const keywordEntries = useMemo(() => {
    const counts = {};
    savedArticles.forEach((article) => {
      if (article.keyword) {
        counts[article.keyword] = (counts[article.keyword] || 0) + 1;
      }
    });

    return Object.entries(counts).sort(([, a], [, b]) => b - a);
  }, [savedArticles]);

  useEffect(() => {
    if (
      activeKeyword !== "All" &&
      !keywordEntries.some(([kw]) => kw === activeKeyword)
    ) {
      setActiveKeyword("All");
    }
  }, [activeKeyword, keywordEntries]);

  const sortedKeywords = keywordEntries.map(([keyword]) => keyword);
  const keywordText =
    sortedKeywords.length > 2
      ? `${sortedKeywords.slice(0, 2).join(", ")}, and ${
        sortedKeywords.length - 2
      } other${sortedKeywords.length > 3 ? "s" : ""}`
      : sortedKeywords.join(", ");

  const filteredArticles = useMemo(() => {
    if (activeKeyword === "All") {
      return savedArticles;
    }
    return savedArticles.filter((article) => article.keyword === activeKeyword);
  }, [savedArticles, activeKeyword]);

  if (!isLoggedIn) {
    return (
      <main className="saved-news saved-news_gate">
        <div className="saved-news__empty">
          <div className="saved-news__empty-icon" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 4a2 2 0 012-2h8a2 2 0 012 2v17l-6-4-6 4V4z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="saved-news__empty-title">
            Sign in to view your reading list
          </h1>
          <p className="saved-news__empty-text">
            Bookmark stories from anywhere on NewsExplorer and organize them by
            topic in your personal account.
          </p>
          <div className="saved-news__empty-actions">
            <button
              type="button"
              className="saved-news__cta"
              onClick={onOpenLoginModal}
            >
              Sign in
            </button>
            <Link to="/" className="saved-news__cta-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="saved-news">
      <SavedNewsHeader
        userName={currentUser?.name}
        articleCount={savedArticles.length}
        keywords={keywordText}
        keywordEntries={keywordEntries}
        activeKeyword={activeKeyword}
        onSelectKeyword={setActiveKeyword}
      />

      <section className="saved-news__cards" aria-label="Saved articles list">
        <div className="saved-news__container">
          {filteredArticles.length > 0 ? (
            <div className="saved-news__grid">
              {filteredArticles.map((article) => (
                <NewsCard
                  key={article._id || article.url}
                  article={article}
                  isLoggedIn={true}
                  isSaved={true}
                  onRemoveArticle={onRemoveArticle}
                  showRemoveButton={true}
                  onOpenArticle={(selected) =>
                    onOpenArticle && onOpenArticle(selected, filteredArticles)
                  }
                />
              ))}
            </div>
          ) : (
            <div className="saved-news__empty">
              <div className="saved-news__empty-icon" aria-hidden="true">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 4a2 2 0 012-2h8a2 2 0 012 2v17l-6-4-6 4V4z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="saved-news__empty-title">
                Your reading list is empty
              </h2>
              <p className="saved-news__empty-text">
                Search for topics you care about and click the bookmark icon on
                any story to save it here for later.
              </p>
              <Link to="/" className="saved-news__cta">
                Explore news
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default SavedNews;
