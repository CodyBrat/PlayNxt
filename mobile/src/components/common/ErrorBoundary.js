import React, { Component } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import errorTracking from '../../services/errorTracking';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    errorTracking.captureException(error, {
      componentStack: errorInfo.componentStack,
      component: this.props.name || 'Unknown',
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.emoji}>😵</Text>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>
            {this.props.fallbackMessage || 'An unexpected error occurred. Please try again.'}
          </Text>
          <TouchableOpacity style={styles.button} onPress={this.handleReset}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
          {__DEV__ && this.state.error && (
            <Text style={styles.devError}>
              {this.state.error.toString()}
            </Text>
          )}
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    padding: spacing['2xl'], backgroundColor: colors.dark.bg,
  },
  emoji: { fontSize: 56, marginBottom: spacing.xl },
  title: { ...typography.h2, color: colors.text.primary, marginBottom: spacing.md },
  message: {
    ...typography.body, color: colors.text.secondary,
    textAlign: 'center', marginBottom: spacing['2xl'], maxWidth: 300,
  },
  button: {
    paddingHorizontal: spacing['2xl'], paddingVertical: spacing.md,
    backgroundColor: colors.primary[600], borderRadius: spacing.radius.md,
  },
  buttonText: { ...typography.button, color: colors.white },
  devError: {
    ...typography.caption, color: colors.status.error,
    marginTop: spacing.xl, maxWidth: '90%', textAlign: 'center',
  },
});

export default ErrorBoundary;
