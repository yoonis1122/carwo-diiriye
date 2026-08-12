import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useDashboardSummary } from '../api/hooks/useDashboard';
import { colors } from '../theme/colors';
import { ArrowUpRight, ArrowDownRight, Scale, Users, Truck } from 'lucide-react-native';

export default function FinanceScreen() {
  const { data, isLoading, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
      </View>
    );
  }

  const ar = Number(data?.accountsReceivable || 0);
  const ap = Number(data?.accountsPayable || 0);
  const net = ar - ap;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Finance & Debt Overview</Text>

      {/* KPI Cards */}
      <View style={styles.kpiCard}>
        <View style={styles.kpiRow}>
          <Text style={[styles.kpiTitle, { color: colors.success }]}>Accounts Receivable (AR)</Text>
          <ArrowUpRight size={20} color={colors.success} />
        </View>
        <Text style={[styles.kpiValue, { color: colors.success }]}>${ar.toFixed(2)}</Text>
        <Text style={styles.kpiSubtitle}>Deynta Shirkada dadku ku leeyihiin (Customer Debt)</Text>
      </View>

      <View style={styles.kpiCard}>
        <View style={styles.kpiRow}>
          <Text style={[styles.kpiTitle, { color: colors.danger }]}>Accounts Payable (AP)</Text>
          <ArrowDownRight size={20} color={colors.danger} />
        </View>
        <Text style={[styles.kpiValue, { color: colors.danger }]}>${ap.toFixed(2)}</Text>
        <Text style={styles.kpiSubtitle}>Deynta Shirkada lagu leeyahay (Supplier Debt)</Text>
      </View>

      <View style={[styles.kpiCard, { borderColor: net >= 0 ? colors.success : colors.danger }]}>
        <View style={styles.kpiRow}>
          <Text style={styles.kpiTitle}>Net Credit Position</Text>
          <Scale size={20} color={net >= 0 ? colors.success : colors.danger} />
        </View>
        <Text style={[styles.kpiValue, { color: net >= 0 ? colors.success : colors.danger }]}>
          ${net.toFixed(2)}
        </Text>
        <Text style={styles.kpiSubtitle}>Net Difference (AR - AP)</Text>
      </View>

      {/* Top Customer Debtors */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Users size={18} color={colors.primaryLight} />
          <Text style={styles.sectionTitle}>Top Customer Debtors (Macamiisha Ugu Deynta Badan)</Text>
        </View>
        {data?.topDebtorCustomers?.length === 0 ? (
          <Text style={styles.emptyText}>Dimna deyn ah lagu ma leeyahay macamiisha.</Text>
        ) : (
          data?.topDebtorCustomers?.map((c: any) => (
            <View key={c.id} style={styles.listRow}>
              <Text style={styles.listName}>{c.name}</Text>
              <Text style={styles.listAmount}>${Number(c.outstandingBalance).toFixed(2)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textWhite,
    marginBottom: 14,
  },
  kpiCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  kpiSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 16,
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  emptyText: {
    fontSize: 12,
    color: colors.textSubtle,
    fontStyle: 'italic',
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
  },
  listName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textWhite,
  },
  listAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.danger,
  },
});
