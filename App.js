import React, { useState } from 'react';
import { View, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConfigProvider } from './src/context/ConfigContext';
import { AuthProvider } from './src/context/AuthContext';
import { NutritionProvider } from './src/context/NutritionContext';
import { ChatbotProvider, useChatbot } from './src/context/ChatbotContext';

import { ErrorBoundary } from './src/components/common/ErrorBoundary';
import { HomeScreen } from './src/screens/HomeScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { BottomNavBar } from './src/components/navigation/BottomNavBar';
import { MoreSettingsModal } from './src/components/navigation/MoreSettingsModal';
import { BiometricsWizardModal } from './src/components/wizard/BiometricsWizardModal';
import { ChatbotFab } from './src/components/chatbot/ChatbotFab';
import { ChatbotDrawer } from './src/components/chatbot/ChatbotDrawer';
import { appStyles } from './src/styles/app.styles';

function MainApp() {
  const [activeTab, setActiveTab] = useState('Home');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const { openDrawer } = useChatbot();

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
            onOpenScanner={() => setIsScannerOpen(true)}
          />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen onOpenWizard={() => setIsWizardOpen(true)} />
        )}
      </View>

      {/* Clinical RAG Chatbot Floating Button (hidden when full-screen scanner is open) */}
      <ChatbotFab onPress={openDrawer} visible={!isScannerOpen} />

      {/* 5-Slot Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        onTabSelect={(tab) => setActiveTab(tab)}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenMore={() => setIsMoreOpen(true)}
      />

      {/* Full-Screen AR / Camera Scanner Modal */}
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

      {/* More / System Info Modal */}
      <MoreSettingsModal
        visible={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        onOpenWizard={() => setIsWizardOpen(true)}
        onOpenChatbot={openDrawer}
        onNavigateProfile={() => setActiveTab('Profile')}
      />

      {/* Clinical RAG Chatbot Drawer */}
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
