import React from 'react';
import { StyleSheet, Text, View, Modal, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';

export default function CatalogModal({ visible, catalog, searchQuery, setSearchQuery, onSelectBrand, onClose }) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.bottomSheetContainer}>
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather name="book-open" size={18} color="#122A4E" />
              <Text style={styles.bottomSheetTitle}>Brand catalog</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.bottomSheetCloseBtn}
            >
              <Ionicons name="close" size={20} color="#141B2D" />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSheetSearchRow}>
            <TextInput
              style={styles.bottomSheetSearchInput}
              placeholder="Search brand..."
              placeholderTextColor="#8B93A7"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Beer section */}
            {Array.isArray(catalog.beer_sale) && (
              <View>
                <Text style={styles.bottomSheetSectionTitle}>Beer Sale</Text>
                {catalog.beer_sale
                  .filter(b => typeof b === 'string' && b.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(b => (
                    <TouchableOpacity
                      key={b}
                      style={styles.bottomSheetItem}
                      onPress={() => onSelectBrand(b)}
                    >
                      <Text style={styles.bottomSheetItemText}>{b}</Text>
                      <Ionicons name="chevron-forward" size={16} color="#8B93A7" />
                    </TouchableOpacity>
                  ))}
              </View>
            )}

            {/* Liquor section */}
            {Array.isArray(catalog.liquor_sale) && (
              <View style={{ marginTop: 15 }}>
                <Text style={styles.bottomSheetSectionTitle}>Liquor Sale</Text>
                {catalog.liquor_sale
                  .filter(b => typeof b === 'string' && b.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(b => (
                    <TouchableOpacity
                      key={b}
                      style={styles.bottomSheetItem}
                      onPress={() => onSelectBrand(b)}
                    >
                      <Text style={styles.bottomSheetItemText}>{b}</Text>
                      <Ionicons name="chevron-forward" size={16} color="#8B93A7" />
                    </TouchableOpacity>
                  ))}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bottomSheetContainer: {
    flex: 1,
    backgroundColor: 'rgba(11,27,51,0.55)',
    justifyContent: 'flex-end'
  },
  bottomSheet: {
    backgroundColor: '#F3F5FA',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '80%',
    paddingHorizontal: 16,
    paddingTop: 16
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  bottomSheetTitle: {
    fontSize: 15,
    fontFamily: 'Sora_700Bold',
    color: '#141B2D',
    marginLeft: 8
  },
  bottomSheetCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F8F9FC',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.08)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bottomSheetSearchRow: {
    marginBottom: 10
  },
  bottomSheetSearchInput: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    fontFamily: 'Inter_500Medium',
    color: '#141B2D'
  },
  bottomSheetSectionTitle: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: '#8B93A7',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingVertical: 8,
    paddingLeft: 4
  },
  bottomSheetItem: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  bottomSheetItemText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: '#141B2D'
  }
});
