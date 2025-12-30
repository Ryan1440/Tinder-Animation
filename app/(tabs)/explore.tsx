import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import TinderCard from '@/components/TinderCard';
import { Ionicons } from '@expo/vector-icons';

const INITIAL_DATA = [
  { id: 1, name: 'Jessica', age: 24, color: '#f472b6' },
  { id: 2, name: 'Michael', age: 28, color: '#60a5fa' },
  { id: 3, name: 'Sarah', age: 22, color: '#fbbf24' },
  { id: 4, name: 'Alex', age: 26, color: '#a78bfa' },
];

export default function ExploreScreen() {
  const [data, setData] = useState(INITIAL_DATA);
  const swipeX = useSharedValue(0);

  // Gunakan useCallback agar fungsi tetap stabil
  const handleSwipe = useCallback((direction: string) => {
    // Reset nilai swipeX ke 0 agar card berikutnya mulai dari tengah
    swipeX.value = 0;

    setData((prev) => {
      if (prev.length === 0) return prev;
      const [first, ...rest] = prev;
      // Looping: pindahkan card yang baru di-swipe ke posisi terakhir
      return [...rest, first];
    });
  }, [swipeX]);

  return (
    <View style={styles.container}>
      <View style={styles.stackContainer}>
        {data.length > 0 && data.map((profile, index) => {
          // Render maksimal 3 card untuk stabilitas performa
          if (index > 2) return null;
          return (
            <TinderCard
              key={profile.id}
              profile={profile}
              isFirst={index === 0}
              index={index}
              onSwipe={handleSwipe}
              swipeX={swipeX}
            />
          );
        }).reverse()}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.button, styles.btnSmall]}>
          <Ionicons name="refresh" size={24} color="#fbbf24" />
        </TouchableOpacity>
        
        {/* Tombol X (Nope) */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => handleSwipe('left')}
        >
          <Ionicons name="close" size={32} color="#ef4444" />
        </TouchableOpacity>
        
        {/* Tombol Heart (Like) */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => handleSwipe('right')}
        >
          <Ionicons name="heart" size={32} color="#4ade80" />
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.btnSmall]}>
          <Ionicons name="star" size={24} color="#3b82f6" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  stackContainer: { flex: 0.8, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  footer: {
    flex: 0.2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  btnSmall: { width: 48, height: 48, borderRadius: 24 },
});