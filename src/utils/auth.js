const SESSION_STORAGE_KEY = "newsexplorer_session";
const USERS_STORAGE_KEY = "newsexplorer_users";

const readRegisteredUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveRegisteredUsers = (users) => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
};

const formatDisplayName = (rawName) => {
  const cleaned = (rawName || "Reader").trim();
  if (!cleaned) {
    return "Reader";
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

export const getStoredSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearStoredSession = () => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

const persistSession = (session) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
};

export const authorize = (credentials) => {
  return new Promise((resolve, reject) => {
    const { email, password } = credentials;

    if (!email || !password) {
      reject(new Error("Email and password are required."));
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    setTimeout(() => {
      if (normalizedEmail === "wrong@email.com") {
        reject(new Error("Incorrect email or password."));
        return;
      }

      const registeredUsers = readRegisteredUsers();
      const matchedUser = registeredUsers.find(
        (user) => user.email === normalizedEmail,
      );

      const fallbackName = normalizedEmail.includes("@")
        ? normalizedEmail.split("@")[0].replace(/[._-]+/g, " ")
        : "Reader";

      const displayName = matchedUser
        ? matchedUser.name
        : normalizedEmail === "demo@newsexplorer.app"
          ? "Halil"
          : formatDisplayName(fallbackName);

      const session = {
        token: `ne-jwt-${Date.now()}`,
        name: displayName,
        email: normalizedEmail,
      };

      persistSession(session);
      resolve(session);
    }, 450);
  });
};

export const register = (userData) => {
  return new Promise((resolve, reject) => {
    const { email, password, name } = userData;

    if (!email || !password || !name) {
      reject(new Error("All fields are required."));
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const displayName = formatDisplayName(name);

    setTimeout(() => {
      if (normalizedEmail === "existing@email.com") {
        reject(new Error("An account with this email already exists."));
        return;
      }

      const registeredUsers = readRegisteredUsers();
      const filtered = registeredUsers.filter(
        (user) => user.email !== normalizedEmail,
      );
      filtered.push({
        email: normalizedEmail,
        name: displayName,
      });
      saveRegisteredUsers(filtered);

      resolve({
        token: `ne-jwt-${Date.now()}`,
        name: displayName,
        email: normalizedEmail,
      });
    }, 450);
  });
};

export const checkToken = (token) => {
  return new Promise((resolve, reject) => {
    const session = getStoredSession();
    if (!token || !session || session.token !== token) {
      reject(new Error("Invalid session token."));
      return;
    }

    resolve({
      data: {
        name: session.name,
        email: session.email,
      },
    });
  });
};
