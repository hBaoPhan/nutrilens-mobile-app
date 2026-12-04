import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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

  const { isAuthenticated } = useAuth();
  const { openDrawer } = useChatbot();

  // Require authentication before opening Food Scanner (mirrors Unity commit bce5df8)
  const handleRequestOpenScanner = () => {
    if (!isAuthenticated) {
      setIsScannerAuthGateOpen(true);
      return;
    }
    setIsScannerOpen(true);
  };

  return (
    <View style={appStyles.container}>
      <StatusBar style="dark" backgroundColor="#F8FAF8" />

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
          <View style={appStyles.authGateCard} testID="scanner-auth-gate-modal">
            <Text style={appStyles.errorEmoji}>📸</Text>
            <Text style={appStyles.errorTitle}>Đăng Nhập Để Quét Món Ăn</Text>
            <Text style={appStyles.errorMessage}>
              Vui lòng đăng nhập tài khoản để nhận diện món ăn, kiểm tra cảnh báo dị ứng và lưu trực tiếp vào nhật ký dinh dưỡng của bạn.
            </Text>
            <View style={appStyles.authGateActions}>
              <TouchableOpacity
                testID="scanner-gate-btn-cancel"
                style={appStyles.authGateCancelBtn}
                onPress={() => setIsScannerAuthGateOpen(false)}
              >
                <Text style={appStyles.authGateCancelText}>Để sau</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="scanner-gate-btn-login"
                style={appStyles.authGateLoginBtn}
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

      {/* Full-Screen Camera Scanner Modal */}
      <Modal
        visible={isScannerOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setIsScannerOpen(false)}
      >
        <ScannerScreen
          onClose={() => setIsScannerOpen(false)}
          onScanComplete={() => {
            setIsScannerOpen(false);
            setActiveTab('Diary');
          }}
        />
      </Modal>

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
        <ConfigProvider>
          <AuthProvider>
            <NutritionProvider>
              <ChatbotProvider>
                <MainApp />
              </ChatbotProvider>
            </NutritionProvider>
          </AuthProvider>
        </ConfigProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
