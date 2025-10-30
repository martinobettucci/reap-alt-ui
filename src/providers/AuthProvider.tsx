import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react';

const STORAGE_KEY = 'reap_api_key';
const STORAGE_REMEMBER_KEY = 'reap_api_key_remember';

interface AuthContextValue {
  apiKey: string | null;
  isRemembered: boolean;
  setApiKey: (key: string, options?: { remember: boolean }) => void;
  clearApiKey: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readInitialState = (): { apiKey: string | null; isRemembered: boolean } => {
  if (typeof window === 'undefined') {
    return { apiKey: null, isRemembered: false };
  }

  const storedRemember = window.localStorage.getItem(STORAGE_REMEMBER_KEY);
  const isRemembered = storedRemember === 'true';
  const storedKey = isRemembered ? window.localStorage.getItem(STORAGE_KEY) : null;

  return {
    apiKey: storedKey || null,
    isRemembered
  };
};

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [{ apiKey: stateKey, isRemembered: stateRemembered }, setState] = useState(() =>
    readInitialState()
  );

  const setApiKey = useCallback((key: string, options?: { remember: boolean }) => {
    const remember = options?.remember ?? stateRemembered;

    setState({ apiKey: key, isRemembered: remember });

    if (typeof window !== 'undefined') {
      if (remember) {
        window.localStorage.setItem(STORAGE_KEY, key);
        window.localStorage.setItem(STORAGE_REMEMBER_KEY, 'true');
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.setItem(STORAGE_REMEMBER_KEY, 'false');
      }
    }
  }, [stateRemembered]);

  const clearApiKey = useCallback(() => {
    setState({ apiKey: null, isRemembered: false });

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(STORAGE_REMEMBER_KEY);
    }
  }, []);

  const value = useMemo(
    () => ({
      apiKey: stateKey,
      isRemembered: stateRemembered,
      setApiKey,
      clearApiKey
    }),
    [stateKey, stateRemembered, setApiKey, clearApiKey]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
