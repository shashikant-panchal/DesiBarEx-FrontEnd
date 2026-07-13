import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, Animated } from 'react-native';

export default function CustomAlert({ visible, title, message, buttons = [], onClose }) {
  const alertScale = useRef(new Animated.Value(0.85)).current;
  const alertOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(alertScale, {
          toValue: 1,
          tension: 90,
          friction: 10,
          useNativeDriver: true
        }),
        Animated.timing(alertOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true
        })
      ]).start();
    } else {
      alertScale.setValue(0.85);
      alertOpacity.setValue(0);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.modalOverlay, { opacity: alertOpacity }]}>
        <Animated.View style={[styles.alertModalContainer, { transform: [{ scale: alertScale }] }]}>
          <Text style={styles.alertTitle}>{title}</Text>
          <Text style={styles.alertMessage}>{message}</Text>
          
          <View style={styles.alertButtonRow}>
            {buttons.length > 0 ? (
              buttons.map((btn, index) => {
                const isCancel = btn.style === 'cancel';
                const isDestructive = btn.style === 'destructive';
                
                let btnBg = '#1B3A63';
                let btnText = '#fff';
                let btnBorder = 'transparent';
                
                if (isCancel) {
                  btnBg = '#fff';
                  btnText = '#8B93A7';
                  btnBorder = 'rgba(20,27,45,0.12)';
                } else if (isDestructive) {
                  btnBg = '#C0392B';
                } else if (index === buttons.length - 1 && !isCancel) {
                  btnBg = '#F1791F';
                }

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.alertBtn,
                      {
                        backgroundColor: btnBg,
                        borderColor: btnBorder,
                        borderWidth: isCancel ? 1.5 : 0,
                        flex: buttons.length > 1 ? 1 : undefined
                      }
                    ]}
                    onPress={btn.onPress}
                  >
                    <Text style={[styles.alertBtnText, { color: btnText }]}>
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <TouchableOpacity
                style={[styles.alertBtn, { backgroundColor: '#F1791F' }]}
                onPress={onClose}
              >
                <Text style={styles.alertBtnText}>Okay</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11,27,51,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  alertModalContainer: {
    backgroundColor: '#fff',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(241,121,31,0.18)',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
    width: '85%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#0b1b33',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8
  },
  alertTitle: {
    fontSize: 17,
    fontFamily: 'Sora_700Bold',
    color: '#141B2D',
    marginBottom: 10,
    textAlign: 'center'
  },
  alertMessage: {
    fontSize: 13.5,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20
  },
  alertButtonRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'center'
  },
  alertBtn: {
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 90
  },
  alertBtnText: {
    fontSize: 13,
    fontFamily: 'Sora_700Bold',
    letterSpacing: 0.1
  }
});
