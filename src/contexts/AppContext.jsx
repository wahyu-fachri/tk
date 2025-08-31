'use client';
import { createContext, useContext, useReducer, useMemo, useCallback } from 'react';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  theme: 'light',
  notifications: [],
  loading: false,
  error: null,
  gallery: {
    items: [],
    loading: false,
    error: null,
    activeCategory: 'semua'
  },
  news: {
    items: [],
    loading: false,
    error: null,
    activeCategory: 'semua'
  },
  ui: {
    sidebarOpen: false,
    modalOpen: false,
    activeModal: null
  }
};

// Action types
const ActionTypes = {
  SET_USER: 'SET_USER',
  SET_AUTHENTICATED: 'SET_AUTHENTICATED',
  SET_THEME: 'SET_THEME',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_GALLERY_ITEMS: 'SET_GALLERY_ITEMS',
  SET_GALLERY_LOADING: 'SET_GALLERY_LOADING',
  SET_GALLERY_ERROR: 'SET_GALLERY_ERROR',
  SET_GALLERY_CATEGORY: 'SET_GALLERY_CATEGORY',
  SET_NEWS_ITEMS: 'SET_NEWS_ITEMS',
  SET_NEWS_LOADING: 'SET_NEWS_LOADING',
  SET_NEWS_ERROR: 'SET_NEWS_ERROR',
  SET_NEWS_CATEGORY: 'SET_NEWS_CATEGORY',
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_MODAL: 'SET_MODAL',
  CLOSE_MODAL: 'CLOSE_MODAL'
};

// Reducer function
function appReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_USER:
      return { ...state, user: action.payload };
    
    case ActionTypes.SET_AUTHENTICATED:
      return { ...state, isAuthenticated: action.payload };
    
    case ActionTypes.SET_THEME:
      return { ...state, theme: action.payload };
    
    case ActionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, action.payload]
      };
    
    case ActionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };
    
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload };
    
    case ActionTypes.SET_GALLERY_ITEMS:
      return {
        ...state,
        gallery: { ...state.gallery, items: action.payload }
      };
    
    case ActionTypes.SET_GALLERY_LOADING:
      return {
        ...state,
        gallery: { ...state.gallery, loading: action.payload }
      };
    
    case ActionTypes.SET_GALLERY_ERROR:
      return {
        ...state,
        gallery: { ...state.gallery, error: action.payload }
      };
    
    case ActionTypes.SET_GALLERY_CATEGORY:
      return {
        ...state,
        gallery: { ...state.gallery, activeCategory: action.payload }
      };
    
    case ActionTypes.SET_NEWS_ITEMS:
      return {
        ...state,
        news: { ...state.news, items: action.payload }
      };
    
    case ActionTypes.SET_NEWS_LOADING:
      return {
        ...state,
        news: { ...state.news, loading: action.payload }
      };
    
    case ActionTypes.SET_NEWS_ERROR:
      return {
        ...state,
        news: { ...state.news, error: action.payload }
      };
    
    case ActionTypes.SET_NEWS_CATEGORY:
      return {
        ...state,
        news: { ...state.news, activeCategory: action.payload }
      };
    
    case ActionTypes.TOGGLE_SIDEBAR:
      return {
        ...state,
        ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen }
      };
    
    case ActionTypes.SET_MODAL:
      return {
        ...state,
        ui: { ...state.ui, modalOpen: true, activeModal: action.payload }
      };
    
    case ActionTypes.CLOSE_MODAL:
      return {
        ...state,
        ui: { ...state.ui, modalOpen: false, activeModal: null }
      };
    
    default:
      return state;
  }
}

// Create contexts
const AppContext = createContext();
const AppDispatchContext = createContext();

// Provider component
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Individual action callbacks
  const setUser = useCallback((user) => {
    dispatch({ type: ActionTypes.SET_USER, payload: user });
  }, []);

  const setAuthenticated = useCallback((isAuth) => {
    dispatch({ type: ActionTypes.SET_AUTHENTICATED, payload: isAuth });
  }, []);

  const setTheme = useCallback((theme) => {
    dispatch({ type: ActionTypes.SET_THEME, payload: theme });
    localStorage.setItem('theme', theme);
  }, []);

  const addNotification = useCallback((notification) => {
    const id = Date.now().toString();
    dispatch({
      type: ActionTypes.ADD_NOTIFICATION,
      payload: { ...notification, id }
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      dispatch({ type: ActionTypes.REMOVE_NOTIFICATION, payload: id });
    }, 5000);
  }, []);

  const removeNotification = useCallback((id) => {
    dispatch({ type: ActionTypes.REMOVE_NOTIFICATION, payload: id });
  }, []);

  const setLoading = useCallback((loading) => {
    dispatch({ type: ActionTypes.SET_LOADING, payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: ActionTypes.SET_ERROR, payload: error });
  }, []);

  // Gallery actions
  const setGalleryItems = useCallback((items) => {
    dispatch({ type: ActionTypes.SET_GALLERY_ITEMS, payload: items });
  }, []);

  const setGalleryLoading = useCallback((loading) => {
    dispatch({ type: ActionTypes.SET_GALLERY_LOADING, payload: loading });
  }, []);

  const setGalleryError = useCallback((error) => {
    dispatch({ type: ActionTypes.SET_GALLERY_ERROR, payload: error });
  }, []);

  const setGalleryCategory = useCallback((category) => {
    dispatch({ type: ActionTypes.SET_GALLERY_CATEGORY, payload: category });
  }, []);

  // News actions
  const setNewsItems = useCallback((items) => {
    dispatch({ type: ActionTypes.SET_NEWS_ITEMS, payload: items });
  }, []);

  const setNewsLoading = useCallback((loading) => {
    dispatch({ type: ActionTypes.SET_NEWS_LOADING, payload: loading });
  }, []);

  const setNewsError = useCallback((error) => {
    dispatch({ type: ActionTypes.SET_NEWS_ERROR, payload: error });
  }, []);

  const setNewsCategory = useCallback((category) => {
    dispatch({ type: ActionTypes.SET_NEWS_CATEGORY, payload: category });
  }, []);

  // UI actions
  const toggleSidebar = useCallback(() => {
    dispatch({ type: ActionTypes.TOGGLE_SIDEBAR });
  }, []);

  const setModal = useCallback((modal) => {
    dispatch({ type: ActionTypes.SET_MODAL, payload: modal });
  }, []);

  const closeModal = useCallback(() => {
    dispatch({ type: ActionTypes.CLOSE_MODAL });
  }, []);

  // Memoized actions object
  const actions = useMemo(() => ({
    setUser,
    setAuthenticated,
    setTheme,
    addNotification,
    removeNotification,
    setLoading,
    setError,
    setGalleryItems,
    setGalleryLoading,
    setGalleryError,
    setGalleryCategory,
    setNewsItems,
    setNewsLoading,
    setNewsError,
    setNewsCategory,
    toggleSidebar,
    setModal,
    closeModal
  }), [
    setUser,
    setAuthenticated,
    setTheme,
    addNotification,
    removeNotification,
    setLoading,
    setError,
    setGalleryItems,
    setGalleryLoading,
    setGalleryError,
    setGalleryCategory,
    setNewsItems,
    setNewsLoading,
    setNewsError,
    setNewsCategory,
    toggleSidebar,
    setModal,
    closeModal
  ]);

  // Memoized context values
  const contextValue = useMemo(() => ({ state, actions }), [state, actions]);

  return (
    <AppContext.Provider value={contextValue}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppContext.Provider>
  );
}

// Custom hooks
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext);
  if (!dispatch) {
    throw new Error('useAppDispatch must be used within an AppProvider');
  }
  return dispatch;
}

// Selector hooks for specific state slices
export function useAuth() {
  const { state } = useAppContext();
  return useMemo(() => ({
    user: state.user,
    isAuthenticated: state.isAuthenticated
  }), [state.user, state.isAuthenticated]);
}

export function useGallery() {
  const { state } = useAppContext();
  return useMemo(() => state.gallery, [state.gallery]);
}

export function useNews() {
  const { state } = useAppContext();
  return useMemo(() => state.news, [state.news]);
}

export function useUI() {
  const { state } = useAppContext();
  return useMemo(() => state.ui, [state.ui]);
}

export function useNotifications() {
  const { state } = useAppContext();
  return useMemo(() => state.notifications, [state.notifications]);
}

export { ActionTypes };