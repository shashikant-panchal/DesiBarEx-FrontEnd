import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';

export default function TabBar({ activeTab, onTabChange, tabSlider, containerWidth, setContainerWidth }) {
  const showIndicator = ['entry', 'dash', 'report'].includes(activeTab);

  const activeTabIndicatorStyle = containerWidth > 0 ? {
    width: (containerWidth - 8) / 3,
    transform: [{
      translateX: tabSlider.interpolate({
        inputRange: [0, 1, 2],
        outputRange: [0, (containerWidth - 8) / 3, ((containerWidth - 8) / 3) * 2]
      })
    }]
  } : {};

  return (
    <View
      style={styles.tabsContainer}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {containerWidth > 0 && showIndicator && (
        <Animated.View style={[styles.activeTabIndicator, activeTabIndicatorStyle]} />
      )}
      
      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => onTabChange('entry', 0)}
      >
        <Text style={[styles.tabBtnText, activeTab === 'entry' && styles.tabBtnTextActive]}>
          Log Entry
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => onTabChange('dash', 1)}
      >
        <Text style={[styles.tabBtnText, activeTab === 'dash' && styles.tabBtnTextActive]}>
          Dashboard
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.tabBtn}
        onPress={() => onTabChange('report', 2)}
      >
        <Text style={[styles.tabBtnText, activeTab === 'report' && styles.tabBtnTextActive]}>
          Reports
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsContainer: {
    flexDirection: 'row',
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 4,
    borderRadius: 12,
    position: 'relative'
  },
  activeTabIndicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    backgroundColor: '#F1791F',
    borderRadius: 9
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 9,
    zIndex: 2
  },
  tabBtnText: {
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '700',
    fontFamily: 'Sora_700Bold',
    fontSize: 12.5,
    letterSpacing: 0.2
  },
  tabBtnTextActive: {
    color: '#fff'
  }
});
