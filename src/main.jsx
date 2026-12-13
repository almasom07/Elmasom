import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import App from './App.jsx';
import './styles.css';

// Keep the native chrome consistent with Elmasom's black-and-gold storefront.
async function configureNativeShell() {
  if (!Capacitor.isNativePlatform()) return;

  document.documentElement.classList.add('native-app');

  try {
    // LIGHT uses light status-bar icons/text, readable on the dark storefront and welcome screen.
    await StatusBar.setStyle({ style: Style.Light });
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

// Route external web links and window.open calls through Android's native browser tab.
if (Capacitor.isNativePlatform()) {
  const openExternalWebUrl = (value) => {
    try {
      const url = new URL(String(value), window.location.href);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
      Browser.open({ url: url.href, toolbarColor: '#10100f' }).catch((error) => {
        console.warn('Could not open external link:', error);
      });
    } catch (error) {
      console.warn('Ignored invalid external link:', error);
    }
  };

  document.addEventListener('click', (event) => {
    const anchor = event.target instanceof Element
      ? event.target.closest('a[target="_blank"]')
      : null;
    if (!anchor || !anchor.href) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      event.preventDefault();
      event.stopPropagation();
      openExternalWebUrl(url.href);
    }
  }, true);

  window.open = (url) => {
    openExternalWebUrl(url);
    return null;
  };
}

// Handle Android's system back button: close the topmost storefront panel first.
// Exit the app only when there is no open panel and no in-app history to return to.
if (Capacitor.isNativePlatform()) {
  CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const overlays = document.querySelectorAll('.overlay');
    const topOverlay = overlays.length ? overlays[overlays.length - 1] : null;
    const closeButton = topOverlay?.querySelector('.drawer-head button.icon-btn');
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
