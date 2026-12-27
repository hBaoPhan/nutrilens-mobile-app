import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  BackHandler,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { ConfigProvider } from './src/context/ConfigContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { NutritionProvider } from './src/context/NutritionContext';
import { ChatbotProvider, useChatbot } from './src/context/ChatbotContext';

import { ErrorBoundary } from './src/components/common/ErrorBoundary';
import { HomeScreen } from './src/screens/HomeScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { BottomNavBar } from './src/components/navigation/BottomNavBar';
import { BiometricsWizardModal } from './src/components/wizard/BiometricsWizardModal';
import { ChatbotFab } from './src/components/chatbot/ChatbotFab';
import { ChatbotDrawer } from './src/components/chatbot/ChatbotDrawer';
import { appStyles } from './src/styles/app.styles';

function MainApp() {
  const [activeTab, setActiveTab] = useState('Home');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isScannerAuthGateOpen, setIsScannerAuthGateOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const { isAuthenticated, isHydrating } = useAuth();
  const { openDrawer } = useChatbot();
  const { isDark, colors } = useTheme();

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveTab('Home');
      setIsScannerOpen(false);
      setIsScannerAuthGateOpen(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isScannerOpen) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setIsScannerOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [isScannerOpen]);

  // Require authentication before opening Food Scanner (mirrors Unity commit bce5df8)
  const handleRequestOpenScanner = () => {
    if (!isAuthenticated) {
      setIsScannerAuthGateOpen(true);
      return;
    }
    setIsScannerOpen(true);
  };

  if (isHydrating) {
    return (
      <View
        style={[
          appStyles.hydratingContainer,
          { backgroundColor: colors.background },
        ]}
        testID="app-auth-hydrating"
      >
        <StatusBar
          style={isDark ? 'light' : 'dark'}
          backgroundColor={colors.background}
        />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View
        style={[appStyles.container, { backgroundColor: colors.background }]}
        testID="auth-only-screen"
      >
        <StatusBar
          style={isDark ? 'light' : 'dark'}
          backgroundColor={colors.background}
        />
        <ProfileScreen onOpenWizard={() => setIsWizardOpen(true)} />
      </View>
    );
  }

  return (
    <View style={[appStyles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        style={isScannerOpen || isDark ? 'light' : 'dark'}
        backgroundColor={isScannerOpen ? '#000000' : colors.background}
      />

      {/* Active Screen */}
      <View style={appStyles.screenContainer}>
        {activeTab === 'Home' && (
          <HomeScreen onNavigateTab={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === 'Diary' && (
          <DiaryScreen
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenScanner={handleRequestOpenScanner}
          />
        )}
        {activeTab === 'Insights' && (
          <InsightsScreen onNavigateTab={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen onOpenWizard={() => setIsWizardOpen(true)} />
        )}
      </View>

      {/* Clinical Chatbot Floating Button (hidden when full-screen scanner is open) */}
      <ChatbotFab onPress={openDrawer} visible={!isScannerOpen} />

      {/* Unity-Parity 5-Slot Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        onTabSelect={(tab) => setActiveTab(tab)}
        onOpenScanner={handleRequestOpenScanner}
      />

      {/* Guest Auth Gate Prompt for Food Scanner */}
      <Modal
        visible={isScannerAuthGateOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsScannerAuthGateOpen(false)}
      >
        <View style={appStyles.authGateBackdrop}>
          <View
            style={[
              appStyles.authGateCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            testID="scanner-auth-gate-modal"
          >
            <View
              style={[
                appStyles.errorIconBadge,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons name="scan-outline" size={30} color={colors.primary} />
            </View>
            <Text style={[appStyles.errorTitle, { color: colors.text }]}>
              Đăng Nhập Để Quét Món Ăn
            </Text>
            <Text style={[appStyles.errorMessage, { color: colors.textMuted }]}>
              Vui lòng đăng nhập tài khoản để nhận diện món ăn, kiểm tra cảnh báo dị ứng và lưu trực tiếp vào nhật ký dinh dưỡng của bạn.
            </Text>
            <View style={appStyles.authGateActions}>
              <TouchableOpacity
                testID="scanner-gate-btn-cancel"
                style={[
                  appStyles.authGateCancelBtn,
                  { backgroundColor: colors.cardMuted },
                ]}
                onPress={() => setIsScannerAuthGateOpen(false)}
              >
                <Text
                  style={[
                    appStyles.authGateCancelText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Để sau
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="scanner-gate-btn-login"
                style={[
                  appStyles.authGateLoginBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => {
                  setIsScannerAuthGateOpen(false);
                  setActiveTab('Profile');
                }}
              >
                <Text style={appStyles.authGateLoginText}>Đăng Nhập Ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full-Screen Camera Scanner Overlay (in-tree host avoids iOS Modal CameraView bounds race) */}
      {isScannerOpen && (
        <View style={appStyles.scannerFullScreenHost}>
          <ScannerScreen
            onClose={() => setIsScannerOpen(false)}
            onScanComplete={() => {
              setIsScannerOpen(false);
              setActiveTab('Diary');
            }}
          />
        </View>
      )}

      {/* 5-Step Biometrics & Health Onboarding Wizard */}
      <BiometricsWizardModal
        visible={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCompleted={() => setActiveTab('Home')}
      />

      {/* Clinical Nutrition Assistant Drawer */}
      <ChatbotDrawer />
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <ConfigProvider>
            <AuthProvider>
              <NutritionProvider>
                <ChatbotProvider>
                  <MainApp />
                </ChatbotProvider>
              </NutritionProvider>
            </AuthProvider>
          </ConfigProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
