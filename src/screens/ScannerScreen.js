import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { visionService } from '../services/visionService';
import { nutritionService } from '../services/nutritionService';
import {
  computeReticleFrameSize,
  cropImageToReticleSquare,
} from '../utils/imageCropper';
import { isNativeArAvailable } from '../../modules/nutrilens-ar/src';
import { ArCameraSurface } from '../components/scanner/ArCameraSurface';
import { ScanReticle } from '../components/scanner/ScanReticle';
import { ScanResultSheet } from '../components/scanner/ScanResultSheet';
import { scannerStyles } from '../styles/scanner.styles';
import { COLORS } from '../styles/theme';

const DEFAULT_2D_GUIDANCE = 'Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)';
const DEFAULT_AR_SCANNING_GUIDANCE = 'Di chuyển nhẹ máy để AR nhận diện mặt bàn...';
const DEFAULT_AR_READY_GUIDANCE = 'Đã khóa mặt bàn 3D — Bấm chụp để đo thể tích';

function buildArCallouts(analysis, segItems, imgWidth, imgHeight) {
  if (!analysis || !Array.isArray(analysis.components)) return [];
  return analysis.components.slice(0, 5).map((comp, idx) => {
    const matchedSeg = segItems?.[idx];
    let centerX = 0.5;
    let centerY = 0.5;

    if (
      matchedSeg &&
      Array.isArray(matchedSeg.boundingBox) &&
      matchedSeg.boundingBox.length === 4 &&
      imgWidth > 0 &&
      imgHeight > 0
    ) {
      const [x1, y1, x2, y2] = matchedSeg.boundingBox;
      const sx = Math.max(0.1, Math.min(0.9, ((x1 + x2) / 2) / imgWidth));
      const sy = Math.max(0.1, Math.min(0.9, ((y1 + y2) / 2) / imgHeight));
      // Native ARKit sensor frame is landscape-right while UI is portrait
      centerX = imgWidth > imgHeight ? Math.max(0.1, Math.min(0.9, 1 - sy)) : sx;
      centerY = imgWidth > imgHeight ? sx : sy;
    }

    const kcal = Math.round(comp.caloriesKcal || 0);
    const weight = Math.round(comp.estimatedWeightGrams || 0);
    return {
      label: comp.displayName || comp.foodCode,
      sublabel: `${kcal} kcal • ${weight}g`,
      centerX,
      centerY,
    };
  });
}

export function ScannerScreen({ onClose, onScanComplete }) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { user } = useAuth();
  const { addMealLog, todaySummary } = useNutrition();

  const nativeArAvailable = useMemo(() => isNativeArAvailable(), []);

  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState('back');
  const [arEnabled, setArEnabled] = useState(nativeArAvailable);
  const [arTelemetry, setArTelemetry] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    nativeArAvailable ? DEFAULT_AR_SCANNING_GUIDANCE : DEFAULT_2D_GUIDANCE
  );
  const [analysisResult, setAnalysisResult] = useState(null);
  const [avgConfidence, setAvgConfidence] = useState(0.92);
  const [arMeasurementSummary, setArMeasurementSummary] = useState(null);
  const [measurementByCode, setMeasurementByCode] = useState({});
  const [recognitionEngine, setRecognitionEngine] = useState(null);
  const [aiClinicalSignals, setAiClinicalSignals] = useState(null);
  const [isDeepRescanning, setIsDeepRescanning] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [measuredViewport, setMeasuredViewport] = useState(null);

  const cameraRef = useRef(null);
  const reticleLayoutRef = useRef(null);
  const lastCapturedAssetRef = useRef(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  // Synchronous anti-spam guard + post-capture cooldown (prevents multi-tap before React re-renders)
  const captureLockRef = useRef(false);
  const lastCaptureFinishedAtRef = useRef(0);
  const CAPTURE_COOLDOWN_MS = 1200;

  const viewportWidth = measuredViewport?.width || screenWidth;
  const viewportHeight = measuredViewport?.height || screenHeight;
  const reticleSize = useMemo(
    () => computeReticleFrameSize(viewportWidth, viewportHeight),
    [viewportWidth, viewportHeight]
  );

  const handleRootLayout = useCallback((event) => {
    const layout = event?.nativeEvent?.layout;
    if (!layout || layout.width <= 0 || layout.height <= 0) return;
    setMeasuredViewport((prev) => {
      if (prev && prev.width === layout.width && prev.height === layout.height) {
        return prev;
      }
      return { width: layout.width, height: layout.height };
    });
  }, []);

  const handleReticleLayout = useCallback((event) => {
    const layout = event?.nativeEvent?.layout;
    if (!layout || layout.width <= 0 || layout.height <= 0) return;
    reticleLayoutRef.current = {
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height,
    };
  }, []);

  const isArActive = Boolean(nativeArAvailable && arEnabled && facing === 'back');
  const isShutterBlocked = isProcessing || Boolean(analysisResult);

  const handleTrackingUpdate = useCallback(
    (payload) => {
      if (!payload) return;
      setArTelemetry({
        active: true,
        trackingState: payload.trackingState || 'NORMAL',
        planeDetected: Boolean(payload.planeDetected),
        distanceCm:
          typeof payload.distanceCm === 'number' ? payload.distanceCm : null,
        tiltDeg: typeof payload.tiltDeg === 'number' ? payload.tiltDeg : null,
        hasLidarDepth: Boolean(payload.hasLidarDepth),
        mode: payload.mode || 'AR_PLANE_ONLY',
      });
    },
    []
  );

  const effectiveStatusMessage = useMemo(() => {
    if (isProcessing || analysisResult) return statusMessage;
    if (!isArActive) return statusMessage;
    if (arTelemetry?.planeDetected) {
      return DEFAULT_AR_READY_GUIDANCE;
    }
    return DEFAULT_AR_SCANNING_GUIDANCE;
  }, [isProcessing, analysisResult, isArActive, arTelemetry, statusMessage]);

  const triggerShutterFlash = () => {
    setIsFlashing(true);
    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 0.85,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => setIsFlashing(false));
  };

  const processCapturedAsset = async ({
    uri,
    width,
    height,
    skipCrop = false,
    arCapture = null,
    forceGemini = false,
    cropViewport = null,
  }) => {
    const reticleRect = reticleLayoutRef.current;
    const resolvedCropViewport =
      cropViewport ||
      (viewportWidth > 0 && viewportHeight > 0
        ? {
            viewportWidth,
            viewportHeight,
            reticleSize: reticleRect?.width || reticleSize,
            reticleCenterX: reticleRect
              ? reticleRect.x + reticleRect.width / 2
              : viewportWidth / 2,
            reticleCenterY: reticleRect
              ? reticleRect.y + reticleRect.height / 2
              : viewportHeight / 2,
          }
        : null);

    lastCapturedAssetRef.current = {
      uri,
      width,
      height,
      skipCrop,
      arCapture,
      cropViewport: resolvedCropViewport,
    };
    setIsProcessing(true);
    if (forceGemini) setIsDeepRescanning(true);
    setStatusMessage(
      forceGemini
        ? '✨ Đang phân tích sâu món ăn bằng AI Vision...'
        : arCapture
          ? '📐 Đang gửi khung hình 3D & bản đồ độ sâu lên AI...'
          : '✂️ Đang cắt chuẩn khung quét 1:1 & gửi AI...'
    );

    try {
      // Never crop AR frames because camera intrinsics & LiDAR depth align 1:1 to raw sensor pixels
      const preparedUri =
        skipCrop || arCapture
          ? uri
          : await cropImageToReticleSquare(uri, width, height, {
              viewport: resolvedCropViewport,
            });

      setStatusMessage(
        forceGemini
          ? '✨ AI Vision đang nhận diện & ước lượng dinh dưỡng...'
          : arCapture
            ? '🧊 Đang tính thể tích 3D từ dữ liệu AR & Depth AI...'
            : '🔍 Đang nhận diện món ăn thông minh...'
      );
      const segResult = await visionService.segmentImage(preparedUri, arCapture, {
        forceGemini,
        userAllergies: user?.allergies || '',
      });

      if (!segResult || !segResult.items || segResult.items.length === 0) {
        Alert.alert(
          'Không nhận diện được',
          'Không tìm thấy món ăn trong khung hình. Vui lòng thử lại.'
        );
        setStatusMessage(isArActive ? DEFAULT_AR_READY_GUIDANCE : DEFAULT_2D_GUIDANCE);
        setIsProcessing(false);
        return;
      }

      setAvgConfidence(segResult.avgConfidence || 0.92);
      setArMeasurementSummary(segResult.arMeasurementSummary || null);
      setRecognitionEngine(segResult.recognitionEngine || null);

      const nextMetrics = {};
      const mergedAllergens = new Set();
      const mergedConditions = new Set();
      segResult.items.forEach((item) => {
        if (!nextMetrics[item.foodCode]) {
          nextMetrics[item.foodCode] = {
            footprintAreaCm2: item.footprintAreaCm2,
            estimatedHeightCm: item.estimatedHeightCm,
            estimationSource: item.estimationSource,
          };
        }
        (item.allergenTags || []).forEach((t) => mergedAllergens.add(t));
        (item.conditionRisks || []).forEach((t) => mergedConditions.add(t));
      });
      setMeasurementByCode(nextMetrics);
      setAiClinicalSignals({
        allergenTags: Array.from(mergedAllergens),
        conditionRisks: Array.from(mergedConditions),
      });

      setStatusMessage('⚡ Đang tính toán thể tích 3D và dinh dưỡng...');

      const components = segResult.items.map((item) => ({
        foodCode: item.foodCode,
        displayName: item.displayName || item.name,
        foodType: item.foodType,
        volumeCm3: item.estimatedVolumeCm3 || 150,
        portionRatio: 1.0,
        recognitionSource: item.recognitionSource,
        isExternalDish: item.isExternalDish,
        inlineNutrition: item.isExternalDish ? item.inlineNutrition : null,
        allergenTags: item.allergenTags || [],
        conditionRisks: item.conditionRisks || [],
        allergenPresence: item.allergenPresence || null,
        visualAllergenNotes: item.visualAllergenNotes || null,
      }));

      const analysis = await nutritionService.multiVolumetricAnalyze(
        components,
        user.weightKg || 65,
        {
          userAllergies: user.allergies || '',
          userHealthConditions: user.healthConditions || '',
          todayConsumedCarbG: todaySummary?.totalCarbG || 0,
          todayConsumedFatG: todaySummary?.totalFatG || 0,
          todayConsumedKcal: todaySummary?.totalKcal || 0,
          dailyCalorieGoal: user.dailyCalorieGoal || 2000,
        }
      );

      setAnalysisResult(analysis);
      setStatusMessage('✓ Hoàn tất phân tích dinh dưỡng');

      if (arCapture && cameraRef.current?.setAnchoredCallouts) {
        const callouts = buildArCallouts(analysis, segResult.items, width, height);
        cameraRef.current.setAnchoredCallouts(callouts);
      }
    } catch (err) {
      Alert.alert(
        'Lỗi phân tích',
        'Không thể kết nối đến AI service hoặc backend: ' + err.message
      );
      setStatusMessage(isArActive ? DEFAULT_AR_READY_GUIDANCE : DEFAULT_2D_GUIDANCE);
    } finally {
      setIsProcessing(false);
      setIsDeepRescanning(false);
    }
  };

  const handleDeepAiRescan = async () => {
    const last = lastCapturedAssetRef.current;
    if (!last || isProcessing || isDeepRescanning) return;
    await processCapturedAsset({ ...last, forceGemini: true });
  };

  const handleCapture = async () => {
    if (!cameraRef.current || captureLockRef.current || isShutterBlocked) return;

    const now = Date.now();
    if (now - lastCaptureFinishedAtRef.current < CAPTURE_COOLDOWN_MS) {
      return;
    }

    // Lock synchronously before awaiting camera hardware so rapid taps cannot queue duplicate scans
    captureLockRef.current = true;
    setIsProcessing(true);
    setStatusMessage(
      isArActive ? '📸 Đang chụp khung hình AR 3D...' : '📸 Đang chụp ảnh món ăn...'
    );

    try {
      triggerShutterFlash();

      if (isArActive && cameraRef.current.isUsingNativeAr?.()) {
        const arFrame = await cameraRef.current.captureArFrame();
        if (arFrame && arFrame.imageUri) {
          await processCapturedAsset({
            uri: arFrame.imageUri,
            width: arFrame.width,
            height: arFrame.height,
            skipCrop: true,
            arCapture: {
              depthMapUri: arFrame.depthMapUri || null,
              arMetadata: arFrame.arMetadata || null,
            },
          });
        }
      } else {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.85,
        });

        if (photo && photo.uri) {
          await processCapturedAsset({
            uri: photo.uri,
            width: photo.width,
            height: photo.height,
          });
        }
      }
    } catch (e) {
      console.warn('[NutriLens] Camera capture failed, falling back to simulated capture:', e?.message || e);
      await processCapturedAsset({
        uri: 'file://simulated_capture.jpg',
        skipCrop: true,
      });
    } finally {
      captureLockRef.current = false;
      lastCaptureFinishedAtRef.current = Date.now();
      setIsProcessing(false);
    }
  };

  const handlePickImage = async () => {
    if (captureLockRef.current || isShutterBlocked) return;

    captureLockRef.current = true;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        await processCapturedAsset({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          skipCrop: true, // Already 1:1 edited via picker
        });
        lastCaptureFinishedAtRef.current = Date.now();
      }
    } catch (e) {
      console.warn('[NutriLens] Gallery picker error:', e);
    } finally {
      captureLockRef.current = false;
      setIsProcessing(false);
    }
  };

  const handleResetScan = () => {
    cameraRef.current?.clearCallouts?.();
    lastCapturedAssetRef.current = null;
    setAnalysisResult(null);
    setArMeasurementSummary(null);
    setMeasurementByCode({});
    setRecognitionEngine(null);
    setAiClinicalSignals(null);
    setStatusMessage(isArActive ? DEFAULT_AR_READY_GUIDANCE : DEFAULT_2D_GUIDANCE);
  };

  const handleSaveMeal = async (mealPayload) => {
    setIsSaving(true);
    try {
      await addMealLog(mealPayload);
      Alert.alert('Thành công', 'Đã lưu bữa ăn vào nhật ký dinh dưỡng!');
      handleResetScan();
      if (onScanComplete) onScanComplete();
    } catch (err) {
      Alert.alert('Lưu thất bại', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleArMode = () => {
    if (isShutterBlocked) return;
    cameraRef.current?.clearCallouts?.();
    setArEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setArTelemetry(null);
        setStatusMessage(DEFAULT_2D_GUIDANCE);
      } else {
        setStatusMessage(DEFAULT_AR_SCANNING_GUIDANCE);
      }
      return next;
    });
  };

  if (!permission) {
    return (
      <View style={scannerStyles.loadingContainer}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={scannerStyles.permissionContainer}>
        <Text style={scannerStyles.permissionTitle}>Cần cấp quyền Camera</Text>
        <Text style={scannerStyles.permissionSubtitle}>
          AR-NutriLens cần quyền truy cập camera để quét và phân tích dinh dưỡng thực phẩm.
        </Text>
        <TouchableOpacity
          style={scannerStyles.permissionBtn}
          onPress={requestPermission}
        >
          <Text style={scannerStyles.permissionBtnText}>Cấp Quyền Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={scannerStyles.permissionBackBtn} onPress={onClose}>
          <Text style={scannerStyles.permissionBackText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={scannerStyles.container}
      onLayout={handleRootLayout}
      testID="scanner-screen-root"
    >
      <ArCameraSurface
        ref={cameraRef}
        style={scannerStyles.camera}
        arEnabled={isArActive}
        facing={facing}
        torch={torch}
        showPlaneGrid={!analysisResult}
        onTrackingUpdate={handleTrackingUpdate}
      />

      {isFlashing && (
        <Animated.View
          style={[
            scannerStyles.flashOverlay,
            { opacity: flashAnim },
          ]}
          pointerEvents="none"
        />
      )}

      {/* Independent full-screen reticle layer locked to exact 50%/50% camera center */}
      <ScanReticle
        statusMessage={effectiveStatusMessage}
        arTelemetry={isArActive ? arTelemetry || { active: true } : null}
        frameSize={reticleSize}
        onFrameLayout={handleReticleLayout}
      />

      <View
        style={scannerStyles.overlayContainer}
        pointerEvents="box-none"
        testID="scanner-hud-overlay"
      >
        <View
          style={[
            scannerStyles.topBar,
            { paddingTop: Math.max(insets.top, 12) + 8 },
          ]}
        >
          <TouchableOpacity
            testID="scanner-btn-close"
            style={scannerStyles.topBtn}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={scannerStyles.topCenterGroup}>
            <View style={scannerStyles.statusPill}>
              <View style={scannerStyles.statusDot} />
              <Text style={scannerStyles.statusText}>
                {isProcessing
                  ? 'Đang phân tích món ăn'
                  : isArActive
                    ? 'Quét AR 3D'
                    : 'Quét Món Ăn'}
              </Text>
            </View>

            {nativeArAvailable && facing === 'back' && (
              <TouchableOpacity
                testID="scanner-btn-ar-toggle"
                style={[
                  scannerStyles.arTogglePill,
                  arEnabled && scannerStyles.arTogglePillActive,
                ]}
                onPress={handleToggleArMode}
                activeOpacity={0.75}
                disabled={isShutterBlocked}
              >
                <Text style={scannerStyles.arToggleText}>
                  {arEnabled ? 'AR 3D' : '2D'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            testID="scanner-btn-torch"
            style={scannerStyles.topBtn}
            onPress={() => setTorch((t) => !t)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={torch ? 'flash' : 'flash-off'}
              size={20}
              color={torch ? COLORS.accent : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        <View
          style={[
            scannerStyles.bottomControls,
            { paddingBottom: Math.max(insets.bottom, 16) + 14 },
          ]}
        >
          <TouchableOpacity
            testID="scanner-btn-gallery"
            style={[
              scannerStyles.sideActionBtn,
              isShutterBlocked && scannerStyles.sideActionBtnDisabled,
            ]}
            onPress={handlePickImage}
            activeOpacity={0.7}
            disabled={isShutterBlocked}
          >
            <Ionicons name="images" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={scannerStyles.shutterOuterRing}>
            <TouchableOpacity
              testID="scanner-btn-shutter"
              style={[
                scannerStyles.shutterInnerBtn,
                isShutterBlocked && scannerStyles.shutterInnerBtnDisabled,
              ]}
              onPress={handleCapture}
              activeOpacity={0.8}
              disabled={isShutterBlocked}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="camera" size={26} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            testID="scanner-btn-flip"
            style={[
              scannerStyles.sideActionBtn,
              isShutterBlocked && scannerStyles.sideActionBtnDisabled,
            ]}
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            activeOpacity={0.7}
            disabled={isShutterBlocked}
          >
            <Ionicons name="camera-reverse" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {analysisResult && (
        <ScanResultSheet
          analysisResult={analysisResult}
          avgConfidence={avgConfidence}
          arMeasurementSummary={arMeasurementSummary}
          measurementByCode={measurementByCode}
          recognitionEngine={recognitionEngine}
          aiClinicalSignals={aiClinicalSignals}
          onDeepAiRescan={handleDeepAiRescan}
          isDeepRescanning={isDeepRescanning}
          healthConditions={user.healthConditions || ''}
          allergies={user.allergies || ''}
          todaySummary={todaySummary}
          onSaveMeal={handleSaveMeal}
          onCancel={handleResetScan}
          isSaving={isSaving}
        />
      )}
    </View>
  );
}
