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
        allergenPresence:
          item.allergenPresence && typeof item.allergenPresence === 'object'
            ? item.allergenPresence
            : null,
        visualAllergenNotes:
          typeof item.visualAllergenNotes === 'string' && item.visualAllergenNotes.trim()
            ? item.visualAllergenNotes.trim()
            : null,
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

export function normalizeUploadFileUri(rawUri) {
  const uri = String(rawUri || '').trim();
  if (!uri) return '';
  if (uri.startsWith('/')) {
    return `file://${uri}`;
  }
  return uri;
}

export function resolveUploadFileMeta(rawUri, fallbackName = 'capture.jpg', fallbackMime = 'image/jpeg') {
  const cleanUri = normalizeUploadFileUri(rawUri);
  const pathOnly = cleanUri.split(/[?#]/)[0];
  const rawName = pathOnly.split('/').pop() || fallbackName;
  const extMatch = /\.([a-zA-Z0-9]+)$/.exec(rawName);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';

  if (ext === 'png') {
    return { uri: cleanUri, name: rawName, type: 'image/png' };
  }
  if (ext === 'webp') {
    return { uri: cleanUri, name: rawName, type: 'image/webp' };
  }
  if (ext === 'jpg' || ext === 'jpeg') {
    return { uri: cleanUri, name: rawName, type: 'image/jpeg' };
  }

  const safeName = rawName.includes('.') ? `${rawName.replace(/\.[^.]+$/, '')}.jpg` : fallbackName;
  return { uri: cleanUri, name: safeName, type: fallbackMime };
}

export function readLocalFileBytes(uri, timeoutMs = 10000) {
  if (!uri) return Promise.resolve(null);
  if (typeof XMLHttpRequest === 'undefined') {
    return Promise.resolve(null);
  }
  // Avoid triggering unmocked XHR filesystem access on fake Jest URIs unless XHR was explicitly mocked
  const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
  const isMockedXhr = Boolean(XMLHttpRequest && (XMLHttpRequest._isMockFunction || XMLHttpRequest.__isNutriLensMock));
  if (isTestEnv && !isMockedXhr) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const xhr = new XMLHttpRequest();
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };

      xhr.open('GET', uri, true);
      xhr.responseType = 'arraybuffer';
      if (timeoutMs > 0) {
        xhr.timeout = timeoutMs;
      }

      xhr.onload = () => {
        const okStatus = xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300);
        if (!okStatus || !xhr.response) {
          done(null);
          return;
        }
        if (xhr.response instanceof ArrayBuffer) {
          done(new Uint8Array(xhr.response));
        } else if (ArrayBuffer.isView(xhr.response)) {
          done(
            new Uint8Array(
              xhr.response.buffer,
              xhr.response.byteOffset,
              xhr.response.byteLength
            )
          );
        } else {
          done(null);
        }
      };
      xhr.onerror = () => done(null);
      xhr.ontimeout = () => done(null);
      xhr.onabort = () => done(null);
      xhr.send(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Builds a multipart file part compatible with Expo SDK 58 WinterCG `fetch`
 * (`expo/winter/fetch/convertFormData.ts` requires `Blob` or `{ name, type, bytes() }`,
 * rejecting legacy React Native `{ uri, name, type }` objects with
 * "Unsupported FormDataPart implementation").
 */
export async function buildMultipartFilePart(
  rawUri,
  fallbackName = 'capture.jpg',
  fallbackMime = 'image/jpeg'
) {
  const meta = resolveUploadFileMeta(rawUri, fallbackName, fallbackMime);
  const rawBytes = await readLocalFileBytes(meta.uri);
  if (rawBytes && rawBytes.byteLength > 0) {
    return {
      uri: meta.uri,
      name: meta.name,
      type: meta.type,
      bytes: async () => rawBytes,
    };
  }
  return meta;
}

export const visionService = {
  async segmentImage(imageUri, arCapture = null, options = {}) {
    const normalizedUri = normalizeUploadFileUri(imageUri);
    if (!normalizedUri || normalizedUri === 'file://simulated_capture.jpg') {
      console.warn(
        '[NutriLens] Camera hardware image unavailable (simulated capture) — skipping remote upload'
      );
      return this.generateSimulatedDetection();
    }

    try {
      const formData = new FormData();
      const imagePart = await buildMultipartFilePart(normalizedUri, 'capture.jpg', 'image/jpeg');
      formData.append('image', imagePart);

      if (arCapture && arCapture.depthMapUri) {
        const depthUri = normalizeUploadFileUri(arCapture.depthMapUri);
        if (depthUri) {
          const depthPart = await buildMultipartFilePart(depthUri, 'depth_map.png', 'image/png');
          formData.append('depth_map', depthPart);
        }
      }

      if (arCapture && arCapture.arMetadata) {
        const serializedMetadata =
          typeof arCapture.arMetadata === 'string'
            ? arCapture.arMetadata
            : JSON.stringify(arCapture.arMetadata);
        formData.append('ar_metadata', serializedMetadata);
      }

      if (options && typeof options.userAllergies === 'string' && options.userAllergies.trim()) {
        formData.append('user_allergies', options.userAllergies.trim());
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
          ...(typeof options?.retryAttempts === 'number'
            ? { retryAttempts: options.retryAttempts, retryDelayMs: options.retryDelayMs ?? 0 }
            : {}),
        }
      );

      const normalized = normalizeSegmentationResponse(data);
      if (normalized) {
        return normalized;
      }
    } catch (e) {
      const causeDetail = e?.data ? ` | cause: ${String(e.data)}` : '';
      console.warn(
        `[NutriLens] AI Vision service unreachable, using offline fallback: ${e?.message}${causeDetail}`
      );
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
