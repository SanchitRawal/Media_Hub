import * as Notifications from 'expo-notifications';
import { NOTIFICATION_DELAYS } from '../constants';

// Configure notification handler
export const configureNotifications = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

// Request notification permissions
export const requestNotificationPermissions = async () => {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') {
      console.log('[v0] Notification permissions granted');
      return true;
    } else {
      console.log('[v0] Notification permissions not granted');
      return false;
    }
  } catch (error) {
    console.log('[v0] Error requesting notification permissions:', error);
    return false;
  }
};

// Send info notification
export const sendInfoNotification = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Info Notification',
        body: 'This is an informational notification. You are exploring the WebView!',
        sound: true,
        data: { type: 'info' },
      },
      trigger: { seconds: NOTIFICATION_DELAYS.infoButton },
    });
    console.log('[v0] Info notification scheduled');
  } catch (error) {
    console.log('[v0] Error sending info notification:', error);
  }
};

// Send video notification with navigation
export const sendVideoNotification = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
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
    console.log('[v0] Video notification scheduled');
  } catch (error) {
    console.log('[v0] Error sending video notification:', error);
  }
};

// Send WebView load notification
export const sendWebViewLoadNotification = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Welcome!',
        body: 'WebView has loaded successfully. Explore the website!',
        sound: true,
        data: { type: 'welcome' },
      },
      trigger: { seconds: NOTIFICATION_DELAYS.webviewLoad },
    });
    console.log('[v0] WebView load notification scheduled');
  } catch (error) {
    console.log('[v0] Error sending WebView load notification:', error);
  }
};

// Listen for notification responses
export const setupNotificationResponseListener = (
  onVideoNotification?: () => void
) => {
  const subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;
      console.log('[v0] Notification response received:', data);

      if (data?.action === 'open_video' && onVideoNotification) {
        onVideoNotification();
      }
    }
  );

  return subscription;
};

// Clear all scheduled notifications
export const clearAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('[v0] All notifications cleared');
  } catch (error) {
    console.log('[v0] Error clearing notifications:', error);
  }
};
