import { API_ENDPOINTS } from '../config/api';
import { httpClient } from './httpClient';
import { FOODS_DATABASE, normalizeFoodCode, findFoodByCode } from '../constants/foodsData';

export function normalizeSegmentationResponse(raw) {
  if (!raw || !Array.isArray(raw.items) || raw.items.length === 0) {
    return null;
  }

  const items = raw.items
    .filter((item) => item && item.foodCode)
    .map((item) => {
      const normalizedCode = normalizeFoodCode(item.foodCode);
      const matched = findFoodByCode(normalizedCode);
      const isExternalDish = Boolean(
        item.isExternalDish ||
          item.recognitionSource === 'GEMINI_EXTERNAL' ||
          normalizedCode.startsWith('CUSTOM_') ||
          normalizedCode.startsWith('AI_')
      );
      const inlineNutrition =
        item.inlineNutrition && typeof item.inlineNutrition === 'object'
          ? item.inlineNutrition
          : null;
      const fallbackVol =
        inlineNutrition?.estimatedWeightGrams && inlineNutrition?.densityGramsPerCm3
          ? Math.round(
              (inlineNutrition.estimatedWeightGrams / inlineNutrition.densityGramsPerCm3) * 10
            ) / 10
          : matched?.volumeCm3 || 150;

      return {
        foodCode: normalizedCode,
        rawFoodCode: item.foodCode,
        confidence:
          typeof item.confidence === 'number'
            ? Math.round(item.confidence * 100) / 100
            : 0.9,
        name:
          (isExternalDish && item.displayName) ||
          (matched ? matched.name : item.displayName || normalizedCode),
        displayName: item.displayName || (matched ? matched.name : normalizedCode),
        category: item.category || matched?.category || null,
        foodType: item.foodType || matched?.foodType || 'COMPOSITE_DISH',
        recognitionSource: item.recognitionSource || 'YOLO_CATALOG',
        isExternalDish,
        inlineNutrition,
        allergenTags: Array.isArray(item.allergenTags) ? item.allergenTags : [],
        conditionRisks: Array.isArray(item.conditionRisks) ? item.conditionRisks : [],
        estimatedVolumeCm3:
          typeof item.estimatedVolumeCm3 === 'number' && item.estimatedVolumeCm3 > 0
            ? Math.round(item.estimatedVolumeCm3 * 10) / 10
            : fallbackVol,
        footprintAreaCm2:
          typeof item.footprintAreaCm2 === 'number' && item.footprintAreaCm2 > 0
            ? Math.round(item.footprintAreaCm2 * 10) / 10
            : null,
        estimatedHeightCm:
          typeof item.estimatedHeightCm === 'number' && item.estimatedHeightCm > 0
            ? Math.round(item.estimatedHeightCm * 100) / 100
            : null,
        estimationSource: item.estimationSource || 'CATALOG_DEFAULT',
        measurementConfidence:
          typeof item.measurementConfidence === 'number'
            ? Math.round(item.measurementConfidence * 100) / 100
            : null,
        boundingBox: Array.isArray(item.boundingBox) ? item.boundingBox : [],
        polygonNormalized: Array.isArray(item.polygonNormalized)
          ? item.polygonNormalized
          : [],
      };
    });

  if (items.length === 0) return null;

  const avgConfidence =
    Math.round(
      (items.reduce((acc, i) => acc + (i.confidence || 0.9), 0) / items.length) * 100
    ) / 100;

  return {
    status: raw.status || 'SUCCESS',
    totalComponentsDetected: items.length,
    avgConfidence,
    items,
    arMeasurementSummary:
      raw.arMeasurementSummary && typeof raw.arMeasurementSummary === 'object'
        ? raw.arMeasurementSummary
        : null,
    recognitionEngine: raw.recognitionEngine || 'YOLO8',
    fallbackTriggered: Boolean(raw.fallbackTriggered),
    fallbackReason: raw.fallbackReason || null,
    isSimulatedFallback: Boolean(raw.isSimulatedFallback),
  };
}

export const visionService = {
  async segmentImage(imageUri, arCapture = null, options = {}) {
    try {
      const formData = new FormData();
      const filename = String(imageUri || 'capture.jpg').split('/').pop() || 'capture.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';

      formData.append('image', {
        uri: imageUri,
        name: filename,
        type: type === 'image/jpg' ? 'image/jpeg' : type,
      });

      if (arCapture && arCapture.depthMapUri) {
        formData.append('depth_map', {
          uri: arCapture.depthMapUri,
          name: 'depth_map.png',
          type: 'image/png',
        });
      }

      if (arCapture && arCapture.arMetadata) {
        const serializedMetadata =
          typeof arCapture.arMetadata === 'string'
            ? arCapture.arMetadata
            : JSON.stringify(arCapture.arMetadata);
        formData.append('ar_metadata', serializedMetadata);
      }

      const queryParams = [];
      if (options && options.forceGemini) {
        queryParams.push('force_gemini=true');
      }
      if (options && options.allowGeminiFallback === false) {
        queryParams.push('allow_gemini_fallback=false');
      }
      const endpoint =
        queryParams.length > 0
          ? `${API_ENDPOINTS.VISION_SEGMENT}?${queryParams.join('&')}`
          : API_ENDPOINTS.VISION_SEGMENT;

      const data = await httpClient.uploadFormData(
        endpoint,
        formData,
        {
          auth: true,
          useAiBase: true,
          timeoutMs: arCapture || options?.forceGemini ? 35000 : 25000,
        }
      );

      const normalized = normalizeSegmentationResponse(data);
      if (normalized) {
        return normalized;
      }
    } catch (e) {
      console.warn('[NutriLens] AI Vision service unreachable, using offline fallback:', e?.message);
    }

    return this.generateSimulatedDetection();
  },

  generateSimulatedDetection() {
    const candidates = [
      ['PHO_BO'],
      ['COM_TAM', 'BOILED_EGG'],
      ['BUN_CHA_HA_NOI'],
      ['BANH_MI'],
      ['CHICKEN_BREAST', 'BROCCOLI', 'SWEET_POTATO'],
      ['GOI_CUON', 'SHRIMP_BOILED'],
    ];

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const rawItems = chosen.map((code) => {
      const food = FOODS_DATABASE.find((f) => f.foodCode === code);
      return {
        foodCode: code,
        confidence: Math.round((0.85 + Math.random() * 0.12) * 100) / 100,
        estimatedVolumeCm3: food?.volumeCm3 || 150,
        boundingBox: [50, 50, 300, 300],
      };
    });

    return normalizeSegmentationResponse({
      status: 'SUCCESS',
      items: rawItems,
      isSimulatedFallback: true,
    });
  },
};
