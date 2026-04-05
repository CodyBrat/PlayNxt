import React from 'react';
import { TouchableOpacity, Platform } from 'react-native';

/**
 * Accessible TouchableOpacity wrapper
 * Ensures minimum 44x44 touch target (WCAG AA)
 */
const AccessibleTouchable = ({
  children,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  style,
  ...props
}) => {
  return (
    <TouchableOpacity
      accessible
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={[{ minWidth: 44, minHeight: 44 }, style]}
      activeOpacity={0.7}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

export default AccessibleTouchable;
