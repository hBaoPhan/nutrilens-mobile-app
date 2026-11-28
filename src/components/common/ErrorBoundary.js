import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { appStyles } from '../../styles/app.styles';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra lỗi giao diện ngoài ý muốn.',
    };
  }

  componentDidCatch(error, info) {
    console.warn('[NutriLens ErrorBoundary]', error?.message, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={appStyles.errorScreen} testID="app-error-boundary">
          <View style={appStyles.errorCard}>
            <Text style={appStyles.errorEmoji}>⚠️</Text>
            <Text style={appStyles.errorTitle}>Ứng dụng gặp sự cố tạm thời</Text>
            <Text style={appStyles.errorMessage}>{this.state.errorMessage}</Text>
            <TouchableOpacity
              testID="btn-error-retry"
              style={appStyles.errorRetryBtn}
              onPress={this.handleReset}
              activeOpacity={0.8}
            >
              <Text style={appStyles.errorRetryText}>Khởi Động Lại Giao Diện</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
