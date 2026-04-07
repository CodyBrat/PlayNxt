import { useState, useEffect } from 'react';

/**
 * Network status hook — monitors connectivity
 * Falls back gracefully if NetInfo not available
 */
const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionType, setConnectionType] = useState('unknown');

  useEffect(() => {
    let unsubscribe;
    try {
      const NetInfo = require('@react-native-community/netinfo').default;
      unsubscribe = NetInfo.addEventListener((state) => {
        setIsConnected(state.isConnected ?? true);
        setConnectionType(state.type);
      });
    } catch (e) {
      // NetInfo not available, assume connected
    }
    return () => unsubscribe?.();
  }, []);

  return { isConnected, connectionType, isOffline: !isConnected };
};

export default useNetworkStatus;
