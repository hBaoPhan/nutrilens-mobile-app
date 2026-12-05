import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { visionService } from '../services/visionService';
import { nutritionService } from '../services/nutritionService';
import { cropImageToReticleSquare } from '../utils/imageCropper';
import { ScanReticle } from '../components/scanner/ScanReticle';
import { ScanResultSheet } from '../components/scanner/ScanResultSheet';
import { scannerStyles } from '../styles/scanner.styles';
import { COLORS } from '../styles/theme';

export function ScannerScreen({ onClose, onScanComplete }) {
  const { user } = useAuth();
  const { addMealLog } = useNutrition();

  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState('back');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    '🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)'
  );
  const [analysisResult, setAnalysisResult] = useState(null);
  const [avgConfidence, setAvgConfidence] = useState(0.92);

  const cameraRef = useRef(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  // Synchronous anti-spam guard + post-capture cooldown (prevents multi-tap before React re-renders)
  const captureLockRef = useRef(false);
  const lastCaptureFinishedAtRef = useRef(0);
  const CAPTURE_COOLDOWN_MS = 1200;

  const isShutterBlocked = isProcessing || Boolean(analysisResult);

  const triggerShutterFlash = () => {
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
    ]).start();
  };

  const processCapturedAsset = async ({ uri, width, height, skipCrop = false }) => {
    setIsProcessing(true);
    setStatusMessage('✂️ Đang cắt chuẩn khung quét 1:1 & gửi AI...');

    try {
      const preparedUri = skipCrop
        ? uri
        : await cropImageToReticleSquare(uri, width, height);

      setStatusMessage('🔍 Đang nhận diện món ăn thông minh...');
      const segResult = await visionService.segmentImage(preparedUri);

      if (!segResult || !segResult.items || segResult.items.length === 0) {
        Alert.alert(
          'Không nhận diện được',
          'Không tìm thấy món ăn trong khung hình. Vui lòng thử lại.'
        );
        setStatusMessage('🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)');
        setIsProcessing(false);
        return;
      }

      setAvgConfidence(segResult.avgConfidence || 0.92);
      setStatusMessage('⚡ Đang tính toán thể tích 3D và dinh dưỡng...');

      const components = segResult.items.map((item) => ({
        foodCode: item.foodCode,
        volumeCm3: item.estimatedVolumeCm3 || 150,
        portionRatio: 1.0,
      }));

      const analysis = await nutritionService.multiVolumetricAnalyze(
        components,
        user.weightKg || 65
      );

      setAnalysisResult(analysis);
      setStatusMessage('✓ Hoàn tất phân tích dinh dưỡng');
    } catch (err) {
      Alert.alert(
        'Lỗi phân tích',
        'Không thể kết nối đến AI service hoặc backend: ' + err.message
      );
      setStatusMessage('🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)');
    } finally {
      setIsProcessing(false);
    }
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
    setStatusMessage('📸 Đang chụp ảnh món ăn...');

    try {
      triggerShutterFlash();
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: true,
      });

      if (photo && photo.uri) {
        await processCapturedAsset({
          uri: photo.uri,
          width: photo.width,
          height: photo.height,
        });
      }
    } catch (e) {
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

  const handleSaveMeal = async (mealPayload) => {
    setIsSaving(true);
    try {
      await addMealLog(mealPayload);
      Alert.alert('Thành công', 'Đã lưu bữa ăn vào nhật ký dinh dưỡng!');
      setAnalysisResult(null);
      if (onScanComplete) onScanComplete();
    } catch (err) {
      Alert.alert('Lưu thất bại', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!permission) {
    return (
      <View
        style={[
          scannerStyles.container,
          { justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={[
          scannerStyles.container,
          { justifyContent: 'center', alignItems: 'center', padding: 24 },
        ]}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: '700',
            marginBottom: 12,
            textAlign: 'center',
          }}
        >
          Cần cấp quyền Camera
        </Text>
        <Text
          style={{
            color: '#94A3B8',
            fontSize: 14,
            textAlign: 'center',
            marginBottom: 24,
          }}
        >
          AR-NutriLens cần quyền truy cập camera để quét và phân tích dinh dưỡng thực phẩm.
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: COLORS.primary,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
          }}
          onPress={requestPermission}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Cấp Quyền Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ marginTop: 16 }} onPress={onClose}>
          <Text style={{ color: '#94A3B8' }}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={scannerStyles.container} testID="scanner-screen-root">
      <CameraView
        ref={cameraRef}
        style={scannerStyles.camera}
        facing={facing}
        enableTorch={torch}
      />

      <Animated.View
        style={[
          scannerStyles.overlayContainer,
          { backgroundColor: '#FFFFFF', opacity: flashAnim },
        ]}
        pointerEvents="none"
      />

      <SafeAreaView style={scannerStyles.overlayContainer} pointerEvents="box-none">
        <View style={scannerStyles.topBar}>
          <TouchableOpacity
            testID="scanner-btn-close"
            style={scannerStyles.topBtn}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={scannerStyles.statusPill}>
            <View style={scannerStyles.statusDot} />
            <Text style={scannerStyles.statusText}>
              {isProcessing ? '⚡ Đang phân tích món ăn' : '📸 Quét Món Ăn'}
            </Text>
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

        <ScanReticle statusMessage={statusMessage} />

        <View style={scannerStyles.bottomControls}>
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
      </SafeAreaView>

      {analysisResult && (
        <ScanResultSheet
          analysisResult={analysisResult}
          avgConfidence={avgConfidence}
          healthConditions={user.healthConditions || ''}
          allergies={user.allergies || ''}
          onSaveMeal={handleSaveMeal}
          onCancel={() => {
            setAnalysisResult(null);
            setStatusMessage('🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)');
          }}
          isSaving={isSaving}
        />
      )}
    </View>
  );
}
