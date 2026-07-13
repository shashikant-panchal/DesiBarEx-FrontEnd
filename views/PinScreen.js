import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, Dimensions, Modal, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function PinScreen({
  onVerifyPin,
  biometricsAvailable,
  biometricsEnabled,
  onTriggerBiometrics
}) {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const textPulse = useRef(new Animated.Value(0.5)).current;

  // Pulse animation loop for verifying text
  useEffect(() => {
    if (isVerifying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(textPulse, {
            toValue: 1.0,
            duration: 800,
            useNativeDriver: true
          }),
          Animated.timing(textPulse, {
            toValue: 0.5,
            duration: 800,
            useNativeDriver: true
          })
        ])
      ).start();
    } else {
      textPulse.setValue(0.5);
    }
  }, [isVerifying]);

  const handleKeyPress = (num) => {
    if (pin.length >= 4 || isVerifying) return;
    const newPin = pin + num;
    setPin(newPin);
    if (newPin.length === 4) {
      setIsVerifying(true);
      // Slight delay to allow verification loader to be appreciated before checking credentials
      setTimeout(() => {
        onVerifyPin(newPin, () => {
          setPin('');
          setIsVerifying(false);
        });
      }, 1200);
    }
  };

  const handleDelete = () => {
    if (pin.length > 0 && !isVerifying) {
      setPin(pin.slice(0, -1));
    }
  };

  return (
    <LinearGradient colors={['#1B3A63', '#0B1B33']} style={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={require('../assets/logo.jpeg')} style={styles.logo} />
        <Text style={styles.wordmark}>
          <Text style={styles.wordmarkDesiBar}>DesiBar</Text>
          <Text style={styles.wordmarkEx}>Ex</Text>
        </Text>
        <Text style={styles.prompt}>Enter Owner PIN</Text>
      </View>

      {/* 4 dots/circles representing entered digits */}
      <View style={styles.dotsContainer}>
        {[0, 1, 2, 3].map((index) => {
          const isFilled = pin.length > index;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                isFilled ? styles.dotFilled : styles.dotEmpty
              ]}
            />
          );
        })}
      </View>

      {/* Keypad */}
      <View style={styles.keypad}>
        <View style={styles.keypadRow}>
          {[1, 2, 3].map((n) => (
            <TouchableOpacity key={n} style={styles.key} onPress={() => handleKeyPress(n)} activeOpacity={0.7}>
              <Text style={styles.keyText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.keypadRow}>
          {[4, 5, 6].map((n) => (
            <TouchableOpacity key={n} style={styles.key} onPress={() => handleKeyPress(n)} activeOpacity={0.7}>
              <Text style={styles.keyText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.keypadRow}>
          {[7, 8, 9].map((n) => (
            <TouchableOpacity key={n} style={styles.key} onPress={() => handleKeyPress(n)} activeOpacity={0.7}>
              <Text style={styles.keyText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.keypadRow}>
          {/* Spacer to keep the 0 key centred (biometric is now a dedicated button below) */}
          <View style={[styles.key, { opacity: 0, backgroundColor: 'transparent', borderColor: 'transparent' }]} />
          <TouchableOpacity style={styles.key} onPress={() => handleKeyPress(0)} activeOpacity={0.7}>
            <Text style={styles.keyText}>0</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.key, styles.deleteKey]} onPress={handleDelete} activeOpacity={0.7}>
            <Ionicons name="backspace-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Dedicated "Continue with Biometric" option */}
        {biometricsAvailable && biometricsEnabled && (
          <TouchableOpacity
            style={styles.bioButton}
            onPress={onTriggerBiometrics}
            activeOpacity={0.85}
            disabled={isVerifying}
          >
            <Ionicons name="finger-print" size={22} color="#F1791F" />
            <Text style={styles.bioButtonText}>Continue with Biometric</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Verifying Loader Modal Overlay */}
      <Modal visible={isVerifying} transparent={true} animationType="fade">
        <View style={styles.verifyingOverlay}>
          <View style={styles.verifyingContainer}>
            <ActivityIndicator size="large" color="#F1791F" />
            <Animated.Text style={[styles.verifyingText, { opacity: textPulse }]}>
              Verifying owner details...
            </Animated.Text>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 50,
    paddingHorizontal: 30
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 40
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 22,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5
  },
  wordmark: {
    fontFamily: 'Sora_700Bold',
    fontSize: 26,
    letterSpacing: 0.5,
    marginBottom: 10
  },
  wordmarkDesiBar: {
    color: '#FF9142'
  },
  wordmarkEx: {
    color: '#2FAE64'
  },
  prompt: {
    fontSize: 14.5,
    fontFamily: 'Inter_600SemiBold',
    color: '#8B93A7',
    marginTop: 6,
    letterSpacing: 0.2
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 20,
    justifyContent: 'center',
    marginVertical: 30
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8
  },
  dotEmpty: {
    borderWidth: 1.5,
    borderColor: '#8B93A7',
    backgroundColor: 'transparent'
  },
  dotFilled: {
    backgroundColor: '#F1791F',
    borderWidth: 0
  },
  keypad: {
    width: '100%',
    maxWidth: 280,
    marginBottom: 20,
    gap: 16
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16
  },
  key: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)'
  },
  keyText: {
    fontSize: 24,
    fontFamily: 'Sora_600SemiBold',
    color: '#fff'
  },
  deleteKey: {
    backgroundColor: 'rgba(192, 57, 43, 0.2)',
    borderColor: 'rgba(192, 57, 43, 0.3)'
  },
  bioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 22,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(241, 121, 31, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(241, 121, 31, 0.4)'
  },
  bioButtonText: {
    fontSize: 14.5,
    fontFamily: 'Sora_600SemiBold',
    color: '#F1791F',
    letterSpacing: 0.2
  },
  verifyingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 27, 51, 0.75)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  verifyingContainer: {
    backgroundColor: '#fff',
    borderRadius: 22,
    paddingVertical: 30,
    paddingHorizontal: 25,
    alignItems: 'center',
    width: '80%',
    maxWidth: 280,
    borderWidth: 1.5,
    borderColor: 'rgba(241, 121, 31, 0.18)',
    shadowColor: '#0b1b33',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8
  },
  verifyingText: {
    marginTop: 18,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#141B2D',
    textAlign: 'center'
  }
});
