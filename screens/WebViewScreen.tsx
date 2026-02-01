import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import WebView from 'react-native-webview';
import * as Notifications from 'expo-notifications';
import { NOTIFICATION_DELAYS, COLORS } from '../constants';
import { setupNotificationResponseListener } from '../services/notificationService';

function WebViewScreen() {
  const navigation = useNavigation();
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Bonus: Send notification when WebView finishes loading
  const handleWebViewLoadEnd = async () => {
    setIsLoading(false);
    console.log('[v0] WebView finished loading');

    // Send welcome notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Welcome!',
        body: 'WebView has loaded successfully. Explore the website!',
        sound: true,
      },
      trigger: { seconds: NOTIFICATION_DELAYS.webviewLoad },
    });
  };

  // Notification 1: Simple Info Notification
  const sendInfoNotification = async () => {
    console.log('[v0] Sending info notification');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Info Notification',
        body: 'This is an informational notification. You are exploring the WebView!',
        sound: true,
        data: { type: 'info' },
      },
      trigger: { seconds: NOTIFICATION_DELAYS.infoButton },
    });
  };

  // Notification 2: Alert with Video Player Navigation
  const sendVideoNotification = async () => {
    console.log('[v0] Sending video notification');

    // Schedule notification with a delay
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Video Ready!',
        body: 'A new video stream is ready. Tap to watch!',
        sound: true,
        data: {
          type: 'video',
          action: 'open_video',
        },
      },
      trigger: { seconds: NOTIFICATION_DELAYS.videoButton },
    });

    // response handling is done by the centralized listener set in `useEffect`
  };

  // Setup a notification response listener once to handle navigation when a notification
  // with action `open_video` is tapped.
  React.useEffect(() => {
    const subscription = setupNotificationResponseListener(() => {
      console.log('[v0] Opening video player from notification (listener)');
      (navigation as any).navigate('VideoPlayer');
    });

    return () => {
      try {
        subscription?.remove?.();
      } catch (e) {
        // ignore removal errors
      }
    };
  }, [navigation]);

  const handleWebViewError = (error: any) => {
    console.log('[v0] WebView error:', error);
    Alert.alert('WebView Error', 'Failed to load website');
  };

  return (
    <View style={styles.container}>
      {/* WebView */}
      <View style={styles.webviewContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: 'https://www.example.com' }}
          style={styles.webview}
          onLoadEnd={handleWebViewLoadEnd}
          onError={handleWebViewError}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6366f1" />
              <Text style={styles.loadingText}>Loading website...</Text>
            </View>
          )}
        />
      </View>

      {/* Notification Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.infoButton]}
          onPress={sendInfoNotification}
        >
          <Text style={styles.buttonText}>Send Info Notification</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.videoButton]}
          onPress={sendVideoNotification}
        >
          <Text style={styles.buttonText}>Send Video Notification</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.navigateButton]}
          onPress={() => (navigation as any).navigate('VideoPlayer')}
        >
          <Text style={styles.buttonText}>Go to Video Player</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  webviewContainer: {
    flex: 1,
    marginBottom: 10,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoButton: {
    backgroundColor: COLORS.info,
  },
  videoButton: {
    backgroundColor: COLORS.warning,
  },
  navigateButton: {
    backgroundColor: COLORS.success,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WebViewScreen;
