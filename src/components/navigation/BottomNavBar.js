import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS, RADIUS } from '../../styles/theme';

export function BottomNavBar({ activeTab, onTabSelect, onOpenScanner }) {
  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        {/* Tab 1: Home */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabSelect('Home')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'Home' ? 'home' : 'home-outline'}
            size={22}
            color={activeTab === 'Home' ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.navLabel,
              activeTab === 'Home' && styles.navLabelActive,
            ]}
          >
            Trang Chủ
          </Text>
          {activeTab === 'Home' && <View style={styles.activeDot} />}
        </TouchableOpacity>

        {/* Tab 2: Diary */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabSelect('Diary')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'Diary' ? 'calendar' : 'calendar-outline'}
            size={22}
            color={activeTab === 'Diary' ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.navLabel,
              activeTab === 'Diary' && styles.navLabelActive,
            ]}
          >
            Nhật Ký
          </Text>
          {activeTab === 'Diary' && <View style={styles.activeDot} />}
        </TouchableOpacity>

        {/* Spacer for center FAB */}
        <View style={styles.fabPlaceholder} />

        {/* Tab 3: Profile */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onTabSelect('Profile')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'Profile' ? 'person' : 'person-outline'}
            size={22}
            color={activeTab === 'Profile' ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.navLabel,
              activeTab === 'Profile' && styles.navLabelActive,
            ]}
          >
            Hồ Sơ
          </Text>
          {activeTab === 'Profile' && <View style={styles.activeDot} />}
        </TouchableOpacity>
      </View>

      {/* Elevated Center Action Button (AR/Camera Scanner) */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.fabBtn}
          onPress={onOpenScanner}
          activeOpacity={0.85}
        >
          <Ionicons name="camera" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.fabLabel}>Quét AR</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    height: 64,
    width: '100%',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.card,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 68,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  navLabelActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 2,
  },
  fabPlaceholder: {
    width: 68,
  },
  fabContainer: {
    position: 'absolute',
    top: -24,
    alignItems: 'center',
  },
  fabBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    ...SHADOWS.elevated,
  },
  fabLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
});
