import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Text,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

const LoadingSpinner = ({
  size = 'large',
  color = colors.primary[500],
  message = '',
  fullScreen = false,
  overlay = false,
}) => {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const content = (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <Animated.View style={{ opacity: pulseAnim }}>
        <ActivityIndicator size={size} color={color} />
      </Animated.View>
      {message ? (
        <Text style={styles.message}>{message}</Text>
      ) : null}
    </View>
  );

  if (overlay) {
    return <View style={styles.overlay}>{content}</View>;
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 15, 35, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  message: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 12,
  },
});

export default LoadingSpinner;
