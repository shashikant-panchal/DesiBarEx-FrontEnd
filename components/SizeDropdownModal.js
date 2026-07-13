import React from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity } from 'react-native';

export default function SizeDropdownModal({ visible, setSize, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.dropdownModal}>
          <Text style={styles.dropdownHeader}>Select Size (ml)</Text>
          {['750', '375', '180', '90', '60', '__other'].map((opt) => (
            <TouchableOpacity
              key={opt}
              style={styles.dropdownOption}
              onPress={() => {
                setSize(opt);
                onClose();
              }}
            >
              <Text style={styles.dropdownOptionText}>
                {opt === '__other' ? 'Other…' : `${opt} ml`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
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
  dropdownModal: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    width: '80%',
    maxWidth: 300,
    elevation: 5
  },
  dropdownHeader: {
    fontSize: 14.5,
    fontFamily: 'Sora_700Bold',
    color: '#141B2D',
    marginBottom: 12,
    textAlign: 'center'
  },
  dropdownOption: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(20,27,45,0.08)',
    alignItems: 'center'
  },
  dropdownOptionText: {
    fontSize: 14,
    color: '#122A4E',
    fontFamily: 'Inter_700Bold'
  }
});
