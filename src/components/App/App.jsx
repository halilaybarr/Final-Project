import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Header from "../Header/Header";
import Main from "../Main/Main";
import Footer from "../Footer/Footer";
import SavedNews from "../SavedNews/SavedNews";
import LoginModal from "../LoginModal/LoginModal";
import RegisterModal from "../RegisterModal/RegisterModal";
import SuccessModal from "../SuccessModal/SuccessModal";
import Toast from "../Toast/Toast";
import { fetchNews } from "../../utils/api";
import {
  authorize,
  register,
  getStoredSession,
  clearStoredSession,
} from "../../utils/auth";
import {
  getItems,
  saveArticle,
  removeArticle,
} from "../../utils/savedArticlesAPI";
import "./App.css";

const LAST_SEARCH_KEY = "newsexplorer_last_search";

const readLastSearch = () => {
  try {
    const raw = sessionStorage.getItem(LAST_SEARCH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const AppContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const cachedSearch = readLastSearch();

  const [articles, setArticles] = useState(cachedSearch?.articles || []);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(
    Boolean(cachedSearch?.articles?.length),
  );
  const [error, setError] = useState("");
  const [visibleCards, setVisibleCards] = useState(3);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [savedArticles, setSavedArticles] = useState([]);
  const [activeModal, setActiveModal] = useState(null);
  const [currentSearchKeyword, setCurrentSearchKeyword] = useState(
    cachedSearch?.keyword || "",
  );
  const [isDemoFeed, setIsDemoFeed] = useState(
    Boolean(cachedSearch?.isDemoFeed),
  );
  const [feedProvider, setFeedProvider] = useState(
    cachedSearch?.provider || "",
  );
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, options = {}) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({
      message,
      type: options.type || "default",
      actionLabel: options.actionLabel,
      onAction: options.onAction,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, options.duration || 3600);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Restore session and saved articles on initial load
  useEffect(() => {
    const storedSession = getStoredSession();
    if (!storedSession) {
      return;
    }

    setCurrentUser({
      name: storedSession.name,
      email: storedSession.email,
    });
    setIsLoggedIn(true);

    getItems()
      .then((items) => setSavedArticles(items))
      .catch((err) => console.error("Error loading saved articles:", err));
  }, []);

  // Update page title on route change
  useEffect(() => {
    if (location.pathname === "/saved-news") {
      document.title = "Saved Articles — NewsExplorer";
    } else {
      document.title = "NewsExplorer — Global News & Personal Reading List";
    }
  }, [location.pathname]);

  const handleSearch = async (searchQuery) => {
    setIsLoading(true);
    setError("");
    setHasSearched(true);
    setVisibleCards(3);
    setCurrentSearchKeyword(searchQuery);

    try {
      const today = new Date();
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 7);

      const result = await fetchNews(
        searchQuery,
        weekAgo.toISOString().split("T")[0],
        today.toISOString().split("T")[0],
        30,
      );

      setIsDemoFeed(Boolean(result.isDemoFeed));
      setFeedProvider(result.provider || "");

      if (result.articles.length === 0) {
        setError(
          `No articles matched "${searchQuery}". Try another topic or pick one of the suggestions below.`,
        );
        setArticles([]);
      } else {
        setArticles(result.articles);
        try {
          sessionStorage.setItem(
            LAST_SEARCH_KEY,
            JSON.stringify({
              keyword: searchQuery,
              articles: result.articles,
              isDemoFeed: Boolean(result.isDemoFeed),
              provider: result.provider || "",
            }),
          );
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch (err) {
      setError(
        err.message ||
          "Sorry, something went wrong during the request. Please try again later.",
      );
      setArticles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const showMoreCards = () => {
    setVisibleCards((prev) => prev + 3);
  };

  const handleLogin = async (credentials) => {
    const userData = await authorize(credentials);
    setCurrentUser({ name: userData.name, email: userData.email });
    setIsLoggedIn(true);

    try {
      const userSavedArticles = await getItems();
      setSavedArticles(userSavedArticles);
    } catch (err) {
      console.error("Error loading saved articles:", err);
    }

    setActiveModal(null);
    showToast(`Welcome back, ${userData.name}!`, { type: "success" });

    if (location.pathname === "/saved-news") {
      return userData;
    }

    return userData;
  };

  const handleRegister = async (userData) => {
    const newUser = await register(userData);
    setActiveModal("success");
    return newUser;
  };

  const handleLogout = () => {
    clearStoredSession();
    setCurrentUser(null);
    setIsLoggedIn(false);
    setSavedArticles([]);
    showToast("You have been signed out.", { type: "info" });

    if (location.pathname === "/saved-news") {
      navigate("/");
    }
  };

  const handleOpenLoginModal = useCallback(() => {
    setActiveModal("login");
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const handleSwitchToRegister = useCallback(() => {
    setActiveModal("register");
  }, []);

  const handleSwitchToLogin = useCallback(() => {
    setActiveModal("login");
  }, []);

  const handleSaveArticle = async (article) => {
    if (!isLoggedIn) {
      setActiveModal("login");
      return;
    }

    try {
      const articleWithKeyword = {
        ...article,
        keyword: article.keyword || currentSearchKeyword || "General",
      };
      const savedArticle = await saveArticle(articleWithKeyword);
      setSavedArticles((prev) => {
        if (prev.some((item) => item.url === savedArticle.url)) {
          return prev;
        }
        return [savedArticle, ...prev];
      });
      showToast("Saved to your reading list", { type: "success" });
    } catch (err) {
      console.error("Error saving article:", err);
    }
  };

  const handleRemoveArticle = async (article) => {
    const matchingSaved = savedArticles.find(
      (item) =>
        item.url === article.url || (article._id && item._id === article._id),
    );
    const identifier = matchingSaved?._id || article._id || article.url;

    try {
      await removeArticle(identifier);
      setSavedArticles((prev) =>
        prev.filter(
          (saved) =>
            saved.url !== article.url &&
            (!identifier || saved._id !== identifier),
        ),
      );

      const restoreTarget = matchingSaved || article;
      showToast("Removed from saved articles", {
        type: "info",
        actionLabel: "Undo",
        onAction: () => {
          handleSaveArticle(restoreTarget);
        },
      });
    } catch (err) {
      console.error("Error removing article:", err);
    }
  };

  const isArticleSaved = useCallback(
    (article) => savedArticles.some((saved) => saved.url === article.url),
    [savedArticles],
  );

  return (
    <div className="app">
      <Header
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        onOpenLoginModal={handleOpenLoginModal}
        onLogout={handleLogout}
        currentPath={location.pathname}
        savedCount={savedArticles.length}
      />
      <Routes>
        <Route
          path="/"
          element={
            <Main
              articles={articles}
              isLoading={isLoading}
              hasSearched={hasSearched}
              error={error}
              visibleCards={visibleCards}
              currentSearchKeyword={currentSearchKeyword}
              isDemoFeed={isDemoFeed}
              feedProvider={feedProvider}
              onSearch={handleSearch}
              onShowMore={showMoreCards}
              isLoggedIn={isLoggedIn}
              onSaveArticle={handleSaveArticle}
              onRemoveArticle={handleRemoveArticle}
              isArticleSaved={isArticleSaved}
              onOpenLoginModal={handleOpenLoginModal}
            />
          }
        />
        <Route
          path="/saved-news"
          element={
            <SavedNews
              savedArticles={savedArticles}
              isLoggedIn={isLoggedIn}
              currentUser={currentUser}
              onRemoveArticle={handleRemoveArticle}
              onOpenLoginModal={handleOpenLoginModal}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />

      <LoginModal
        isOpen={activeModal === "login"}
        onClose={handleCloseModal}
        onLogin={handleLogin}
        onSwitchToRegister={handleSwitchToRegister}
      />

      <RegisterModal
        isOpen={activeModal === "register"}
        onClose={handleCloseModal}
        onRegister={handleRegister}
        onSwitchToLogin={handleSwitchToLogin}
      />

      <SuccessModal
        isOpen={activeModal === "success"}
        onClose={handleCloseModal}
        onSignInClick={handleSwitchToLogin}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
