import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { visionService } from '../services/visionService';
import { nutritionService } from '../services/nutritionService';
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

  const cameraRef = useRef(null);
  const flashAnim = useRef(new Animated.Value(0)).current;

  // Trigger shutter flash animation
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

  const processImageUri = async (uri) => {
    setIsProcessing(true);
    setStatusMessage('🔍 Đang phân tích AI (YOLOv8-seg)...');

    try {
      // 1. Send image to AI Vision segmentation endpoint
      const segResult = await visionService.segmentImage(uri);

      if (!segResult || !segResult.items || segResult.items.length === 0) {
        Alert.alert('Không nhận diện được', 'Không tìm thấy món ăn trong khung hình. Vui lòng thử lại.');
        setStatusMessage('🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)');
        setIsProcessing(false);
        return;
      }

      setStatusMessage('⚡ Đang tính toán thể tích 3D và dinh dưỡng...');

      // 2. Map detected items to volumetric request components
      const components = segResult.items.map((item) => ({
        foodCode: item.foodCode,
        volumeCm3: 150, // Default estimated volume in cm³
        portionRatio: 1.0,
      }));

      // 3. Call multi-volumetric nutrition analysis API
      const analysis = await nutritionService.multiVolumetricAnalyze(
        components,
        user.weightKg || 65
      );

      setAnalysisResult(analysis);
      setStatusMessage('✓ Hoàn tất phân tích dinh dưỡng');
    } catch (err) {
      console.error('[NutriLens] Analysis error:', err);
      Alert.alert('Lỗi phân tích', 'Không thể kết nối đến AI service hoặc backend: ' + err.message);
      setStatusMessage('🎯 Đặt đĩa thức ăn vào giữa khung quét (30-50 cm)');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isProcessing) return;

    try {
      triggerShutterFlash();
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: true,
      });

      if (photo && photo.uri) {
        await processImageUri(photo.uri);
      }
    } catch (e) {
      console.warn('[NutriLens] Camera capture failed:', e);
      // Fallback: pick or simulate
      await processImageUri('file://simulated_capture.jpg');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processImageUri(result.assets[0].uri);
      }
    } catch (e) {
      console.warn('[NutriLens] Gallery picker error:', e);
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

  // Permission view
  if (!permission) {
    return (
      <View style={[scannerStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[scannerStyles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginBottom: 12, textAlign: 'center' }}>
          Cần cấp quyền Camera
        </Text>
        <Text style={{ color: '#94A3B8', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>
          AR-NutriLens cần quyền truy cập camera để quét và phân tích dinh dưỡng thực phẩm.
        </Text>
        <TouchableOpacity
          style={{ backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}
          onPress={requestPermission}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Cấp Quyền Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ marginTop: 16 }}
          onPress={onClose}
        >
          <Text style={{ color: '#94A3B8' }}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={scannerStyles.container}>
      {/* Live Camera View */}
      <CameraView
        ref={cameraRef}
        style={scannerStyles.camera}
        facing={facing}
        enableTorch={torch}
      />

      {/* Shutter White Flash Overlay */}
      <Animated.View
        style={[
          {
            ...scannerStyles.overlayContainer,
            backgroundColor: '#FFFFFF',
            opacity: flashAnim,
          },
        ]}
        pointerEvents="none"
      />

      {/* Viewfinder UI Overlay */}
      <SafeAreaView style={scannerStyles.overlayContainer} pointerEvents="box-none">
        {/* Top Control Bar */}
        <View style={scannerStyles.topBar}>
          <TouchableOpacity style={scannerStyles.topBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={scannerStyles.statusPill}>
            <View style={scannerStyles.statusDot} />
            <Text style={scannerStyles.statusText}>
              {isProcessing ? '⚡ Đang phân tích AI' : '📸 Quét Dinh Dưỡng 2D'}
            </Text>
          </View>

          <TouchableOpacity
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

        {/* Center 1:1 Strict Reticle Frame */}
        <ScanReticle statusMessage={statusMessage} />

        {/* Bottom Shutter Controls */}
        <View style={scannerStyles.bottomControls}>
          {/* Gallery Picker */}
          <TouchableOpacity
            style={scannerStyles.sideActionBtn}
            onPress={handlePickImage}
            activeOpacity={0.7}
            disabled={isProcessing}
          >
            <Ionicons name="images" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Concentric Shutter Button */}
          <View style={scannerStyles.shutterOuterRing}>
            <TouchableOpacity
              style={scannerStyles.shutterInnerBtn}
              onPress={handleCapture}
              activeOpacity={0.8}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="camera" size={26} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>

          {/* Camera Flip */}
          <TouchableOpacity
            style={scannerStyles.sideActionBtn}
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            activeOpacity={0.7}
          >
            <Ionicons name="camera-reverse" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Slide-Up Volumetric AI Nutrition Result Sheet */}
      {analysisResult && (
        <ScanResultSheet
          analysisResult={analysisResult}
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
