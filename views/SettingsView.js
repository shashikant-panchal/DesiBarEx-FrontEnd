import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Switch, ActivityIndicator } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function SettingsView({
  onResetLedger,
  onLogout,
  onUpdatePin,
  biometricsAvailable,
  biometricsEnabled,
  onToggleBiometrics,
  triggerAlert
}) {
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const handleSavePin = async () => {
    if (!oldPin || !newPin || !confirmPin) {
      triggerAlert('Validation Error', 'Please fill out all PIN fields.');
      return;
    }
    if (newPin.length !== 4 || oldPin.length !== 4) {
      triggerAlert('Validation Error', 'PIN must be exactly 4 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      triggerAlert('Validation Error', 'New PIN and confirm PIN do not match.');
      return;
    }
    setSavingPin(true);
    const success = await onUpdatePin(oldPin, newPin);
    setSavingPin(false);
    if (success) {
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
    }
  };

  return (
    <View style={styles.viewContainer}>
      {/* Change PIN Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="lock" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Change Owner PIN</Text>
        </View>

        <Text style={styles.fieldLabel}>Current PIN</Text>
        <TextInput
          style={[styles.input, styles.monoText]}
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry={true}
          placeholder="e.g. 6353"
          placeholderTextColor="#8B93A7"
          value={oldPin}
          onChangeText={setOldPin}
        />

        <Text style={styles.fieldLabel}>New 4-Digit PIN</Text>
        <TextInput
          style={[styles.input, styles.monoText]}
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry={true}
          placeholder="e.g. 1234"
          placeholderTextColor="#8B93A7"
          value={newPin}
          onChangeText={setNewPin}
        />

        <Text style={styles.fieldLabel}>Confirm New PIN</Text>
        <TextInput
          style={[styles.input, styles.monoText]}
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry={true}
          placeholder="e.g. 1234"
          placeholderTextColor="#8B93A7"
          value={confirmPin}
          onChangeText={setConfirmPin}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSavePin} disabled={savingPin}>
          <LinearGradient
            colors={['#FF9142', '#F1791F']}
            style={styles.saveBtnGradient}
          >
            {savingPin ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>Update PIN</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Biometrics Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="shield" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Security & Biometrics</Text>
        </View>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.toggleTitle}>Enable Biometric Login</Text>
            <Text style={styles.toggleDesc}>Use Touch ID / Face ID or fingerprint scan to unlock the app instantly on launch.</Text>
            {!biometricsAvailable && (
              <Text style={styles.warningText}>
                * Fingerprint hardware/enrollment not detected on this device.
              </Text>
            )}
          </View>
          <Switch
            value={biometricsEnabled}
            onValueChange={onToggleBiometrics}
            disabled={!biometricsAvailable}
            trackColor={{ false: '#D0D5DD', true: '#FFBE90' }}
            thumbColor={biometricsEnabled ? '#F1791F' : '#F4F5F7'}
          />
        </View>
      </View>

      {/* Reset Ledger Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="alert-triangle" size={16} color="#C0392B" />
          <Text style={[styles.cardTitle, { color: '#C0392B' }]}>System Reset</Text>
        </View>
        <Text style={styles.resetDesc}>
          Clearing the ledger will permanently delete all records, brand closing balances, and entry logs. This action cannot be undone.
        </Text>
        <TouchableOpacity style={styles.resetBtn} onPress={onResetLedger}>
          <Text style={styles.resetBtnText}>Reset Ledger Database</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Ionicons name="log-out-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  viewContainer: {
    flex: 1
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0b1b33',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 2
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  cardTitle: {
    fontFamily: 'Sora_700Bold',
    fontSize: 14.5,
    color: '#141B2D',
    marginLeft: 8
  },
  fieldLabel: {
    fontSize: 10.5,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#8B93A7',
    marginBottom: 5,
    marginTop: 8
  },
  input: {
    backgroundColor: '#F8F9FC',
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#141B2D',
    marginBottom: 4
  },
  monoText: {
    fontFamily: 'IBMPlexMono_600SemiBold',
    fontWeight: '600'
  },
  saveBtn: {
    borderRadius: 13,
    marginTop: 16,
    overflow: 'hidden',
    shadowColor: '#F1791F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 3
  },
  saveBtnGradient: {
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  saveBtnText: {
    color: '#fff',
    fontFamily: 'Sora_700Bold',
    fontSize: 14.5
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6
  },
  toggleTitle: {
    fontSize: 13.5,
    fontFamily: 'Inter_700Bold',
    color: '#141B2D'
  },
  toggleDesc: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    marginTop: 4,
    lineHeight: 15
  },
  warningText: {
    fontSize: 9.5,
    fontFamily: 'Inter_500Medium',
    color: '#C0392B',
    marginTop: 4
  },
  resetDesc: {
    fontSize: 11.5,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    lineHeight: 16,
    marginBottom: 14
  },
  resetBtn: {
    backgroundColor: 'rgba(192, 57, 43, 0.08)',
    borderColor: 'rgba(192, 57, 43, 0.25)',
    borderWidth: 1.5,
    borderRadius: 13,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  resetBtnText: {
    color: '#C0392B',
    fontFamily: 'Sora_700Bold',
    fontSize: 13.5
  },
  logoutBtn: {
    backgroundColor: '#C0392B',
    borderRadius: 13,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#C0392B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3
  },
  logoutBtnText: {
    color: '#fff',
    fontFamily: 'Sora_700Bold',
    fontSize: 14
  }
});
