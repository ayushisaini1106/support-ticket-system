const AUTH_CHANGE_EVENT = "ticketflow:auth-change";
let cachedUserJson;
let cachedUserValue = null;

export const saveAuth = (token, user) => {
  if (typeof window !== "undefined") {
    sessionStorage.setItem("accessToken", token);
    sessionStorage.setItem("user", JSON.stringify(user));
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
};

export const getToken = () => {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem("accessToken");
  }
  return null;
};

export const getUser = () => {
  if (typeof window !== "undefined") {
    const user = sessionStorage.getItem("user");
    if (!user) return null;
    if (user === cachedUserJson) return cachedUserValue;

    try {
      cachedUserValue = JSON.parse(user);
      cachedUserJson = user;
      return cachedUserValue;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");
      cachedUserJson = null;
      cachedUserValue = null;
      return null;
    }
  }
  return null;
};

export const logout = () => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
};

export const subscribeToAuthChanges = (callback) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => window.removeEventListener(AUTH_CHANGE_EVENT, callback);
};