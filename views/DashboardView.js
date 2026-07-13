import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function DashboardView({
  entries,
  filteredDates,
  dashFilter,
  setDashFilter,
  dashBrandCount,
  dashTotalAmt,
  dashTotalBottles,
  toggleDateExpanded,
  expandedDates,
  handleEditEntry,
  handleDeleteEntry,
  formatDateLong,
  inr
}) {
  return (
    <View style={styles.viewContainer}>
      {/* Dashboard Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChipsRow}>
        {['all', 'today', '7d', '30d'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, dashFilter === f && styles.filterChipActive]}
            onPress={() => setDashFilter(f)}
          >
            <Text style={[styles.filterChipText, dashFilter === f && styles.filterChipTextActive]}>
              {f === 'all' ? 'All time' : f === 'today' ? 'Today' : f === '7d' ? 'Last 7 days' : 'Last 30 days'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Brands</Text>
          <Text style={styles.summaryVal}>{dashBrandCount}</Text>
        </View>
        
        <LinearGradient colors={['#FF9142', '#F1791F']} style={styles.summaryCardGradient}>
          <Text style={[styles.summaryLabel, { color: 'rgba(255,255,255,0.75)' }]}>Sale Value</Text>
          <Text style={[styles.summaryVal, { color: '#fff', fontSize: 13.5 }]}>{inr(dashTotalAmt)}</Text>
        </LinearGradient>

        <LinearGradient colors={['#2FAE64', '#1E8A4C']} style={styles.summaryCardGradient}>
          <Text style={[styles.summaryLabel, { color: 'rgba(255,255,255,0.75)' }]}>Bottles Sold</Text>
          <Text style={[styles.summaryVal, { color: '#fff' }]}>{dashTotalBottles}</Text>
        </LinearGradient>
      </View>

      {/* List of dates */}
      {filteredDates.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No entries recorded in this range.</Text>
        </View>
      ) : (
        filteredDates.map((dateStr) => {
          const dayEntries = entries.filter(e => e.date === dateStr);
          const isExpanded = !!expandedDates[dateStr];
          const daySalesAmt = dayEntries.reduce((s, r) => s + r.amount, 0);
          const daySalesBottles = dayEntries.reduce((s, r) => s + r.sale, 0);

          return (
            <View key={dateStr} style={styles.dateGroup}>
              <TouchableOpacity
                style={styles.dateGroupHeader}
                onPress={() => toggleDateExpanded(dateStr)}
                activeOpacity={0.8}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.dateGroupDate}>{formatDateLong(dateStr)}</Text>
                  <Text style={styles.dateGroupSubtitle}>
                    {dayEntries.length} entries · {daySalesBottles} bottles sold
                  </Text>
                </View>
                <View style={styles.dateGroupHeaderRight}>
                  <Text style={styles.dateGroupAmount}>{inr(daySalesAmt)}</Text>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#8B93A7"
                  />
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.dateGroupBody}>
                  {/* Table Headers */}
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableCol, { flex: 2 }]}>Brand</Text>
                    <Text style={[styles.tableCol, { textAlign: 'center' }]}>Size</Text>
                    <Text style={[styles.tableCol, { textAlign: 'center' }]}>Total</Text>
                    <Text style={[styles.tableCol, { textAlign: 'center' }]}>Sale</Text>
                    <Text style={[styles.tableCol, { textAlign: 'center' }]}>C.B</Text>
                    <Text style={[styles.tableCol, { textAlign: 'right', flex: 1.5 }]}>Amount</Text>
                    <Text style={[styles.tableCol, { width: 50 }]}></Text>
                  </View>
                  {/* Table Rows */}
                  {dayEntries.map((row) => (
                    <View key={row._id} style={styles.tableRow}>
                      <View style={{ flex: 2 }}>
                        <Text style={styles.rowBrandText}>{row.brand}</Text>
                        <Text style={styles.rowRateText}>Rate ₹{row.rate}</Text>
                      </View>
                      <Text style={[styles.rowNumText, { textAlign: 'center' }]}>{row.size}ml</Text>
                      <Text style={[styles.rowNumText, { textAlign: 'center' }]}>{row.total}</Text>
                      <Text style={[styles.rowNumText, { textAlign: 'center' }]}>{row.sale}</Text>
                      <Text style={[styles.rowNumText, { textAlign: 'center' }]}>{row.cb}</Text>
                      <Text style={[styles.rowAmtText, { textAlign: 'right', flex: 1.5 }]}>
                        {inr(row.amount)}
                      </Text>
                      <View style={styles.rowActionBtns}>
                        <TouchableOpacity onPress={() => handleEditEntry(row)} style={styles.rowActionBtn}>
                          <Feather name="edit-2" size={13} color="#122A4E" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDeleteEntry(row._id)} style={styles.rowActionBtn}>
                          <Feather name="trash-2" size={13} color="#C0392B" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  viewContainer: {
    flex: 1
  },
  filterChipsRow: {
    flexDirection: 'row',
    marginBottom: 14
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(20,27,45,0.08)',
    backgroundColor: '#fff',
    marginRight: 7
  },
  filterChipActive: {
    backgroundColor: '#122A4E',
    borderColor: '#122A4E'
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: '#122A4E'
  },
  filterChipTextActive: {
    color: '#fff'
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 16
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1B3A63',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  summaryCardGradient: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  summaryLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  summaryVal: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'IBMPlexMono_600SemiBold',
    marginTop: 3
  },
  dateGroup: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(20,27,45,0.08)',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 1
  },
  dateGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16
  },
  dateGroupDate: {
    fontFamily: 'Sora_700Bold',
    fontSize: 14,
    color: '#141B2D'
  },
  dateGroupSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#8B93A7',
    marginTop: 2
  },
  dateGroupHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  dateGroupAmount: {
    color: '#1E8A4C',
    backgroundColor: 'rgba(30,138,76,0.08)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    fontSize: 12.5,
    fontFamily: 'IBMPlexMono_600SemiBold'
  },
  dateGroupBody: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(20,27,45,0.08)',
    backgroundColor: '#FAFBFC'
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: '#F8F9FC'
  },
  tableCol: {
    fontSize: 8.5,
    fontFamily: 'Inter_700Bold',
    color: '#8B93A7',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    flex: 1
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(20,27,45,0.08)'
  },
  rowBrandText: {
    fontFamily: 'Sora_700Bold',
    color: '#141B2D',
    fontSize: 11.5
  },
  rowRateText: {
    color: '#8B93A7',
    fontSize: 9.5,
    fontFamily: 'Inter_500Medium',
    marginTop: 1
  },
  rowNumText: {
    fontSize: 10,
    color: '#141B2D',
    flex: 1,
    fontFamily: 'IBMPlexMono_500Medium'
  },
  rowAmtText: {
    fontSize: 11,
    color: '#1E8A4C',
    flex: 1.5,
    fontFamily: 'IBMPlexMono_600SemiBold'
  },
  rowActionBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: 50,
    gap: 10
  },
  rowActionBtn: {
    padding: 2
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
