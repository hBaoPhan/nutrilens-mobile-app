import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { navigationStyles } from '../../styles/navigation.styles';
import { COLORS } from '../../styles/theme';

export function BottomNavBar({
  activeTab,
  onTabSelect,
  onOpenScanner,
  onOpenMore,
}) {
  const renderTab = (id, label, iconActive, iconOutline, onPress) => {
    const isActive = activeTab === id;
    return (
      <TouchableOpacity
        testID={`nav-tab-${id.toLowerCase()}`}
        style={navigationStyles.navItem}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isActive ? iconActive : iconOutline}
          size={21}
          color={isActive ? COLORS.primary : COLORS.textMuted}
        />
        <Text
          style={[
            navigationStyles.navLabel,
            isActive && navigationStyles.navLabelActive,
          ]}
        >
          {label}
        </Text>
        {isActive ? <View style={navigationStyles.activeDot} /> : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={navigationStyles.container}>
      <View style={navigationStyles.bar}>
        {renderTab('Home', 'Trang Chủ', 'home', 'home-outline', () => onTabSelect('Home'))}
        {renderTab('Diary', 'Nhật Ký', 'calendar', 'calendar-outline', () => onTabSelect('Diary'))}

        {/* Center elevated FAB slot */}
        <View style={navigationStyles.fabSlot} />

        {renderTab('Profile', 'Hồ Sơ', 'person', 'person-outline', () => onTabSelect('Profile'))}
        {renderTab('More', 'Thêm', 'grid', 'grid-outline', () =>
          onOpenMore ? onOpenMore() : onTabSelect('Profile')
        )}
      </View>

      {/* Elevated Center AR Scanner FAB */}
      <View style={navigationStyles.fabContainer}>
        <TouchableOpacity
          testID="nav-fab-scanner"
          style={navigationStyles.fabBtn}
          onPress={onOpenScanner}
          activeOpacity={0.85}
        >
          <Ionicons name="camera" size={26} color={COLORS.textWhite} />
        </TouchableOpacity>
        <Text style={navigationStyles.fabLabel}>Quét AR</Text>
      </View>
    </View>
  );
}
