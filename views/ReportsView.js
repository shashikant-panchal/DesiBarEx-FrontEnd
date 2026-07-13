import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ReportsView({
  reportPreset,
  applyReportPreset,
  repFrom,
  repTo,
  setShowRepFromPicker,
  setShowRepToPicker,
  reportCount,
  reportBrands,
  reportBottles,
  reportAmount,
  reportRows,
  downloadExcel,
  triggerAlert,
  formatDateISO,
  formatDateShort,
  inr
}) {
  const handleExport = () => {
    downloadExcel(reportRows, formatDateISO(repFrom), formatDateISO(repTo), triggerAlert);
  };

  return (
    <View style={styles.viewContainer}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="bar-chart-2" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Export report</Text>
        </View>

        {/* Preset chips */}
        <View style={styles.presetRow}>
          {[
            { id: '7', label: 'Last 7 days' },
            { id: '30', label: 'Last 30 days' },
            { id: 'month', label: 'This month' },
            { id: 'all', label: 'All time' }
          ].map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.presetChip, reportPreset === p.id && styles.presetChipActive]}
              onPress={() => applyReportPreset(p.id)}
            >
              <Text style={[styles.presetChipText, reportPreset === p.id && styles.presetChipTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* From / To Date inputs */}
        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>From Date</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowRepFromPicker(true)}
            >
              <Text style={styles.datePickerTriggerText}>
                {formatDateISO(repFrom)}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>To Date</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowRepToPicker(true)}
            >
              <Text style={styles.datePickerTriggerText}>
                {formatDateISO(repTo)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary Metrics */}
        <View style={styles.reportSummaryGrid}>
          <View style={styles.reportSummaryCard}>
            <Text style={styles.reportSummaryLabel}>Entries</Text>
            <Text style={styles.reportSummaryVal}>{reportCount}</Text>
          </View>
          <View style={styles.reportSummaryCard}>
            <Text style={styles.reportSummaryLabel}>Brands</Text>
            <Text style={styles.reportSummaryVal}>{reportBrands}</Text>
          </View>
          <View style={styles.reportSummaryCard}>
            <Text style={styles.reportSummaryLabel}>Bottles Sold</Text>
            <Text style={styles.reportSummaryVal}>{reportBottles}</Text>
          </View>
          <View style={styles.reportSummaryCard}>
            <Text style={styles.reportSummaryLabel}>Sale Value</Text>
            <Text style={[styles.reportSummaryVal, { fontSize: 12.5 }]}>{inr(reportAmount)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={handleExport}
        >
          <LinearGradient
            colors={['#2FAE64', '#1E8A4C']}
            style={styles.downloadBtnGradient}
          >
            <Feather name="download" size={16} color="#fff" />
            <Text style={styles.downloadBtnText}>Export Excel report</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.hintText}>
          Generates an .xlsx with a full entry log and a brand-wise summary for the selected range.
        </Text>
      </View>

      {/* Range Preview Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="file-text" size={16} color="#F1791F" />
          <Text style={styles.cardTitle}>Preview</Text>
        </View>
        {reportRows.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No entries in this range.</Text>
          </View>
        ) : (
          <View>
            {reportRows.slice(0, 5).map((row) => (
              <View key={row._id} style={styles.trow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tname}>
                    {row.brand} <Text style={{ color: '#8B93A7', fontFamily: 'Inter_500Medium', fontWeight: 'normal' }}>{row.size}ml</Text>
                  </Text>
                  <Text style={styles.tsize}>
                    {formatDateShort(row.date)} · Sale {row.sale}
                  </Text>
                </View>
                <Text style={styles.tamt}>{inr(row.amount)}</Text>
              </View>
            ))}
            {reportRows.length > 5 && (
              <Text style={[styles.hintText, { textAlign: 'center', marginTop: 10 }]}>
                + {reportRows.length - 5} more rows in the exported file
              </Text>
            )}
          </View>
        )}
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
    color: '#141B2D'
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10
  },
  datePickerTriggerText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#141B2D'
  },
  hintText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    marginTop: 10,
    lineHeight: 15
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 14
  },
  presetChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    backgroundColor: '#fff'
  },
  presetChipActive: {
    backgroundColor: '#1E8A4C',
    borderColor: '#1E8A4C'
  },
  presetChipText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: '#1E8A4C'
  },
  presetChipTextActive: {
    color: '#fff'
  },
  reportSummaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 14,
    marginTop: 8
  },
  reportSummaryCard: {
    width: '48%',
    backgroundColor: '#F8F9FC',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12
  },
  reportSummaryLabel: {
    fontSize: 9,
    color: '#8B93A7',
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.6
  },
  reportSummaryVal: {
    fontSize: 15,
    fontFamily: 'IBMPlexMono_600SemiBold',
    color: '#122A4E',
    marginTop: 2
  },
  downloadBtn: {
    borderRadius: 13,
    marginTop: 10,
    overflow: 'hidden',
    shadowColor: '#1E8A4C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 3
  },
  downloadBtnGradient: {
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  downloadBtnText: {
    color: '#fff',
    fontFamily: 'Sora_700Bold',
    fontSize: 14.5
  },
  trow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(20,27,45,0.08)',
    borderStyle: 'dashed'
  },
  tname: {
    fontFamily: 'Sora_700Bold',
    fontSize: 13,
    color: '#141B2D'
  },
  tsize: {
    fontSize: 11,
    fontFamily: 'IBMPlexMono_500Medium',
    color: '#8B93A7',
    marginTop: 2
  },
  tamt: {
    color: '#1E8A4C',
    fontSize: 12.5,
    fontFamily: 'IBMPlexMono_600SemiBold'
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.08)'
  },
  emptyText: {
    color: '#8B93A7',
    fontSize: 13,
    fontFamily: 'Inter_500Medium'
  }
});
