import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
  withTiming,
  Extrapolate,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

const SPRING_CONFIG = { damping: 15, stiffness: 120 };

export default function TinderCard({ profile, onSwipe, isFirst, index, swipeX }: any) {
  const translateX = useSharedValue(0);

  // Penting: Reset posisi secara halus jika card ini berpindah posisi
  useEffect(() => {
    if (!isFirst) {
      translateX.value = 0;
    }
  }, [isFirst]);

  const gesture = Gesture.Pan()
    .enabled(isFirst)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      if (swipeX) swipeX.value = event.translationX;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: 300 }, () => {
          runOnJS(onSwipe)('right');
        });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: 300 }, () => {
          runOnJS(onSwipe)('left');
        });
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
        if (swipeX) swipeX.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    // Gunakan nilai swipeX dari card paling atas untuk menggerakkan card di bawahnya
    const currentX = isFirst ? translateX.value : (swipeX?.value || 0);
    
    const scale = interpolate(
      Math.abs(currentX),
      [0, SWIPE_THRESHOLD],
      [interpolate(index, [0, 1, 2], [1, 0.94, 0.88]), interpolate(index, [0, 1, 2], [1, 1, 0.94])],
      Extrapolate.CLAMP
    );

    const translateY = interpolate(
      Math.abs(currentX),
      [0, SWIPE_THRESHOLD],
      [interpolate(index, [0, 1, 2], [0, 12, 25]), interpolate(index, [0, 1, 2], [0, 0, 12])],
      Extrapolate.CLAMP
    );

    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      [-20, 0, 20]
    );

    return {
      transform: [
        { translateX: isFirst ? translateX.value : 0 },
        { translateY: withSpring(translateY, SPRING_CONFIG) },
        { rotate: isFirst ? `${rotate}deg` : '0deg' },
        { scale: withSpring(scale, SPRING_CONFIG) },
      ],
      zIndex: 100 - index,
    };
  });

  const iconOverlayStyle = (type: 'like' | 'nope') => useAnimatedStyle(() => {
    const isLike = type === 'like';
    const inputRange = isLike ? [0, SWIPE_THRESHOLD] : [-SWIPE_THRESHOLD, 0];
    const opacityRange = isLike ? [0, 1] : [1, 0];
    
    return {
      opacity: interpolate(translateX.value, inputRange, opacityRange, Extrapolate.CLAMP),
      transform: [
        { scale: interpolate(translateX.value, inputRange, isLike ? [0.6, 1.2] : [1.2, 0.6], Extrapolate.CLAMP) }
      ],
    };
  });

  return (
    // pointerEvents sebagai prop langsung, bukan di dalam style (fix warning)
    <View style={styles.cardContainer} pointerEvents={isFirst ? 'auto' : 'none'}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, animatedStyle]}>
          <View style={[styles.imagePlaceholder, { backgroundColor: profile.color }]} />
          
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.gradient}
          />

          {isFirst && (
            <>
              <Animated.View style={[styles.iconBox, styles.likeBox, iconOverlayStyle('like')]}>
                <Ionicons name="heart" size={50} color="#4ade80" />
              </Animated.View>
              <Animated.View style={[styles.iconBox, styles.nopeBox, iconOverlayStyle('nope')]}>
                <Ionicons name="close" size={50} color="#ef4444" />
              </Animated.View>
            </>
          )}

          <View style={styles.info}>
            <Text style={styles.name}>{profile.name}, {profile.age}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color="#ccc" />
              <Text style={styles.location}> 2 km away</Text>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  card: {
    width: SCREEN_WIDTH * 0.92,
    height: 550,
    borderRadius: 24,
    backgroundColor: '#fff',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  imagePlaceholder: { flex: 1 },
  gradient: { ...StyleSheet.absoluteFillObject },
  info: { position: 'absolute', bottom: 30, left: 25 },
  name: { color: 'white', fontSize: 32, fontWeight: '800' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  location: { color: '#ccc', fontSize: 16 },
  iconBox: {
    position: 'absolute',
    top: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  likeBox: { left: 30, borderColor: '#4ade80', borderWidth: 4 },
  nopeBox: { right: 30, borderColor: '#ef4444', borderWidth: 4 },
});