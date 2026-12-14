import React from 'react';
import { View, Text } from 'react-native';
import { scannerStyles } from '../../styles/scanner.styles';

function isDistanceOptimal(distanceCm) {
  return typeof distanceCm === 'number' && distanceCm >= 25 && distanceCm <= 55;
}

function isTiltOptimal(tiltDeg) {
  return typeof tiltDeg === 'number' && tiltDeg >= 35 && tiltDeg <= 85;
}

export function ScanReticle({ statusMessage, arTelemetry = null }) {
  const arActive = Boolean(arTelemetry && arTelemetry.active);
  const planeDetected = Boolean(arTelemetry && arTelemetry.planeDetected);
  const hasLidar = Boolean(arTelemetry && arTelemetry.hasLidarDepth);
  const distanceCm = arTelemetry?.distanceCm ?? null;
  const tiltDeg = arTelemetry?.tiltDeg ?? null;

  const bracketColorStyle =
    arActive && !planeDetected ? scannerStyles.cornerBracketScanning : null;

  return (
    <View style={scannerStyles.centerReticleContainer}>
      {arActive && (
        <View style={scannerStyles.arTelemetryRow} testID="ar-telemetry-bar">
          <View
            style={[
              scannerStyles.arTelemetryChip,
              hasLidar && scannerStyles.arTelemetryChipLidar,
            ]}
          >
            <Text style={scannerStyles.arTelemetryChipText}>
              {hasLidar ? 'LiDAR 3D' : 'ARKit + Depth AI'}
            </Text>
          </View>

          <View
            style={[
              scannerStyles.arTelemetryChip,
              distanceCm !== null &&
                (isDistanceOptimal(distanceCm)
                  ? scannerStyles.arTelemetryChipGood
                  : scannerStyles.arTelemetryChipWarn),
            ]}
          >
            <Text style={scannerStyles.arTelemetryChipText}>
              {distanceCm !== null ? `${Math.round(distanceCm)} cm` : 'Quét mặt bàn...'}
            </Text>
          </View>

          {tiltDeg !== null && (
            <View
              style={[
                scannerStyles.arTelemetryChip,
                isTiltOptimal(tiltDeg)
                  ? scannerStyles.arTelemetryChipGood
                  : scannerStyles.arTelemetryChipWarn,
              ]}
            >
              <Text style={scannerStyles.arTelemetryChipText}>
                Góc {Math.round(tiltDeg)}°
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={scannerStyles.scanFrame}>
        {/* 4 Corner Brackets (emerald when locked, amber while scanning AR plane) */}
        <View
          style={[
            scannerStyles.cornerBracket,
            scannerStyles.cornerTL,
            bracketColorStyle,
          ]}
        />
        <View
          style={[
            scannerStyles.cornerBracket,
            scannerStyles.cornerTR,
            bracketColorStyle,
          ]}
        />
        <View
          style={[
            scannerStyles.cornerBracket,
            scannerStyles.cornerBL,
            bracketColorStyle,
          ]}
        />
        <View
          style={[
            scannerStyles.cornerBracket,
            scannerStyles.cornerBR,
            bracketColorStyle,
          ]}
        />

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
