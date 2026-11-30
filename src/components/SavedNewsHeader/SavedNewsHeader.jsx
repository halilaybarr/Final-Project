import React from "react";
import "./SavedNewsHeader.css";

const SavedNewsHeader = ({
  userName,
  articleCount,
  keywords,
  keywordEntries = [],
  activeKeyword = "All",
  onSelectKeyword,
}) => {
  return (
    <section className="saved-news-header">
      <div className="saved-news-header__container">
        <p className="saved-news-header__label">Saved articles</p>
        <h1 className="saved-news-header__title">
          {userName || "Reader"}, you have {articleCount} saved article
          {articleCount !== 1 ? "s" : ""}
        </h1>

        {keywords && (
          <p className="saved-news-header__keywords">
            By keywords:{" "}
            <span className="saved-news-header__keywords-text">{keywords}</span>
          </p>
        )}

        {keywordEntries.length > 0 && onSelectKeyword && (
          <div
            className="saved-news-header__filters"
            role="group"
            aria-label="Filter saved articles by keyword"
          >
            <button
              type="button"
              className={`saved-news-header__chip ${
                activeKeyword === "All" ? "saved-news-header__chip_active" : ""
              }`}
              onClick={() => onSelectKeyword("All")}
            >
              All
              <span className="saved-news-header__chip-count">
                {articleCount}
              </span>
            </button>
            {keywordEntries.map(([keyword, count]) => (
              <button
                key={keyword}
                type="button"
                className={`saved-news-header__chip ${
                  activeKeyword === keyword
                    ? "saved-news-header__chip_active"
                    : ""
                }`}
                onClick={() => onSelectKeyword(keyword)}
              >
                {keyword}
                <span className="saved-news-header__chip-count">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SavedNewsHeader;
