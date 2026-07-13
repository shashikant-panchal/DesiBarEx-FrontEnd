import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function AnimatedSplash({ onFinish }) {
  const logoScale = useRef(new Animated.Value(0.1)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  
  const textTranslateY = useRef(new Animated.Value(40)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const bgScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Start animations
    Animated.parallel([
      // Background slow grow
      Animated.timing(bgScale, {
        toValue: 1.1,
        duration: 2500,
        useNativeDriver: true
      }),
      // Logo zoom and fade in
      Animated.spring(logoScale, {
        toValue: 1.0,
        tension: 30,
        friction: 6,
        useNativeDriver: true
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
      // Logo spin
      Animated.timing(logoRotate, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true
      })
    ]).start();

    // Text slides up and fades in after logo starts spinning
    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.spring(textTranslateY, {
          toValue: 0,
          tension: 40,
          friction: 7,
          useNativeDriver: true
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true
        })
      ]),
      // Tagline fades in last
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true
      })
    ]).start();

    // End splash after 2.3 seconds
    const timer = setTimeout(() => {
      onFinish();
    }, 2300);

    return () => clearTimeout(timer);
  }, []);

  const spin = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.bgContainer, { transform: [{ scale: bgScale }] }]}>
        <LinearGradient colors={['#1B3A63', '#0B1B33', '#060F22']} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <View style={styles.content}>
        {/* Logo wrapper */}
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }, { rotate: spin }]
            }
          ]}
        >
          <Image source={require('../assets/logo.jpeg')} style={styles.logo} />
        </Animated.View>

        {/* Wordmark */}
        <Animated.View
          style={{
            opacity: textOpacity,
            transform: [{ translateY: textTranslateY }]
          }}
        >
          <Text style={styles.wordmark}>
            <Text style={styles.wordmarkDesiBar}>DesiBar</Text>
            <Text style={styles.wordmarkEx}>Ex</Text>
          </Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={{ opacity: taglineOpacity, marginTop: 12 }}>
          <Text style={styles.tagline}>PREMIUM INVENTORY MANAGER</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060F22',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  bgContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%'
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoWrapper: {
    marginBottom: 24,
    shadowColor: '#FF9142',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: '#FF9142'
  },
  wordmark: {
    fontFamily: 'Sora_800ExtraBold',
    fontSize: 36,
    letterSpacing: 0.5
  },
  wordmarkDesiBar: {
    color: '#FF9142'
  },
  wordmarkEx: {
    color: '#2FAE64'
  },
  tagline: {
    fontFamily: 'Inter_700Bold',
    fontSize: 10.5,
    color: '#8B93A7',
    letterSpacing: 3,
    textTransform: 'uppercase',
    textAlign: 'center'
  }
});
