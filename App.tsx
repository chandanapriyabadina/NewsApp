// App.tsx

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { AppState, AppStateStatus } from 'react-native';
import { store } from './src/store';
import { hydrateFromStorage, loadInitialArticles } from './src/store/slices/articlesSlice';
import AppNavigator from './src/navigation/AppNavigator';

function AppContent() {
  useEffect(() => {
    store.dispatch(hydrateFromStorage()).then(() => {
      const state = store.getState().articles;
      if (state.articles.length === 0) {
        store.dispatch(loadInitialArticles());
      }
    });
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') console.log('App active');
      else console.log('App backgrounded — data persisted');
    });
    return () => { subscription.remove(); };
  }, []);

  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
