#!/bin/bash
# Part 2: Days 15-28 — Mobile App Setup & Product Screens
# Feb 13 – Feb 26, 2026

set -e

commit_day() {
  local date="$1"
  local msg="$2"
  git add -A
  GIT_AUTHOR_DATE="$date" GIT_COMMITTER_DATE="$date" git commit -m "$msg"
}

# ============================================================
# DAY 15 — Feb 13: React Native project initialization
# ============================================================
mkdir -p mobile/assets
mkdir -p mobile/src

cat > mobile/package.json << 'EOF'
{
  "name": "playnxt-mobile",
  "version": "1.0.0",
  "main": "App.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "lint": "eslint .",
    "test": "jest"
  },
  "dependencies": {
    "expo": "~50.0.0",
    "expo-status-bar": "~1.11.1",
    "react": "18.2.0",
    "react-native": "0.73.2",
    "react-native-safe-area-context": "4.8.2",
    "react-native-screens": "~3.29.0",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/native-stack": "^6.9.17",
    "@react-navigation/bottom-tabs": "^6.5.11",
    "@react-native-async-storage/async-storage": "1.21.0",
    "axios": "^1.6.2",
    "react-native-vector-icons": "^10.0.2",
    "expo-image-picker": "~14.7.1",
    "expo-linear-gradient": "~12.5.0",
    "react-native-gesture-handler": "~2.14.0",
    "react-native-reanimated": "~3.6.1"
  },
  "devDependencies": {
    "@babel/core": "^7.24.0",
    "eslint": "^8.53.0",
    "jest": "^29.7.0"
  },
  "private": true
}
EOF

cat > mobile/app.json << 'EOF'
{
  "expo": {
    "name": "PlayNxt",
    "slug": "playnxt",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "backgroundColor": "#0F0F23",
      "resizeMode": "contain"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.playnxt.app",
      "buildNumber": "1"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#0F0F23"
      },
      "package": "com.playnxt.app",
      "versionCode": 1
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-image-picker"
    ]
  }
}
EOF

cat > mobile/babel.config.js << 'EOF'
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
    ],
  };
};
EOF

cat > mobile/.gitignore << 'EOF'
node_modules/
.expo/
dist/
npm-debug.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision
*.orig.*
web-build/
.env
EOF

cat > mobile/App.js << 'EOF'
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <Text style={styles.title}>PlayNxt</Text>
        <Text style={styles.subtitle}>Your premium shopping destination</Text>
        <StatusBar style="light" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F23',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#8B8BA7',
    marginTop: 8,
    letterSpacing: 1,
  },
});
EOF

commit_day "2026-02-13T10:00:00+05:30" "feat: initialize React Native mobile app with Expo"

# ============================================================
# DAY 16 — Feb 14: Theme and design system
# ============================================================
mkdir -p mobile/src/theme

cat > mobile/src/theme/colors.js << 'EOF'
export const colors = {
  // Primary palette
  primary: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    300: '#A5B4FC',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
    800: '#3730A3',
    900: '#312E81',
  },

  // Accent colors
  accent: {
    coral: '#FF6B6B',
    amber: '#F59E0B',
    emerald: '#10B981',
    cyan: '#06B6D4',
    purple: '#8B5CF6',
    pink: '#EC4899',
  },

  // Neutral palette (dark theme)
  dark: {
    bg: '#0F0F23',
    surface: '#1A1A2E',
    surfaceLight: '#252547',
    card: '#16213E',
    border: '#2A2A4A',
    borderLight: '#3D3D6B',
  },

  // Text colors
  text: {
    primary: '#FFFFFF',
    secondary: '#B4B4D0',
    tertiary: '#8B8BA7',
    muted: '#5C5C7B',
    inverse: '#0F0F23',
  },

  // Status colors
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },

  // Gradient presets
  gradients: {
    primary: ['#6366F1', '#8B5CF6'],
    accent: ['#EC4899', '#F59E0B'],
    dark: ['#0F0F23', '#1A1A2E'],
    card: ['#1A1A2E', '#16213E'],
    success: ['#10B981', '#059669'],
  },

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.5)',
  shimmer: 'rgba(255, 255, 255, 0.05)',
};

export default colors;
EOF

cat > mobile/src/theme/typography.js << 'EOF'
import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography = {
  fontFamily,

  // Font weights
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },

  // Heading styles
  h1: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  },

  // Body styles
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },

  // Label styles
  label: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.3,
  },
  labelSmall: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Caption
  caption: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 14,
  },

  // Price
  price: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  priceSmall: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  strikePrice: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    textDecorationLine: 'line-through',
  },

  // Button text
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    letterSpacing: 0.5,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
};

export default typography;
EOF

cat > mobile/src/theme/spacing.js << 'EOF'
export const spacing = {
  // Base spacing scale (4px grid)
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,

  // Screen padding
  screenHorizontal: 16,
  screenVertical: 16,

  // Card spacing
  cardPadding: 16,
  cardGap: 12,

  // Component specific
  inputPaddingH: 16,
  inputPaddingV: 14,
  buttonPaddingH: 24,
  buttonPaddingV: 14,

  // Border radius
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
  },

  // Shadows
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
    glow: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
  },
};

export default spacing;
EOF

cat > mobile/src/theme/index.js << 'EOF'
export { colors, default as Colors } from './colors';
export { typography, default as Typography } from './typography';
export { spacing, default as Spacing } from './spacing';

// Combined theme object
const theme = {
  colors: require('./colors').colors,
  typography: require('./typography').typography,
  spacing: require('./spacing').spacing,
};

export default theme;
EOF

commit_day "2026-02-14T16:30:00+05:30" "feat: set up design system with colors, typography, spacing"

# ============================================================
# DAY 17 — Feb 15: Common components - Button, Input
# ============================================================
mkdir -p mobile/src/components/common

cat > mobile/src/components/common/Button.js << 'EOF'
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  ...props
}) => {
  const buttonStyles = [
    styles.base,
    styles[variant],
    styles[`size_${size}`],
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`text_${variant}`],
    styles[`textSize_${size}`],
    disabled && styles.textDisabled,
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? colors.primary[500] : colors.white}
          size="small"
        />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text style={textStyles}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: spacing.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Variants
  primary: {
    backgroundColor: colors.primary[600],
    ...spacing.shadow.glow,
  },
  secondary: {
    backgroundColor: colors.dark.surfaceLight,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary[500],
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: colors.status.error,
  },

  // Sizes
  size_small: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    minHeight: 36,
  },
  size_medium: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.inputPaddingV,
    minHeight: 48,
  },
  size_large: {
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.base,
    minHeight: 56,
  },

  fullWidth: {
    width: '100%',
  },

  disabled: {
    opacity: 0.5,
  },

  // Text styles
  text: {
    ...typography.button,
    color: colors.white,
  },
  text_primary: {
    color: colors.white,
  },
  text_secondary: {
    color: colors.text.primary,
  },
  text_outline: {
    color: colors.primary[500],
  },
  text_ghost: {
    color: colors.primary[500],
  },
  text_danger: {
    color: colors.white,
  },

  textSize_small: {
    ...typography.buttonSmall,
  },
  textSize_medium: {
    ...typography.button,
  },
  textSize_large: {
    ...typography.button,
    fontSize: 18,
  },

  textDisabled: {
    opacity: 0.7,
  },

  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
});

export default Button;
EOF

cat > mobile/src/components/common/Input.js << 'EOF'
import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  leftIcon,
  rightIcon,
  onRightIconPress,
  disabled = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  maxLength,
  containerStyle,
  inputStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(secureTextEntry);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(borderAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(borderAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      error ? colors.status.error : colors.dark.border,
      error ? colors.status.error : colors.primary[500],
    ],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, error && styles.labelError]}>
          {label}
        </Text>
      )}
      <Animated.View
        style={[
          styles.inputContainer,
          { borderColor },
          isFocused && styles.inputFocused,
          error && styles.inputError,
          disabled && styles.inputDisabled,
          multiline && { minHeight: numberOfLines * 24 + 28 },
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[
            styles.input,
            leftIcon && styles.inputWithLeftIcon,
            rightIcon && styles.inputWithRightIcon,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.muted}
          secureTextEntry={isSecure}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={!disabled}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          onFocus={handleFocus}
          onBlur={handleBlur}
          selectionColor={colors.primary[500]}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => setIsSecure(!isSecure)}
          >
            <Text style={styles.toggleText}>
              {isSecure ? 'Show' : 'Hide'}
            </Text>
          </TouchableOpacity>
        )}
        {rightIcon && !secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={onRightIconPress}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </Animated.View>
      {(error || helperText) && (
        <Text style={[styles.helperText, error && styles.errorText]}>
          {error || helperText}
        </Text>
      )}
      {maxLength && value && (
        <Text style={styles.charCount}>
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  labelError: {
    color: colors.status.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md,
    borderWidth: 1.5,
    borderColor: colors.dark.border,
    paddingHorizontal: spacing.inputPaddingH,
  },
  inputFocused: {
    backgroundColor: colors.dark.surfaceLight,
  },
  inputError: {
    borderColor: colors.status.error,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
    paddingVertical: spacing.inputPaddingV,
  },
  inputWithLeftIcon: {
    paddingLeft: spacing.sm,
  },
  inputWithRightIcon: {
    paddingRight: spacing.sm,
  },
  multilineInput: {
    textAlignVertical: 'top',
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  rightIcon: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
  toggleText: {
    ...typography.labelSmall,
    color: colors.primary[400],
    fontSize: 11,
  },
  helperText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  errorText: {
    color: colors.status.error,
  },
  charCount: {
    ...typography.caption,
    color: colors.text.muted,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
});

export default Input;
EOF

commit_day "2026-02-15T13:00:00+05:30" "feat: create reusable Button and Input components"

# ============================================================
# DAY 18 — Feb 16: Common components - Card, Loading, Error, Header
# ============================================================
cat > mobile/src/components/common/Card.js << 'EOF'
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const Card = ({
  children,
  onPress,
  variant = 'default',
  padding = spacing.cardPadding,
  style,
  ...props
}) => {
  const cardStyles = [
    styles.base,
    styles[variant],
    { padding },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyles}
        onPress={onPress}
        activeOpacity={0.8}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyles} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
  },
  default: {
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  elevated: {
    backgroundColor: colors.dark.surface,
    ...spacing.shadow.md,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.dark.borderLight,
  },
  filled: {
    backgroundColor: colors.dark.surfaceLight,
  },
  glass: {
    backgroundColor: 'rgba(26, 26, 46, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
});

export default Card;
EOF

cat > mobile/src/components/common/LoadingSpinner.js << 'EOF'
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
EOF

cat > mobile/src/components/common/ErrorMessage.js << 'EOF'
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from './Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ErrorMessage = ({
  message = 'Something went wrong',
  detail,
  onRetry,
  fullScreen = false,
  icon = '⚠️',
}) => {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.message}>{message}</Text>
      {detail && <Text style={styles.detail}>{detail}</Text>}
      {onRetry && (
        <Button
          title="Try Again"
          onPress={onRetry}
          variant="outline"
          size="small"
          style={styles.retryButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
  },
  fullScreen: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  icon: {
    fontSize: 48,
    marginBottom: spacing.base,
  },
  message: {
    ...typography.h4,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  detail: {
    ...typography.body,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    maxWidth: 280,
  },
  retryButton: {
    marginTop: spacing.base,
    minWidth: 140,
  },
});

export default ErrorMessage;
EOF

cat > mobile/src/components/common/Header.js << 'EOF'
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const Header = ({
  title,
  subtitle,
  leftAction,
  rightAction,
  leftIcon,
  rightIcon,
  transparent = false,
  centerTitle = false,
  style,
}) => {
  return (
    <View style={[styles.container, transparent && styles.transparent, style]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.dark.bg} />
      <View style={styles.content}>
        <View style={styles.left}>
          {leftIcon && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={leftAction}
              activeOpacity={0.7}
            >
              {leftIcon}
            </TouchableOpacity>
          )}
          {!centerTitle && (
            <View style={styles.titleContainer}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              {subtitle && (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              )}
            </View>
          )}
        </View>

        {centerTitle && (
          <View style={styles.center}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>
        )}

        <View style={styles.right}>
          {rightIcon && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={rightAction}
              activeOpacity={0.7}
            >
              {rightIcon}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.bg,
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.screenHorizontal,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  center: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  titleContainer: {
    marginLeft: spacing.sm,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Header;
EOF

commit_day "2026-02-16T11:45:00+05:30" "feat: add Card, LoadingSpinner, ErrorMessage, Header components"

# ============================================================
# DAY 19 — Feb 17: API service layer
# ============================================================
mkdir -p mobile/src/services
mkdir -p mobile/src/utils

cat > mobile/src/services/api.js << 'EOF'
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = __DEV__
  ? 'http://localhost:5000/api'
  : 'https://api.playnxt.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token storage keys
const TOKEN_KEY = '@playnxt_token';
const REFRESH_TOKEN_KEY = '@playnxt_refresh_token';

// Store tokens
export const setTokens = async (accessToken, refreshToken) => {
  try {
    await AsyncStorage.multiSet([
      [TOKEN_KEY, accessToken],
      [REFRESH_TOKEN_KEY, refreshToken],
    ]);
  } catch (error) {
    console.error('Error storing tokens:', error);
  }
};

// Clear tokens
export const clearTokens = async () => {
  try {
    await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_TOKEN_KEY]);
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};

// Get access token
export const getAccessToken = async () => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

// Request interceptor - Add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;

        await setTokens(accessToken, newRefreshToken);
        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await clearTokens();
        // Navigation to login will be handled by auth context
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Format error response
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

export default api;
EOF

cat > mobile/src/utils/storage.js << 'EOF'
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = '@playnxt_';

/**
 * Save data to AsyncStorage
 */
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(`${STORAGE_PREFIX}${key}`, jsonValue);
    return true;
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
    return false;
  }
};

/**
 * Load data from AsyncStorage
 */
export const loadData = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error loading ${key}:`, error);
    return null;
  }
};

/**
 * Remove data from AsyncStorage
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
    return false;
  }
};

/**
 * Clear all app data
 */
export const clearAllData = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter((key) => key.startsWith(STORAGE_PREFIX));
    await AsyncStorage.multiRemove(appKeys);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

/**
 * Save user data
 */
export const saveUserData = (userData) => saveData('user', userData);
export const loadUserData = () => loadData('user');
export const clearUserData = () => removeData('user');

/**
 * Save cart data
 */
export const saveCartData = (cartData) => saveData('cart', cartData);
export const loadCartData = () => loadData('cart');
export const clearCartData = () => removeData('cart');

/**
 * Save recent searches
 */
export const saveRecentSearches = (searches) => saveData('recent_searches', searches);
export const loadRecentSearches = () => loadData('recent_searches');

export default {
  saveData,
  loadData,
  removeData,
  clearAllData,
};
EOF

commit_day "2026-02-17T19:20:00+05:30" "feat: implement API service layer with Axios interceptors"

# ============================================================
# DAY 20 — Feb 18: Auth service and context
# ============================================================
mkdir -p mobile/src/context

cat > mobile/src/services/authService.js << 'EOF'
import api, { setTokens, clearTokens } from './api';
import { saveUserData, clearUserData } from '../utils/storage';

const authService = {
  /**
   * Register a new user
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    const { user, accessToken, refreshToken } = response.data.data;

    await setTokens(accessToken, refreshToken);
    await saveUserData(user);

    return { user, accessToken };
  },

  /**
   * Login user
   */
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data.data;

    await setTokens(accessToken, refreshToken);
    await saveUserData(user);

    return { user, accessToken };
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Continue with local logout even if API fails
      console.warn('Logout API error:', error);
    }

    await clearTokens();
    await clearUserData();
  },

  /**
   * Get current user profile
   */
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data.data.user;
  },

  /**
   * Update user profile
   */
  updateProfile: async (updates) => {
    const response = await api.put('/auth/me', updates);
    const user = response.data.data.user;
    await saveUserData(user);
    return user;
  },

  /**
   * Add address
   */
  addAddress: async (address) => {
    const response = await api.post('/auth/me/addresses', address);
    return response.data.data;
  },

  /**
   * Update address
   */
  updateAddress: async (addressId, address) => {
    const response = await api.put(`/auth/me/addresses/${addressId}`, address);
    return response.data.data;
  },

  /**
   * Delete address
   */
  deleteAddress: async (addressId) => {
    const response = await api.delete(`/auth/me/addresses/${addressId}`);
    return response.data;
  },
};

export default authService;
EOF

cat > mobile/src/context/AuthContext.js << 'EOF'
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import authService from '../services/authService';
import { loadUserData, clearUserData } from '../utils/storage';
import { getAccessToken, clearTokens } from '../services/api';

const AuthContext = createContext(null);

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  RESTORE_SESSION: 'RESTORE_SESSION',
};

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    case AUTH_ACTIONS.RESTORE_SESSION:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
      };

    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Restore session on app start
  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const token = await getAccessToken();
      if (token) {
        const userData = await loadUserData();
        if (userData) {
          // Verify token is still valid by fetching profile
          try {
            const freshUser = await authService.getProfile();
            dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: freshUser });
          } catch (error) {
            // Token invalid, use cached data or clear
            dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: userData });
          }
        } else {
          dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: null });
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: null });
      }
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.RESTORE_SESSION, payload: null });
    }
  };

  const login = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const { user } = await authService.login(email, password);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: user });

      return { success: true };
    } catch (error) {
      const message = error.message || 'Login failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const { user } = await authService.register(userData);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: user });

      return { success: true };
    } catch (error) {
      const message = error.message || 'Registration failed';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: message });
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn('Logout error:', error);
    }
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  };

  const updateUser = async (updates) => {
    try {
      const updatedUser = await authService.updateProfile(updates);
      dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: updatedUser });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
EOF

commit_day "2026-02-18T14:45:00+05:30" "feat: add authentication service and auth context provider"

# ============================================================
# DAY 21 — Feb 19: Login screen
# ============================================================
mkdir -p mobile/src/screens/auth

cat > mobile/src/screens/auth/LoginScreen.js << 'EOF'
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const LoginScreen = ({ navigation }) => {
  const { login, isLoading, error, clearError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = useCallback(() => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleLogin = async () => {
    if (error) clearError();
    if (!validateForm()) return;

    const result = await login(formData.email, formData.password);
    if (!result.success) {
      // Error is set in auth context
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: null }));
    }
    if (error) clearError();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>P</Text>
            </View>
            <Text style={styles.brandName}>PlayNxt</Text>
            <Text style={styles.tagline}>Your premium shopping destination</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.instructionText}>
              Sign in to continue shopping
            </Text>

            {error && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            <Input
              label="Email"
              value={formData.email}
              onChangeText={(value) => updateField('email', value)}
              placeholder="Enter your email"
              error={formErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              label="Password"
              value={formData.password}
              onChangeText={(value) => updateField('password', value)}
              placeholder="Enter your password"
              error={formErrors.password}
              secureTextEntry
            />

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={isLoading}
              fullWidth
              size="large"
              style={styles.loginButton}
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social login placeholder */}
            <Button
              title="Continue with Google"
              variant="secondary"
              fullWidth
              size="large"
              onPress={() => {}}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.footerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  logoSection: {
    alignItems: 'center',
    marginTop: spacing['3xl'],
    marginBottom: spacing['2xl'],
  },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: spacing.radius.xl,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    ...spacing.shadow.glow,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
  },
  brandName: {
    ...typography.h2,
    color: colors.text.primary,
    marginTop: spacing.base,
    letterSpacing: 1,
  },
  tagline: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  formSection: {
    flex: 1,
  },
  welcomeText: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  instructionText: {
    ...typography.body,
    color: colors.text.tertiary,
    marginBottom: spacing.xl,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: spacing.radius.md,
    padding: spacing.md,
    marginBottom: spacing.base,
  },
  errorBannerText: {
    ...typography.bodySmall,
    color: colors.status.error,
    textAlign: 'center',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.xl,
    marginTop: -spacing.sm,
  },
  forgotPasswordText: {
    ...typography.bodySmall,
    color: colors.primary[400],
    fontWeight: '600',
  },
  loginButton: {
    marginBottom: spacing.xl,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.dark.border,
  },
  dividerText: {
    ...typography.bodySmall,
    color: colors.text.muted,
    marginHorizontal: spacing.base,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing['2xl'],
    paddingBottom: spacing.base,
  },
  footerText: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  footerLink: {
    ...typography.label,
    color: colors.primary[400],
  },
});

export default LoginScreen;
EOF

commit_day "2026-02-19T21:00:00+05:30" "feat: implement login screen with form validation"

# ============================================================
# DAY 22 — Feb 20: Register screen
# ============================================================
cat > mobile/src/screens/auth/RegisterScreen.js << 'EOF'
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const RegisterScreen = ({ navigation }) => {
  const { register, isLoading, error, clearError } = useAuth();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [agreeTerms, setAgreeTerms] = useState(false);

  const validateForm = useCallback(() => {
    const errors = {};

    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      errors.firstName = 'Name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email';
    }

    if (formData.phone && !/^[6-9]\d{9}$/.test(formData.phone)) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Include uppercase, lowercase, and number';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!agreeTerms) {
      errors.terms = 'You must agree to the terms';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData, agreeTerms]);

  const handleRegister = async () => {
    if (error) clearError();
    if (!validateForm()) return;

    const { confirmPassword, ...userData } = formData;
    const result = await register(userData);

    if (!result.success) {
      // Error handled by auth context
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: null }));
    }
    if (error) clearError();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Text style={styles.backText}>←</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join PlayNxt for the best shopping experience
            </Text>

            {error && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            {/* Name row */}
            <View style={styles.nameRow}>
              <View style={styles.nameField}>
                <Input
                  label="First Name"
                  value={formData.firstName}
                  onChangeText={(v) => updateField('firstName', v)}
                  placeholder="John"
                  error={formErrors.firstName}
                  autoCapitalize="words"
                />
              </View>
              <View style={styles.nameField}>
                <Input
                  label="Last Name"
                  value={formData.lastName}
                  onChangeText={(v) => updateField('lastName', v)}
                  placeholder="Doe"
                  error={formErrors.lastName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <Input
              label="Email"
              value={formData.email}
              onChangeText={(v) => updateField('email', v)}
              placeholder="john@example.com"
              error={formErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              label="Phone (Optional)"
              value={formData.phone}
              onChangeText={(v) => updateField('phone', v)}
              placeholder="9876543210"
              error={formErrors.phone}
              keyboardType="phone-pad"
              maxLength={10}
            />

            <Input
              label="Password"
              value={formData.password}
              onChangeText={(v) => updateField('password', v)}
              placeholder="Min 8 characters"
              error={formErrors.password}
              secureTextEntry
            />

            <Input
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(v) => updateField('confirmPassword', v)}
              placeholder="Re-enter your password"
              error={formErrors.confirmPassword}
              secureTextEntry
            />

            {/* Terms */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
                {agreeTerms && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
            {formErrors.terms && (
              <Text style={styles.termsError}>{formErrors.terms}</Text>
            )}

            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={isLoading}
              fullWidth
              size="large"
              style={styles.registerButton}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  header: {
    paddingVertical: spacing.base,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 20,
    color: colors.text.primary,
  },
  formSection: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.tertiary,
    marginBottom: spacing['2xl'],
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: spacing.radius.md,
    padding: spacing.md,
    marginBottom: spacing.base,
  },
  errorBannerText: {
    ...typography.bodySmall,
    color: colors.status.error,
    textAlign: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  nameField: {
    flex: 1,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: spacing.radius.xs,
    borderWidth: 2,
    borderColor: colors.dark.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  checkmark: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  termsText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    flex: 1,
    lineHeight: 20,
  },
  termsLink: {
    color: colors.primary[400],
    fontWeight: '600',
  },
  termsError: {
    ...typography.bodySmall,
    color: colors.status.error,
    marginTop: -spacing.base,
    marginBottom: spacing.base,
    marginLeft: 34,
  },
  registerButton: {
    marginBottom: spacing.base,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingBottom: spacing.base,
  },
  footerText: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  footerLink: {
    ...typography.label,
    color: colors.primary[400],
  },
});

export default RegisterScreen;
EOF

commit_day "2026-02-20T10:30:00+05:30" "feat: create registration screen with multi-field form"

# ============================================================
# DAY 23 — Feb 21: Navigation setup
# ============================================================
mkdir -p mobile/src/navigation

cat > mobile/src/navigation/AppNavigator.js << 'EOF'
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { colors } from '../theme/colors';

// Auth screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

const Stack = createNativeStackNavigator();

const defaultScreenOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: colors.dark.bg },
  animation: 'slide_from_right',
};

// Auth navigator (unauthenticated)
const AuthStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// Placeholder for main app (will be expanded)
const MainStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="Home"
      component={require('../screens/home/HomeScreen').default}
    />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
EOF

commit_day "2026-02-21T15:15:00+05:30" "feat: set up React Navigation with auth flow routing"

# ============================================================
# DAY 24 — Feb 22: Product service + listing screen
# ============================================================
mkdir -p mobile/src/screens/product

cat > mobile/src/services/productService.js << 'EOF'
import api from './api';

const productService = {
  /**
   * Get products with pagination and filters
   */
  getProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data.data;
  },

  /**
   * Get single product by ID or slug
   */
  getProduct: async (idOrSlug) => {
    const response = await api.get(`/products/${idOrSlug}`);
    return response.data.data.product;
  },

  /**
   * Get featured products
   */
  getFeaturedProducts: async (limit = 8) => {
    const response = await api.get('/products/featured', { params: { limit } });
    return response.data.data.products;
  },

  /**
   * Get products by category
   */
  getProductsByCategory: async (categoryId, params = {}) => {
    const response = await api.get('/products', {
      params: { ...params, category: categoryId },
    });
    return response.data.data;
  },

  /**
   * Get all categories
   */
  getCategories: async (parent = 'root') => {
    const response = await api.get('/categories', { params: { parent } });
    return response.data.data.categories;
  },

  /**
   * Get single category
   */
  getCategory: async (idOrSlug) => {
    const response = await api.get(`/categories/${idOrSlug}`);
    return response.data.data.category;
  },
};

export default productService;
EOF

cat > mobile/src/screens/product/ProductListScreen.js << 'EOF'
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import ProductCard from '../../components/product/ProductCard';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const SORT_OPTIONS = [
  { label: 'Newest', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Rating', value: '-ratingsAverage' },
  { label: 'Popular', value: '-totalSold' },
];

const ProductListScreen = ({ navigation, route }) => {
  const categoryId = route?.params?.categoryId;
  const categoryName = route?.params?.categoryName || 'All Products';

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [page, setPage] = useState(1);

  const fetchProducts = useCallback(
    async (pageNum = 1, refresh = false) => {
      try {
        if (pageNum === 1 && !refresh) setIsLoading(true);
        setError(null);

        const params = {
          page: pageNum,
          limit: 12,
          sort: sortBy,
        };
        if (categoryId) params.category = categoryId;

        const data = await productService.getProducts(params);

        if (pageNum === 1) {
          setProducts(data.products);
        } else {
          setProducts((prev) => [...prev, ...data.products]);
        }
        setPagination(data.pagination);
        setPage(pageNum);
      } catch (err) {
        setError(err.message || 'Failed to load products');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [categoryId, sortBy]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchProducts(1, true);
  };

  const handleLoadMore = () => {
    if (
      isLoadingMore ||
      !pagination?.hasNextPage
    ) return;
    setIsLoadingMore(true);
    fetchProducts(page + 1);
  };

  const renderProduct = ({ item, index }) => (
    <View style={[styles.productWrapper, index % 2 === 0 ? styles.leftProduct : styles.rightProduct]}>
      <ProductCard
        product={item}
        onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
      />
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary[500]} />
      </View>
    );
  };

  const renderSortBar = () => (
    <View style={styles.sortBar}>
      <Text style={styles.resultCount}>
        {pagination?.totalProducts || 0} products
      </Text>
      <View style={styles.sortOptions}>
        {SORT_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.sortChip,
              sortBy === option.value && styles.sortChipActive,
            ]}
            onPress={() => {
              setSortBy(option.value);
              setPage(1);
            }}
          >
            <Text
              style={[
                styles.sortChipText,
                sortBy === option.value && styles.sortChipTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading products..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        fullScreen
        message="Failed to load products"
        detail={error}
        onRetry={() => fetchProducts()}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title={categoryName}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      {renderSortBar()}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary[500]}
            colors={[colors.primary[500]]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <ErrorMessage
            message="No products found"
            detail="Try adjusting your filters"
            icon="🛍️"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  backIcon: {
    fontSize: 20,
    color: colors.text.primary,
  },
  sortBar: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  resultCount: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginBottom: spacing.sm,
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  sortChipActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  sortChipText: {
    ...typography.caption,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  sortChipTextActive: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.screenHorizontal,
  },
  row: {
    justifyContent: 'space-between',
  },
  productWrapper: {
    width: '48%',
    marginBottom: spacing.base,
  },
  leftProduct: {},
  rightProduct: {},
  footer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
});

export default ProductListScreen;
EOF

commit_day "2026-02-22T17:00:00+05:30" "feat: implement product listing screen with API integration"

# ============================================================
# DAY 25 — Feb 23: Product card and grid components
# ============================================================
mkdir -p mobile/src/components/product

cat > mobile/src/components/product/ProductCard.js << 'EOF'
import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ProductCard = memo(({ product, onPress, variant = 'grid' }) => {
  const {
    name,
    price,
    comparePrice,
    images,
    ratingsAverage,
    ratingsCount,
    stock,
    isFeatured,
  } = product;

  const primaryImage = images?.[0]?.url;
  const discountPercentage = comparePrice && comparePrice > price
    ? Math.round(((comparePrice - price) / comparePrice) * 100)
    : 0;

  const formatPrice = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity style={styles.horizontalCard} onPress={onPress} activeOpacity={0.8}>
        <View style={styles.horizontalImageContainer}>
          {primaryImage ? (
            <Image source={{ uri: primaryImage }} style={styles.horizontalImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>📦</Text>
            </View>
          )}
          {discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discountPercentage}% OFF</Text>
            </View>
          )}
        </View>
        <View style={styles.horizontalInfo}>
          <Text style={styles.name} numberOfLines={2}>{name}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>
              {ratingsAverage?.toFixed(1) || '0.0'} ({ratingsCount || 0})
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(price)}</Text>
            {comparePrice && comparePrice > price && (
              <Text style={styles.comparePrice}>{formatPrice(comparePrice)}</Text>
            )}
          </View>
          {stock === 0 && (
            <Text style={styles.outOfStock}>Out of Stock</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {primaryImage ? (
          <Image source={{ uri: primaryImage }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>📦</Text>
          </View>
        )}

        {/* Badges */}
        <View style={styles.badgeContainer}>
          {isFeatured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>★ Featured</Text>
            </View>
          )}
          {discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discountPercentage}%</Text>
            </View>
          )}
        </View>

        {stock === 0 && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>SOLD OUT</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>

        {/* Rating */}
        {ratingsCount > 0 && (
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>
              {ratingsAverage?.toFixed(1)}
            </Text>
            <Text style={styles.ratingCount}>({ratingsCount})</Text>
          </View>
        )}

        {/* Price */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(price)}</Text>
          {comparePrice && comparePrice > price && (
            <Text style={styles.comparePrice}>{formatPrice(comparePrice)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  // Grid variant
  gridCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dark.surfaceLight,
  },
  placeholderText: {
    fontSize: 40,
  },
  badgeContainer: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    gap: spacing.xs,
  },
  featuredBadge: {
    backgroundColor: colors.accent.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  featuredText: {
    ...typography.caption,
    color: colors.black,
    fontWeight: '700',
    fontSize: 9,
  },
  discountBadge: {
    backgroundColor: colors.accent.coral,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  discountText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    fontSize: 10,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    ...typography.labelSmall,
    color: colors.white,
    letterSpacing: 2,
  },
  info: {
    padding: spacing.md,
  },
  name: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  ratingStar: {
    fontSize: 12,
    color: colors.accent.amber,
    marginRight: 3,
  },
  ratingText: {
    ...typography.caption,
    color: colors.accent.amber,
    fontWeight: '600',
  },
  ratingCount: {
    ...typography.caption,
    color: colors.text.muted,
    marginLeft: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  price: {
    ...typography.priceSmall,
    color: colors.text.primary,
  },
  comparePrice: {
    ...typography.strikePrice,
    color: colors.text.muted,
  },
  outOfStock: {
    ...typography.caption,
    color: colors.status.error,
    fontWeight: '600',
    marginTop: spacing.xs,
  },

  // Horizontal variant
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
    marginBottom: spacing.md,
  },
  horizontalImageContainer: {
    width: 120,
    height: 120,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  horizontalImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  horizontalInfo: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
EOF

cat > mobile/src/components/product/ProductGrid.js << 'EOF'
import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import ProductCard from './ProductCard';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ProductGrid = ({
  products,
  onProductPress,
  numColumns = 2,
  title,
  subtitle,
  headerRight,
  ListEmptyComponent,
  contentContainerStyle,
  ...props
}) => {
  const renderItem = ({ item, index }) => (
    <View
      style={[
        styles.itemWrapper,
        { width: `${(100 / numColumns) - 2}%` },
        index % numColumns !== numColumns - 1 && styles.itemGap,
      ]}
    >
      <ProductCard
        product={item}
        onPress={() => onProductPress?.(item)}
      />
    </View>
  );

  const renderHeader = () => {
    if (!title) return null;
    return (
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {headerRight}
      </View>
    );
  };

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      numColumns={numColumns}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={
        ListEmptyComponent || (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        )
      }
      contentContainerStyle={[styles.content, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.screenHorizontal,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  row: {
    justifyContent: 'space-between',
  },
  itemWrapper: {
    marginBottom: spacing.base,
  },
  itemGap: {
    marginRight: spacing.md,
  },
  empty: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.text.muted,
  },
});

export default ProductGrid;
EOF

commit_day "2026-02-23T12:45:00+05:30" "feat: create ProductCard and ProductGrid components"

# ============================================================
# DAY 26 — Feb 24: Product detail screen
# ============================================================
cat > mobile/src/screens/product/ProductDetailScreen.js << 'EOF'
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ProductDetailScreen = ({ navigation, route }) => {
  const { productId } = route.params;

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const data = await productService.getProduct(productId);
      setProduct(data);
    } catch (err) {
      setError(err.message || 'Failed to load product');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (amount) => {
    return `₹${amount?.toLocaleString('en-IN')}`;
  };

  const handleAddToCart = () => {
    // Will be connected to CartContext later
    console.log('Add to cart:', product._id, quantity);
  };

  const handleBuyNow = () => {
    // Navigate to checkout
    console.log('Buy now:', product._id, quantity);
  };

  const renderImageCarousel = () => {
    const images = product?.images || [];

    return (
      <View style={styles.carouselContainer}>
        <FlatList
          data={images.length > 0 ? images : [{ url: null }]}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImageIndex(index);
          }}
          renderItem={({ item }) => (
            <View style={styles.imageSlide}>
              {item.url ? (
                <Image source={{ uri: item.url }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderEmoji}>📦</Text>
                  <Text style={styles.placeholderText}>No image available</Text>
                </View>
              )}
            </View>
          )}
          keyExtractor={(_, index) => index.toString()}
        />

        {/* Pagination dots */}
        {images.length > 1 && (
          <View style={styles.pagination}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === activeImageIndex && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        )}

        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        {/* Badges */}
        <View style={styles.badgeRow}>
          {product?.isFeatured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>★ Featured</Text>
            </View>
          )}
          {product?.discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>
                {product.discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !product) {
    return (
      <ErrorMessage
        fullScreen
        message="Product not found"
        detail={error}
        onRetry={fetchProduct}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {renderImageCarousel()}

        <View style={styles.content}>
          {/* Category + Brand */}
          <View style={styles.metaRow}>
            {product.category?.name && (
              <Text style={styles.categoryTag}>{product.category.name}</Text>
            )}
            {product.brand && (
              <Text style={styles.brand}>{product.brand}</Text>
            )}
          </View>

          {/* Title */}
          <Text style={styles.productName}>{product.name}</Text>

          {/* Rating */}
          {product.ratingsCount > 0 && (
            <TouchableOpacity style={styles.ratingSection}>
              <View style={styles.ratingStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Text
                    key={star}
                    style={[
                      styles.star,
                      star <= Math.round(product.ratingsAverage) && styles.starFilled,
                    ]}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text style={styles.ratingText}>
                {product.ratingsAverage?.toFixed(1)} ({product.ratingsCount} reviews)
              </Text>
            </TouchableOpacity>
          )}

          {/* Price section */}
          <View style={styles.priceSection}>
            <Text style={styles.currentPrice}>{formatPrice(product.price)}</Text>
            {product.comparePrice && product.comparePrice > product.price && (
              <>
                <Text style={styles.originalPrice}>
                  {formatPrice(product.comparePrice)}
                </Text>
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>
                    Save {formatPrice(product.comparePrice - product.price)}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Stock status */}
          <View style={styles.stockRow}>
            <View
              style={[
                styles.stockIndicator,
                { backgroundColor: product.stock > 0 ? colors.status.success : colors.status.error },
              ]}
            />
            <Text
              style={[
                styles.stockText,
                { color: product.stock > 0 ? colors.status.success : colors.status.error },
              ]}
            >
              {product.stock > 0
                ? product.stock <= 10
                  ? `Only ${product.stock} left in stock`
                  : 'In Stock'
                : 'Out of Stock'}
            </Text>
          </View>

          {/* Quantity selector */}
          {product.stock > 0 && (
            <View style={styles.quantitySection}>
              <Text style={styles.sectionLabel}>Quantity</Text>
              <View style={styles.quantitySelector}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text
              style={styles.description}
              numberOfLines={showFullDescription ? undefined : 4}
            >
              {product.description}
            </Text>
            {product.description?.length > 200 && (
              <TouchableOpacity onPress={() => setShowFullDescription(!showFullDescription)}>
                <Text style={styles.readMore}>
                  {showFullDescription ? 'Show Less' : 'Read More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Specifications */}
          {product.specifications?.length > 0 && (
            <View style={styles.specsSection}>
              <Text style={styles.sectionLabel}>Specifications</Text>
              {product.specifications.map((spec, index) => (
                <View key={index} style={styles.specRow}>
                  <Text style={styles.specKey}>{spec.key}</Text>
                  <Text style={styles.specValue}>{spec.value}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Spacer for bottom bar */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      {product.stock > 0 && (
        <View style={styles.bottomBar}>
          <Button
            title="Add to Cart"
            variant="secondary"
            onPress={handleAddToCart}
            style={styles.cartButton}
          />
          <Button
            title="Buy Now"
            onPress={handleBuyNow}
            style={styles.buyButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  scrollView: {
    flex: 1,
  },
  carouselContainer: {
    width: SCREEN_WIDTH,
    aspectRatio: 1,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  imageSlide: {
    width: SCREEN_WIDTH,
    aspectRatio: 1,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 64,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    ...typography.body,
    color: colors.text.muted,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: spacing.base,
    left: 0,
    right: 0,
    gap: spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  paginationDotActive: {
    backgroundColor: colors.white,
    width: 24,
  },
  backButton: {
    position: 'absolute',
    top: spacing['4xl'],
    left: spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 20,
    color: colors.white,
  },
  badgeRow: {
    position: 'absolute',
    top: spacing['4xl'],
    right: spacing.base,
    gap: spacing.xs,
  },
  featuredBadge: {
    backgroundColor: colors.accent.amber,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.sm,
  },
  featuredText: {
    ...typography.caption,
    color: colors.black,
    fontWeight: '700',
  },
  discountBadge: {
    backgroundColor: colors.accent.coral,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.sm,
  },
  discountBadgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
  content: {
    padding: spacing.xl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  categoryTag: {
    ...typography.caption,
    color: colors.primary[400],
    fontWeight: '600',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  brand: {
    ...typography.caption,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  productName: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.sm,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    fontSize: 16,
    color: colors.dark.borderLight,
  },
  starFilled: {
    color: colors.accent.amber,
  },
  ratingText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.base,
    flexWrap: 'wrap',
  },
  currentPrice: {
    ...typography.h1,
    color: colors.text.primary,
  },
  originalPrice: {
    ...typography.strikePrice,
    color: colors.text.muted,
    fontSize: 18,
  },
  savingsBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.xs,
  },
  savingsText: {
    ...typography.caption,
    color: colors.status.success,
    fontWeight: '600',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  stockIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    ...typography.bodySmall,
    fontWeight: '500',
  },
  quantitySection: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.dark.border,
    alignSelf: 'flex-start',
  },
  quantityButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    color: colors.text.primary,
    fontWeight: '600',
  },
  quantityValue: {
    ...typography.h4,
    color: colors.text.primary,
    minWidth: 40,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.dark.border,
    paddingVertical: spacing.sm,
  },
  descriptionSection: {
    marginBottom: spacing.xl,
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  readMore: {
    ...typography.label,
    color: colors.primary[400],
    marginTop: spacing.sm,
  },
  specsSection: {
    marginBottom: spacing.xl,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  specKey: {
    ...typography.body,
    color: colors.text.tertiary,
    flex: 1,
  },
  specValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.dark.surface,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
    gap: spacing.md,
  },
  cartButton: {
    flex: 1,
  },
  buyButton: {
    flex: 1,
  },
});

export default ProductDetailScreen;
EOF

commit_day "2026-02-24T14:20:00+05:30" "feat: implement product detail screen with image carousel"

# ============================================================
# DAY 27 — Feb 25: Home screen
# ============================================================
mkdir -p mobile/src/screens/home

cat > mobile/src/screens/home/HomeScreen.js << 'EOF'
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);

  const fetchHomeData = useCallback(async () => {
    try {
      const [featured, arrivals, cats] = await Promise.all([
        productService.getFeaturedProducts(6),
        productService.getProducts({ sort: '-createdAt', limit: 8 }),
        productService.getCategories(),
      ]);

      setFeaturedProducts(featured);
      setNewArrivals(arrivals.products || []);
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchHomeData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const renderHeroSection = () => (
    <View style={styles.heroSection}>
      <View style={styles.heroBg}>
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>NEW COLLECTION</Text>
          <Text style={styles.heroTitle}>Discover{'\n'}Premium Products</Text>
          <Text style={styles.heroSubtitle}>
            Up to 40% off on selected items
          </Text>
          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.navigate('ProductList', { categoryName: 'All Products' })}
          >
            <Text style={styles.heroButtonText}>Shop Now →</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.heroDecoration}>
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />
        </View>
      </View>
    </View>
  );

  const renderCategories = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat._id}
            style={styles.categoryCard}
            onPress={() =>
              navigation.navigate('ProductList', {
                categoryId: cat._id,
                categoryName: cat.name,
              })
            }
          >
            <View style={styles.categoryIcon}>
              <Text style={styles.categoryEmoji}>
                {cat.image ? '🏷️' : '📦'}
              </Text>
            </View>
            <Text style={styles.categoryName} numberOfLines={1}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderProductSection = (title, products, showSeeAll = true) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {showSeeAll && (
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductList', { categoryName: title })}
          >
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={products}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productList}
        renderItem={({ item }) => (
          <View style={styles.productCardWrapper}>
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
            />
          </View>
        )}
        keyExtractor={(item) => item._id}
      />
    </View>
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading PlayNxt..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>
              {user?.firstName || 'Shopper'} 👋
            </Text>
          </View>
          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={() => navigation.navigate('Search')}
            >
              <Text style={styles.topBarIcon}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={() => navigation.navigate('Cart')}
            >
              <Text style={styles.topBarIcon}>🛒</Text>
            </TouchableOpacity>
          </View>
        </View>

        {renderHeroSection()}
        {categories.length > 0 && renderCategories()}
        {featuredProducts.length > 0 && renderProductSection('Featured Products', featuredProducts)}
        {newArrivals.length > 0 && renderProductSection('New Arrivals', newArrivals)}

        <View style={{ height: spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  scrollView: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
  },
  greeting: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  userName: {
    ...typography.h3,
    color: colors.text.primary,
    marginTop: 2,
  },
  topBarRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  topBarButton: {
    width: 44,
    height: 44,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  topBarIcon: {
    fontSize: 18,
  },
  heroSection: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  heroBg: {
    backgroundColor: colors.primary[700],
    borderRadius: spacing.radius.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    minHeight: 180,
    justifyContent: 'center',
    position: 'relative',
  },
  heroContent: {
    zIndex: 1,
  },
  heroLabel: {
    ...typography.labelSmall,
    color: colors.primary[200],
    marginBottom: spacing.sm,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    ...typography.body,
    color: colors.primary[200],
    marginBottom: spacing.base,
  },
  heroButton: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: spacing.radius.full,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    ...typography.label,
    color: colors.primary[700],
  },
  heroDecoration: {
    position: 'absolute',
    right: -20,
    top: -20,
  },
  heroCircle1: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroCircle2: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    position: 'absolute',
    right: 50,
    top: 60,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.base,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  seeAll: {
    ...typography.label,
    color: colors.primary[400],
  },
  categoryList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  categoryCard: {
    alignItems: 'center',
    width: 80,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: spacing.radius.lg,
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  productList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  productCardWrapper: {
    width: (SCREEN_WIDTH - spacing.xl * 2 - spacing.md) / 2,
  },
});

export default HomeScreen;
EOF

commit_day "2026-02-25T20:30:00+05:30" "feat: create home screen with featured products and categories"

# ============================================================
# DAY 28 — Feb 26: Utility functions + App integration
# ============================================================
cat > mobile/src/utils/formatters.js << 'EOF'
/**
 * Format price in INR
 */
export const formatPrice = (amount) => {
  if (amount === null || amount === undefined) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

/**
 * Format date
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format date with time
 */
export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
};

/**
 * Truncate text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Format order status
 */
export const formatOrderStatus = (status) => {
  const statusMap = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned',
  };
  return statusMap[status] || status;
};

/**
 * Get order status color
 */
export const getOrderStatusColor = (status) => {
  const colorMap = {
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    processing: '#8B5CF6',
    shipped: '#06B6D4',
    out_for_delivery: '#6366F1',
    delivered: '#10B981',
    cancelled: '#EF4444',
    returned: '#F97316',
  };
  return colorMap[status] || '#8B8BA7';
};

/**
 * Format phone number
 */
export const formatPhone = (phone) => {
  if (!phone || phone.length !== 10) return phone;
  return `+91 ${phone.substring(0, 5)} ${phone.substring(5)}`;
};

export default {
  formatPrice,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  truncateText,
  formatOrderStatus,
  getOrderStatusColor,
  formatPhone,
};
EOF

cat > mobile/src/utils/validators.js << 'EOF'
/**
 * Validate email
 */
export const isValidEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

/**
 * Validate phone (Indian)
 */
export const isValidPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

/**
 * Validate password strength
 */
export const isValidPassword = (password) => {
  return password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
};

/**
 * Validate pincode (Indian)
 */
export const isValidPincode = (pincode) => {
  return /^[1-9][0-9]{5}$/.test(pincode);
};

/**
 * Get password strength
 */
export const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  if (score <= 2) return { level: 'weak', color: '#EF4444', label: 'Weak' };
  if (score <= 4) return { level: 'medium', color: '#F59E0B', label: 'Medium' };
  return { level: 'strong', color: '#10B981', label: 'Strong' };
};

/**
 * Validate form fields
 */
export const validateField = (field, value, rules = {}) => {
  if (rules.required && (!value || !value.toString().trim())) {
    return `${field} is required`;
  }
  if (rules.minLength && value.length < rules.minLength) {
    return `${field} must be at least ${rules.minLength} characters`;
  }
  if (rules.maxLength && value.length > rules.maxLength) {
    return `${field} cannot exceed ${rules.maxLength} characters`;
  }
  if (rules.email && !isValidEmail(value)) {
    return 'Please enter a valid email';
  }
  if (rules.phone && !isValidPhone(value)) {
    return 'Please enter a valid phone number';
  }
  if (rules.pincode && !isValidPincode(value)) {
    return 'Please enter a valid pincode';
  }
  return null;
};

export default {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidPincode,
  getPasswordStrength,
  validateField,
};
EOF

# Update App.js with providers
cat > mobile/App.js << 'EOF'
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <AppNavigator />
          <StatusBar style="light" />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
EOF

commit_day "2026-02-26T16:00:00+05:30" "feat: add utility functions and integrate app providers"

echo "✅ Part 2 complete (Days 15-28)"
