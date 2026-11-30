import React from "react";
import "./Preloader.css";

const Preloader = () => (
  <div className="preloader" aria-busy="true" aria-live="polite">
    <div className="preloader__status">
      <div className="circle-preloader" aria-hidden="true" />
      <p className="preloader__text">Searching for news...</p>
    </div>

    <div className="preloader__skeletons" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-card__media shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-card__line skeleton-card__line_short shimmer" />
            <div className="skeleton-card__line skeleton-card__line_title shimmer" />
            <div className="skeleton-card__line skeleton-card__line_title-2 shimmer" />
            <div className="skeleton-card__line shimmer" />
            <div className="skeleton-card__line skeleton-card__line_medium shimmer" />
            <div className="skeleton-card__footer">
              <div className="skeleton-card__line skeleton-card__line_short shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default Preloader;
