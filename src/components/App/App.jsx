import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import Header from "../Header/Header";
import Main from "../Main/Main";
import Footer from "../Footer/Footer";
import SavedNews from "../SavedNews/SavedNews";
import LoginModal from "../LoginModal/LoginModal";
import RegisterModal from "../RegisterModal/RegisterModal";
import SuccessModal from "../SuccessModal/SuccessModal";
import ArticleDrawer from "../ArticleDrawer/ArticleDrawer";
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
const RECENT_SEARCHES_KEY = "newsexplorer_recent_searches";
const THEME_STORAGE_KEY = "newsexplorer_theme";
const MAX_RECENT_SEARCHES = 5;

const readLastSearch = () => {
  try {
    const raw = sessionStorage.getItem(LAST_SEARCH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readRecentSearches = () => {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_SEARCHES) : [];
  } catch {
    return [];
  }
};

const getInitialTheme = () => {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") {
      return attr;
    }
  }
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return "light";
};

const AppContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const cachedSearch = readLastSearch();

  const [theme, setTheme] = useState(getInitialTheme);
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
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const [drawerState, setDrawerState] = useState({
    article: null,
    list: [],
  });
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const initialUrlQueryHandledRef = useRef(false);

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

  // Sync theme to document root & meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#12141b" : "#1a1b22");
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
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
    } else if (currentSearchKeyword && hasSearched) {
      document.title = `${currentSearchKeyword} — NewsExplorer`;
    } else {
      document.title = "NewsExplorer — Global News & Personal Reading List";
    }
  }, [location.pathname, currentSearchKeyword, hasSearched]);

  const recordRecentSearch = useCallback((term) => {
    const trimmed = term.trim();
    if (!trimmed) {
      return;
    }
    setRecentSearches((prev) => {
      const updated = [
        trimmed,
        ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT_SEARCHES);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const handleClearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSearch = useCallback(
    async (searchQuery, options = {}) => {
      const trimmed = searchQuery.trim();
      if (!trimmed) {
        return;
      }

      setIsLoading(true);
      setError("");
      setHasSearched(true);
      setVisibleCards(3);
      setCurrentSearchKeyword(trimmed);
      recordRecentSearch(trimmed);

      if (!options.skipUrlSync && location.pathname === "/") {
        setSearchParams({ q: trimmed }, { replace: true });
      }

      try {
        const today = new Date();
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 7);

        const result = await fetchNews(
          trimmed,
          weekAgo.toISOString().split("T")[0],
          today.toISOString().split("T")[0],
          30,
        );

        setIsDemoFeed(Boolean(result.isDemoFeed));
        setFeedProvider(result.provider || "");

        if (result.articles.length === 0) {
          setError(
            `No articles matched "${trimmed}". Try another topic or pick one of the suggestions below.`,
          );
          setArticles([]);
        } else {
          setArticles(result.articles);
          try {
            sessionStorage.setItem(
              LAST_SEARCH_KEY,
              JSON.stringify({
                keyword: trimmed,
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
    },
    [location.pathname, recordRecentSearch, setSearchParams],
  );

  // Trigger search automatically if a shareable /?q= query is in the URL
  useEffect(() => {
    if (initialUrlQueryHandledRef.current || location.pathname !== "/") {
      return;
    }
    const urlQuery = (searchParams.get("q") || "").trim();
    if (urlQuery) {
      initialUrlQueryHandledRef.current = true;
      handleSearch(urlQuery, { skipUrlSync: true });
    }
  }, [location.pathname, searchParams, handleSearch]);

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
    (article) =>
      Boolean(article && savedArticles.some((saved) => saved.url === article.url)),
    [savedArticles],
  );

  // Quick-Read Article Drawer navigation
  const handleOpenArticle = useCallback((article, list = []) => {
    setDrawerState({
      article,
      list: list.length > 0 ? list : [article],
    });
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerState({ article: null, list: [] });
  }, []);

  const activeDrawerIndex = drawerState.article
    ? drawerState.list.findIndex((item) => item.url === drawerState.article.url)
    : -1;

  const handlePrevDrawerArticle = useCallback(() => {
    if (activeDrawerIndex > 0) {
      setDrawerState((prev) => ({
        ...prev,
        article: prev.list[activeDrawerIndex - 1],
      }));
    }
  }, [activeDrawerIndex]);

  const handleNextDrawerArticle = useCallback(() => {
    if (
      activeDrawerIndex >= 0 &&
      activeDrawerIndex < drawerState.list.length - 1
    ) {
      setDrawerState((prev) => ({
        ...prev,
        article: prev.list[activeDrawerIndex + 1],
      }));
    }
  }, [activeDrawerIndex, drawerState.list.length]);

  return (
    <div className="app">
      <Header
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        onOpenLoginModal={handleOpenLoginModal}
        onLogout={handleLogout}
        currentPath={location.pathname}
        savedCount={savedArticles.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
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
              recentSearches={recentSearches}
              onClearRecentSearches={handleClearRecentSearches}
              onSearch={handleSearch}
              onShowMore={showMoreCards}
              isLoggedIn={isLoggedIn}
              onSaveArticle={handleSaveArticle}
              onRemoveArticle={handleRemoveArticle}
              isArticleSaved={isArticleSaved}
              onOpenLoginModal={handleOpenLoginModal}
              onOpenArticle={handleOpenArticle}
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
              onOpenArticle={handleOpenArticle}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />

      <ArticleDrawer
        article={drawerState.article}
        onClose={handleCloseDrawer}
        isLoggedIn={isLoggedIn}
        isSaved={isArticleSaved(drawerState.article)}
        onSaveArticle={handleSaveArticle}
        onRemoveArticle={handleRemoveArticle}
        onOpenLoginModal={handleOpenLoginModal}
        onCopySuccess={(msg) => showToast(msg, { type: "success" })}
        hasPrev={activeDrawerIndex > 0}
        hasNext={
          activeDrawerIndex >= 0 &&
          activeDrawerIndex < drawerState.list.length - 1
        }
        onPrev={handlePrevDrawerArticle}
        onNext={handleNextDrawerArticle}
      />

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
