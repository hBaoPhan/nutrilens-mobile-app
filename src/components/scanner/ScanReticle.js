import React from 'react';
import { View, Text, Platform } from 'react-native';
import { scannerStyles } from '../../styles/scanner.styles';

function isDistanceOptimal(distanceCm) {
  return typeof distanceCm === 'number' && distanceCm >= 25 && distanceCm <= 55;
}

function isTiltOptimal(tiltDeg) {
  return typeof tiltDeg === 'number' && tiltDeg >= 35 && tiltDeg <= 85;
}

export function ScanReticle({
  statusMessage,
  arTelemetry = null,
  frameSize = null,
  onFrameLayout = null,
}) {
  const arActive = Boolean(arTelemetry && arTelemetry.active);
  const planeDetected = Boolean(arTelemetry && arTelemetry.planeDetected);
  const hasLidar = Boolean(arTelemetry && arTelemetry.hasLidarDepth);
  const arMode = arTelemetry?.mode || '';
  const isAndroidAr = Platform.OS === 'android' || arMode === 'AR_CORE_DEPTH';
  const arEngineLabel = hasLidar
    ? isAndroidAr
      ? 'ARCore Depth 3D'
      : 'LiDAR 3D'
    : isAndroidAr
      ? 'ARCore + Depth AI'
      : 'ARKit + Depth AI';
  const distanceCm = arTelemetry?.distanceCm ?? null;
  const tiltDeg = arTelemetry?.tiltDeg ?? null;

  const resolvedFrameSize =
    typeof frameSize === 'number' && frameSize > 0
      ? frameSize
      : scannerStyles.scanFrame.width;
  const halfFrame = resolvedFrameSize / 2;

  const bracketColorStyle =
    arActive && !planeDetected ? scannerStyles.cornerBracketScanning : null;

  return (
    <View
      style={scannerStyles.centerReticleContainer}
      pointerEvents="none"
      testID="scanner-reticle-layer"
    >
      {arActive && (
        <View
          style={[
            scannerStyles.arTelemetrySlot,
            { marginBottom: halfFrame + 14 },
          ]}
        >
          <View style={scannerStyles.arTelemetryRow} testID="ar-telemetry-bar">
            <View
              style={[
                scannerStyles.arTelemetryChip,
                hasLidar && scannerStyles.arTelemetryChipLidar,
              ]}
            >
              <Text style={scannerStyles.arTelemetryChipText}>
                {arEngineLabel}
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
        </View>
      )}

      <View
        testID="scanner-reticle-frame"
        onLayout={onFrameLayout}
        style={[
          scannerStyles.scanFrame,
          { width: resolvedFrameSize, height: resolvedFrameSize },
        ]}
      >
        {/* 4 Corner Brackets (orange when locked, amber while scanning AR plane) */}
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

      {/* Floating Guidance Banner anchored below reticle without shifting reticle center */}
      <View
        style={[
          scannerStyles.guidanceSlot,
          { marginTop: halfFrame + 18 },
        ]}
      >
        <View style={scannerStyles.guidancePill}>
          <Text style={scannerStyles.guidanceText}>
            {statusMessage || 'Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)'}
          </Text>
        </View>
      </View>
    </View>
  );
}
