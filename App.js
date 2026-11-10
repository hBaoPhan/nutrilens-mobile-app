import React, { useState } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConfigProvider } from './src/context/ConfigContext';
import { AuthProvider } from './src/context/AuthContext';
import { NutritionProvider } from './src/context/NutritionContext';

import { HomeScreen } from './src/screens/HomeScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { BottomNavBar } from './src/components/navigation/BottomNavBar';
import { COLORS } from './src/styles/theme';

function MainApp() {
  const [activeTab, setActiveTab] = useState('Home'); // 'Home' | 'Diary' | 'Profile'
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#F8FAF8" />

      {/* Screen Views */}
      <View style={styles.screenContainer}>
        {activeTab === 'Home' && (
          <HomeScreen
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'Diary' && (
          <DiaryScreen
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenScanner={() => setIsScannerOpen(true)}
          />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen />
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        onTabSelect={(tab) => setActiveTab(tab)}
        onOpenScanner={() => setIsScannerOpen(true)}
      />

      {/* AR / Camera Scanner Full-Screen Modal */}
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
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <MainApp />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenContainer: {
    flex: 1,
  },
});
