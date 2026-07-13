import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';

export default function ShimmerLoader({ activeTab }) {
  const shimmerValue = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerValue, {
          toValue: 0.75,
          duration: 800,
          useNativeDriver: true
        }),
        Animated.timing(shimmerValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  const ShimmerBlock = ({ style }) => (
    <Animated.View style={[style, { opacity: shimmerValue, backgroundColor: '#E4E9F2' }]} />
  );

  if (activeTab === 'entry') {
    return (
      <View style={styles.viewContainer}>
        {/* Card 1 */}
        <View style={styles.skeletalCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <ShimmerBlock style={{ width: 18, height: 18, borderRadius: 9, marginRight: 8 }} />
            <ShimmerBlock style={{ width: 100, height: 16, borderRadius: 4 }} />
          </View>
          <ShimmerBlock style={{ width: 80, height: 10, borderRadius: 3, marginBottom: 8 }} />
          <ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11, marginBottom: 16 }} />
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <ShimmerBlock style={{ width: 60, height: 10, borderRadius: 3, marginBottom: 8 }} />
              <ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} />
            </View>
            <View style={{ flex: 1 }}>
              <ShimmerBlock style={{ width: 60, height: 10, borderRadius: 3, marginBottom: 8 }} />
              <ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} /></View>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} /></View>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} /></View>
          </View>
          <ShimmerBlock style={{ width: '100%', height: 46, borderRadius: 13 }} />
        </View>

        {/* Card 2 */}
        <View style={styles.skeletalCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <ShimmerBlock style={{ width: 18, height: 18, borderRadius: 9, marginRight: 8 }} />
            <ShimmerBlock style={{ width: 120, height: 16, borderRadius: 4 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 50, borderRadius: 11 }} /></View>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 50, borderRadius: 11 }} /></View>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 50, borderRadius: 11 }} /></View>
          </View>
        </View>
      </View>
    );
  } else if (activeTab === 'dash') {
    return (
      <View style={styles.viewContainer}>
        {/* Filters Row */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          <ShimmerBlock style={{ width: 70, height: 32, borderRadius: 16 }} />
          <ShimmerBlock style={{ width: 70, height: 32, borderRadius: 16 }} />
          <ShimmerBlock style={{ width: 100, height: 32, borderRadius: 16 }} />
        </View>
        {/* Summary Row */}
        <View style={{ flexDirection: 'row', gap: 9, marginBottom: 16 }}>
          <ShimmerBlock style={{ flex: 1, height: 60, borderRadius: 14 }} />
          <ShimmerBlock style={{ flex: 1, height: 60, borderRadius: 14 }} />
          <ShimmerBlock style={{ flex: 1, height: 60, borderRadius: 14 }} />
        </View>
        {/* Accordion groups */}
        {[1, 2, 3].map((key) => (
          <View key={key} style={[styles.skeletalCard, { paddingVertical: 18, marginBottom: 12 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <ShimmerBlock style={{ width: 140, height: 16, borderRadius: 4, marginBottom: 6 }} />
                <ShimmerBlock style={{ width: 100, height: 10, borderRadius: 3 }} />
              </View>
              <ShimmerBlock style={{ width: 80, height: 26, borderRadius: 8 }} />
            </View>
          </View>
        ))}
      </View>
    );
  } else {
    return (
      <View style={styles.viewContainer}>
        <View style={styles.skeletalCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <ShimmerBlock style={{ width: 18, height: 18, borderRadius: 9, marginRight: 8 }} />
            <ShimmerBlock style={{ width: 110, height: 16, borderRadius: 4 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 16 }}>
            <ShimmerBlock style={{ width: 85, height: 32, borderRadius: 16 }} />
            <ShimmerBlock style={{ width: 85, height: 32, borderRadius: 16 }} />
            <ShimmerBlock style={{ width: 85, height: 32, borderRadius: 16 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} /></View>
            <View style={{ flex: 1 }}><ShimmerBlock style={{ width: '100%', height: 42, borderRadius: 11 }} /></View>
          </View>
          <ShimmerBlock style={{ width: '100%', height: 48, borderRadius: 13 }} />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  viewContainer: {
    flex: 1
  },
  skeletalCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.06)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  }
});
