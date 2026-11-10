import React from 'react';
import { View, Text } from 'react-native';
import { scannerStyles } from '../../styles/scanner.styles';

export function ScanReticle({ statusMessage }) {
  return (
    <View style={scannerStyles.centerReticleContainer}>
      <View style={scannerStyles.scanFrame}>
        {/* 4 Corner Green Brackets */}
        <View style={[scannerStyles.cornerBracket, scannerStyles.cornerTL]} />
        <View style={[scannerStyles.cornerBracket, scannerStyles.cornerTR]} />
        <View style={[scannerStyles.cornerBracket, scannerStyles.cornerBL]} />
        <View style={[scannerStyles.cornerBracket, scannerStyles.cornerBR]} />

        {/* Center Crosshair */}
        <Text style={scannerStyles.crosshair}>+</Text>
      </View>

      {/* Floating Guidance Banner */}
      <View style={scannerStyles.guidancePill}>
        <Text style={scannerStyles.guidanceText}>
          {statusMessage || '🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)'}
        </Text>
      </View>
    </View>
  );
}
