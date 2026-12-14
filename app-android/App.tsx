import { useEffect, useRef } from 'react';
import { BackHandler, Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Constants from 'expo-constants';
import html from './web.generated';

// Feste Adresse: Unter ihr speichert die WebView die Daten der App (localStorage).
// Diese Daten gehören der Android-App und werden nicht gelöscht, wenn man in Chrome die Browserdaten löscht.
const extra = (Constants.expoConfig?.extra ?? {}) as { baseUrl?: string; color?: string };
const BASE_URL = extra.baseUrl ?? 'https://app.local/';
const COLOR = extra.color ?? '#000000';

// Zurück-Taste: zuerst darf die Web-App reagieren (window.__rnBack), sonst wird die App geschlossen.
const BACK_JS = `(function(){var h=false;try{h=!!(window.__rnBack&&window.__rnBack());}catch(e){}
window.ReactNativeWebView.postMessage(JSON.stringify({type:'back',handled:h}));})();true;`;

export default function App() {
  // Eigener Typ für die Referenz: die Typdefinitionen von react-native-webview passen hier nicht zu React 19
  const web = useRef<{ injectJavaScript: (js: string) => void } | null>(null);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      web.current?.injectJavaScript(BACK_JS);
      return true;
    });
    return () => sub.remove();
  }, []);

  async function onMessage(e: WebViewMessageEvent) {
    let msg: { type?: string; handled?: boolean; name?: string; text?: string };
    try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (msg.type === 'back' && !msg.handled) BackHandler.exitApp();
    if (msg.type === 'share' && msg.name && typeof msg.text === 'string') {
      // Datei teilen bzw. speichern (z.B. in Drive, per Mail, „In Dateien speichern“)
      const f = new File(Paths.cache, msg.name.replace(/[^\w.\-]/g, '_'));
      f.create({ overwrite: true });
      await f.write(msg.text);
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: msg.name });
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: COLOR }]} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <WebView
          ref={web as never}
          source={{ html, baseUrl: BASE_URL }}
          originWhitelist={['*']}
          domStorageEnabled
          javaScriptEnabled
          allowFileAccess
          mediaPlaybackRequiresUserAction={false}
          setSupportMultipleWindows={false}
          overScrollMode="never"
          textZoom={100}
          onMessage={onMessage}
          style={styles.root}
          androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
