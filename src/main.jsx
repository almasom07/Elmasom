import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import App from './App.jsx';
import './styles.css';

// Keep the native chrome consistent with Elmasom's black-and-gold storefront.
async function configureNativeShell() {
  if (!Capacitor.isNativePlatform()) return;

  document.documentElement.classList.add('native-app');

  try {
    // DARK means light status-bar text, suitable for the dark storefront header.
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#10100f' });
  } catch (error) {
    console.warn('Native status bar setup was skipped:', error);
  }

  // Hide the launch screen only after the storefront has mounted.
  requestAnimationFrame(() => {
    SplashScreen.hide().catch((error) => {
      console.warn('Native splash screen could not be hidden:', error);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

configureNativeShell();

// Handle Android's system back button: close the topmost storefront panel first.
// Exit the app only when there is no open panel and no in-app history to return to.
if (Capacitor.isNativePlatform()) {
  CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const closeButton = document.querySelector('.overlay .drawer-head button.icon-btn');
    if (closeButton) {
      closeButton.click();
      return;
    }

    if (canGoBack) {
      window.history.back();
      return;
    }

    CapacitorApp.exitApp().catch((error) => {
      console.warn('Native app could not exit cleanly:', error);
    });
  });
}
