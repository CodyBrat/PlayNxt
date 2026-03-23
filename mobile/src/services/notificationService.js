import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import api from './api';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const notificationService = {
  // Request permissions
  requestPermissions: async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Push notification permissions not granted');
      return false;
    }

    return true;
  },

  // Get push token
  getPushToken: async () => {
    try {
      const hasPermission = await notificationService.requestPermissions();
      if (!hasPermission) return null;

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
        });
      }

      const token = await Notifications.getExpoPushTokenAsync();
      return token.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  },

  // Register token with backend
  registerToken: async (token) => {
    try {
      await api.post('/notifications/register', { token, platform: Platform.OS });
    } catch (error) {
      console.error('Error registering push token:', error);
    }
  },

  // Schedule local notification
  scheduleLocalNotification: async (title, body, data = {}, seconds = 1) => {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: true },
      trigger: { seconds },
    });
  },

  // Add notification listener
  addNotificationResponseListener: (handler) => {
    return Notifications.addNotificationResponseReceivedListener(handler);
  },

  // Add received listener
  addNotificationReceivedListener: (handler) => {
    return Notifications.addNotificationReceivedListener(handler);
  },
};

export default notificationService;
