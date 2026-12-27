import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { navigationStyles } from '../../styles/navigation.styles';

const TAB_HIT_SLOP = { top: 8, bottom: 8, left: 6, right: 6 };

export function BottomNavBar({
  activeTab,
  onTabSelect,
  onOpenScanner,
}) {
  const { colors } = useTheme();

  const renderTab = (id, label, iconActive, iconOutline) => {
    const isActive = activeTab === id;
    return (
      <TouchableOpacity
        testID={`nav-tab-${id.toLowerCase()}`}
        style={navigationStyles.navItem}
        onPress={() => onTabSelect(id)}
        activeOpacity={0.7}
        hitSlop={TAB_HIT_SLOP}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: isActive }}
      >
        <Ionicons
          name={isActive ? iconActive : iconOutline}
          size={22}
          color={isActive ? colors.text : colors.textMuted}
        />
        <Text
          style={[
            navigationStyles.navLabel,
            { color: isActive ? colors.text : colors.textMuted },
            isActive && navigationStyles.navLabelActive,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {isActive ? (
          <View
            style={[
              navigationStyles.activeDot,
              { backgroundColor: colors.primary },
            ]}
          />
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={navigationStyles.container}>
      <View
        style={[
          navigationStyles.bar,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        {renderTab('Home', 'Trang Chủ', 'home', 'home-outline')}
        {renderTab('Diary', 'Nhật Ký', 'calendar', 'calendar-outline')}

        {/* Center elevated AR Scanner FAB slot */}
        <View style={navigationStyles.fabSlot} />

        {renderTab('Insights', 'Thống Kê', 'bar-chart', 'bar-chart-outline')}
        {renderTab('Profile', 'Cá Nhân', 'person', 'person-outline')}
      </View>

      {/* Elevated Center Culinary-Orange AR Scanner FAB */}
      <View style={navigationStyles.fabContainer}>
        <TouchableOpacity
          testID="nav-fab-scanner"
          style={[
            navigationStyles.fabBtn,
            {
              backgroundColor: colors.primary,
              borderColor: colors.background,
            },
          ]}
          onPress={onOpenScanner}
          activeOpacity={0.85}
          hitSlop={TAB_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel="Quét món ăn bằng AR"
        >
          <Ionicons name="scan" size={26} color={colors.textWhite} />
        </TouchableOpacity>
        <Text style={[navigationStyles.fabLabel, { color: colors.text }]}>
          Quét AR
        </Text>
      </View>
    </View>
  );
}
