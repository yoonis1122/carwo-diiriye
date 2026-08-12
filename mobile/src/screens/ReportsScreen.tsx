import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { BarChart3, FileSpreadsheet, Lock } from 'lucide-react-native';

export default function ReportsScreen() {
  const { user } = useAuthStore();
  const isCashier =
    (typeof user?.role === 'object' && user?.role?.name?.toLowerCase() === 'cashier') ||
    user?.role === 'Cashier';

  if (isCashier) {
    return (
      <View style={styles.restrictedContainer}>
        <Lock size={48} color={colors.danger} />
        <Text style={styles.restrictedTitle}>Access Restricted</Text>
        <Text style={styles.restrictedSubtitle}>
          Cashiers are not authorized to view company financial reports.
        </Text>
      </View>
    );
  }

  const reports = [
    { title: 'Sales Analytics Report', desc: 'Summary of daily, weekly, and monthly sales' },
    { title: 'Inventory Valuation Report', desc: 'Stock levels and product asset valuations' },
    { title: 'Accounts Receivable & Payable Report', desc: 'Detailed breakdown of customer & supplier debts' },
    { title: 'Expense Category Summary', desc: 'Detailed tracking of operational expenses' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.headerTitle}>System Reports & Analytics</Text>

      {reports.map((report, i) => (
        <View key={i} style={styles.reportCard}>
          <View style={styles.iconCircle}>
            <BarChart3 size={20} color={colors.primaryLight} />
          </View>
          <View style={styles.info}>
            <Text style={styles.title}>{report.title}</Text>
            <Text style={styles.desc}>{report.desc}</Text>
          </View>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={() => Alert.alert('Report Export', `Exporting ${report.title} to PDF/Excel...`)}
          >
            <FileSpreadsheet size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  scrollContent: {
    padding: 16,
  },
  restrictedContainer: {
    flex: 1,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  restrictedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textWhite,
    marginTop: 12,
  },
  restrictedSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textWhite,
    marginBottom: 16,
  },
  reportCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  desc: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  exportBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
});
