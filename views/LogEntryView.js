import React from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Platform } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function LogEntryView({
  editingId,
  brand,
  setBrand,
  size,
  customSize,
  setCustomSize,
  date,
  ob,
  setOb,
  recp,
  setRecp,
  sale,
  setSale,
  rate,
  setRate,
  setShowSizeDropdown,
  setShowDatePicker,
  setShowCatalogModal,
  handleSaveEntry,
  handleCancelEdit,
  formatDateISO,
  getActiveSize,
  inr
}) {
  const valOb = parseFloat(ob) || 0;
  const valRecp = parseFloat(recp) || 0;
  const valSale = parseFloat(sale) || 0;
  const valRate = parseFloat(rate) || 0;

  return (
    <View style={styles.viewContainer}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="edit-3" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Log an entry</Text>
        </View>

        {editingId && (
          <View style={styles.editingBanner}>
            <Text style={styles.editingBannerText}>
              Editing: {brand} · {getActiveSize()}ml
            </Text>
            <TouchableOpacity onPress={handleCancelEdit}>
              <Text style={styles.cancelEditText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Brand Selection Row */}
        <Text style={styles.fieldLabel}>Name of brand</Text>
        <View style={styles.brandFieldRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="e.g. Bag Piper"
            placeholderTextColor="#8B93A7"
            value={brand}
            onChangeText={setBrand}
          />
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => setShowCatalogModal(true)}
          >
            <Ionicons name="list" size={20} color="#122A4E" />
          </TouchableOpacity>
        </View>

        {/* Size and Date Row */}
        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Size (ml)</Text>
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => setShowSizeDropdown(true)}
            >
              <Text style={styles.dropdownText}>
                {size === '__other' ? `Other (${customSize}ml)` : `${size} ml`}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#8B93A7" />
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Date</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.datePickerTriggerText}>
                {formatDateISO(date)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Custom Size field if other size selected */}
        {size === '__other' && (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Custom size (ml)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="e.g. 275"
              placeholderTextColor="#8B93A7"
              value={customSize}
              onChangeText={setCustomSize}
            />
          </View>
        )}

        {/* Math values inputs (OB, Recp, Sale) */}
        <View style={styles.row3}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>O.B (opening)</Text>
            <TextInput
              style={[styles.input, styles.monoText]}
              keyboardType="numeric"
              value={ob}
              onChangeText={setOb}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Recp. (rcvd)</Text>
            <TextInput
              style={[styles.input, styles.monoText]}
              keyboardType="numeric"
              value={recp}
              onChangeText={setRecp}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>Sale (sold)</Text>
            <TextInput
              style={[styles.input, styles.monoText]}
              keyboardType="numeric"
              value={sale}
              onChangeText={setSale}
            />
          </View>
        </View>

        {/* Rate per bottle */}
        <Text style={styles.fieldLabel}>Rate (₹ per bottle)</Text>
        <TextInput
          style={[styles.input, styles.monoText]}
          keyboardType="numeric"
          value={rate}
          onChangeText={setRate}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEntry}>
          <LinearGradient
            colors={['#FF9142', '#F1791F']}
            style={styles.saveBtnGradient}
          >
            <Text style={styles.saveBtnText}>Save entry</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.hintText}>
          O.B auto-fills from the last saved closing balance for this brand & size.
        </Text>
      </View>

      {/* Real-time Math Preview Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="eye" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Preview Calculations</Text>
        </View>
        <View style={styles.previewGrid}>
          <View style={styles.previewCell}>
            <Text style={styles.previewLabel}>Total Bottles</Text>
            <Text style={styles.previewVal}>{valOb + valRecp}</Text>
          </View>
          <View style={[styles.previewCell, { backgroundColor: '#EBF7EE' }]}>
            <Text style={[styles.previewLabel, { color: '#1E8A4C' }]}>Closing Stock</Text>
            <Text style={[styles.previewVal, { color: '#1E8A4C' }]}>
              {(valOb + valRecp) - valSale}
            </Text>
          </View>
          <View style={[styles.previewCell, { backgroundColor: '#FFF2E8' }]}>
            <Text style={[styles.previewLabel, { color: '#F1791F' }]}>Total Amount</Text>
            <Text style={[styles.previewVal, { color: '#F1791F' }]}>
              {inr(valSale * valRate)}
            </Text>
          </View>
        </View>
      </View>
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
  field: {
    marginBottom: 12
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
  brandFieldRow: {
    flexDirection: 'row',
    alignItems: 'center'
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
    color: '#141B2D'
  },
  monoText: {
    fontFamily: 'IBMPlexMono_600SemiBold',
    fontWeight: '600'
  },
  browseBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    backgroundColor: '#F8F9FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10
  },
  row3: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10
  },
  dropdownTrigger: {
    backgroundColor: '#F8F9FC',
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dropdownText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#141B2D'
  },
  datePickerTriggerText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#141B2D'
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
  hintText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    marginTop: 10,
    lineHeight: 15
  },
  editingBanner: {
    backgroundColor: '#FFF1E2',
    borderColor: '#F1791F',
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  editingBannerText: {
    color: '#1B3A63',
    fontSize: 12,
    fontFamily: 'Inter_700Bold'
  },
  cancelEditText: {
    color: '#C0392B',
    fontFamily: 'Inter_700Bold',
    fontSize: 12
  },
  previewGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2
  },
  previewCell: {
    flex: 1,
    backgroundColor: '#F8F9FC',
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center'
  },
  previewLabel: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: '#8B93A7',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  previewVal: {
    fontSize: 13.5,
    fontFamily: 'IBMPlexMono_600SemiBold',
    color: '#141B2D',
    marginTop: 3
  }
});
