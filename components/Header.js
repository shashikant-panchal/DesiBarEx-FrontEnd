import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function Header({ onSettingsPress }) {
  return (
    <LinearGradient colors={['#1B3A63', '#0B1B33']} style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Image source={require('../assets/logo.jpeg')} style={styles.logoImg} />
          <Text style={styles.wordmark}>
            <Text style={styles.wordmarkDesiBar}>DesiBar</Text>
            <Text style={styles.wordmarkEx}>Ex</Text>
          </Text>
        </View>
        <TouchableOpacity onPress={onSettingsPress} style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderBottomColor: '#F1791F'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  logoImg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 10
  },
  wordmark: {
    fontFamily: 'Sora_700Bold',
    fontSize: 22,
    letterSpacing: 0.2
  },
  wordmarkDesiBar: {
    color: '#FF9142'
  },
  wordmarkEx: {
    color: '#2FAE64'
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)'
  }
});
