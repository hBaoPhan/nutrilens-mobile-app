import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { streakStyles } from '../../styles/streak.styles';

/**
 * TikTok-style multi-layer flame streak icon with smooth burning flicker
 * when the user has logged activity today.
 */
export function StreakFlameBadge({
  streakDays = 0,
  isActiveToday = false,
  showLabel = false,
  onPress,
  testID = 'streak-flame-badge',
}) {
  const flickerScale = useRef(new Animated.Value(1)).current;
  const isBurning = isActiveToday && streakDays > 0;

  useEffect(() => {
    if (!isBurning) {
      flickerScale.setValue(1);
      return undefined;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerScale, {
          toValue: 1.08,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.timing(flickerScale, {
          toValue: 0.96,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(flickerScale, {
          toValue: 1.0,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isBurning, flickerScale]);

  const outerFill = isBurning ? '#FF5722' : '#CBD5E1';
  const midFill = isBurning ? '#FF9800' : '#94A3B8';
  const coreFill = isBurning ? '#FFE082' : '#E2E8F0';

  const content = (
    <View
      testID={testID}
      style={[streakStyles.pill, isBurning && streakStyles.pillActive]}
    >
      <Animated.View style={{ transform: [{ scale: flickerScale }] }}>
        <Svg width={20} height={22} viewBox="0 0 24 26">
          {/* Outer Flame Silhouette */}
          <Path
            d="M12.6 1.5C12.6 1.5 18.8 6.4 19.6 12.8C20.2 17.5 17 22.8 12 24C6.8 23.2 3.8 18.2 4.5 13.1C5 9.6 7.1 7.1 8.4 5.7C8.2 7.8 9.2 9.4 10.4 9.7C9.7 6.8 10.9 3.6 12.6 1.5Z"
            fill={outerFill}
          />
          {/* Mid Amber Flame */}
          <Path
            d="M12.3 8.2C12.3 8.2 16.2 11.4 16.5 15.4C16.8 18.9 14.7 21.8 12 22.6C9.1 21.9 7.4 18.8 7.8 15.5C8.1 13.1 9.5 11.5 10.5 10.5C10.5 11.8 11.1 12.6 11.8 12.8C11.4 11.1 11.7 9.4 12.3 8.2Z"
            fill={midFill}
          />
          {/* Inner Bright Core */}
          <Path
            d="M12.1 14.3C12.1 14.3 14.2 16.2 14.2 18.4C14.2 20.1 13.2 21.4 12 21.8C10.7 21.4 9.8 20.1 9.8 18.4C9.8 16.8 11 15.3 12.1 14.3Z"
            fill={coreFill}
          />
        </Svg>
      </Animated.View>
      <Text
        testID={`${testID}-count`}
        style={[streakStyles.countText, isBurning && streakStyles.countTextActive]}
      >
        {streakDays}
      </Text>
      {showLabel ? (
        <Text style={[streakStyles.unitText, isBurning && streakStyles.unitTextActive]}>
          ngày liên tiếp
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}
