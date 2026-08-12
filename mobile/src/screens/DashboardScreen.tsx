import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useDashboardSummary } from '../api/hooks/useDashboard';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { Package, ShoppingCart, Users, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react-native';

export default function DashboardScreen() {
  const { user } = useAuthStore();
  const isCashier =
    (typeof user?.role === 'object' && user?.role?.name?.toLowerCase() === 'cashier') ||
    user?.role === 'Cashier';

  const { data, isLoading, isRefetching, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  const todayRevenue = `$${Number(data?.daily?.revenue || 0).toFixed(2)}`;

  const stats = [
    { title: 'Total Customers', value: `${data?.totalCustomers || 0}`, icon: Users, color: '#3b82f6' },
    { title: 'Active Inventory', value: `${data?.activeInventory || 0} Items`, icon: Package, color: '#6366f1' },
    { title: 'Low Stock Alerts', value: `${data?.lowStockItems?.length || 0}`, icon: AlertTriangle, color: '#f59e0b' },
    { title: 'Sales Today', value: todayRevenue, icon: ShoppingCart, color: '#10b981' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primaryLight} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Ku soo dhowaw Carwo Diiriye! 👋</Text>
        <Text style={styles.userName}>{user?.firstName} {user?.lastName} ({isCashier ? 'Cashier' : 'Admin'})</Text>
      </View>

      {/* Admin KPI Cards */}
      {!isCashier && (
        <View style={styles.statsGrid}>
          {stats.map((stat, i) => {
            const IconComponent = stat.icon;
            return (
              <View key={i} style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: stat.color + '20' }]}>
                  <IconComponent size={22} color={stat.color} />
                </View>
                <View style={styles.statInfo}>
                  <Text style={styles.statTitle}>{stat.title}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Accounts Receivable & Accounts Payable Banners (Admin Only) */}
      {!isCashier && (
        <View style={styles.debtBannerGrid}>
          <View style={[styles.debtCard, { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }]}>
            <View style={styles.debtRow}>
              <Text style={[styles.debtTitle, { color: colors.success }]}>Deynta Shirkadu leedahay (AR)</Text>
              <ArrowUpRight size={18} color={colors.success} />
            </View>
            <Text style={[styles.debtValue, { color: colors.success }]}>
              ${Number(data?.accountsReceivable || 0).toFixed(2)}
            </Text>
            <Text style={styles.debtSubtitle}>Accounts Receivable (Customer Debt)</Text>
          </View>

          <View style={[styles.debtCard, { backgroundColor: 'rgba(244, 63, 94, 0.1)', borderColor: 'rgba(244, 63, 94, 0.3)' }]}>
            <View style={styles.debtRow}>
              <Text style={[styles.debtTitle, { color: colors.danger }]}>Deynta Shirkada Lagu leeyahay (AP)</Text>
              <ArrowDownRight size={18} color={colors.danger} />
            </View>
            <Text style={[styles.debtValue, { color: colors.danger }]}>
              ${Number(data?.accountsPayable || 0).toFixed(2)}
            </Text>
            <Text style={styles.debtSubtitle}>Accounts Payable (Supplier Debt)</Text>
          </View>
        </View>
      )}

      {/* Low Stock Alerts Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <AlertTriangle size={18} color={colors.warning} />
          <Text style={styles.sectionTitle}>Low Stock Alerts</Text>
        </View>

        {data?.lowStockItems?.length === 0 ? (
          <Text style={styles.emptyText}>All products are sufficiently stocked.</Text>
        ) : (
          data?.lowStockItems?.map((item: any) => (
            <View key={item.id} style={styles.lowStockRow}>
              <View style={styles.lowStockIcon}>
                <Package size={18} color={colors.textMuted} />
              </View>
              <View style={styles.lowStockInfo}>
                <Text style={styles.lowStockName}>{item.name}</Text>
                <Text style={styles.lowStockStock}>Only {item.currentStock} left in stock</Text>
              </View>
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
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.textMuted,
    marginTop: 10,
    fontSize: 13,
  },
  header: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  userName: {
    fontSize: 13,
    color: colors.primaryLight,
    fontWeight: '600',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statTitle: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textWhite,
    marginTop: 2,
  },
  debtBannerGrid: {
    gap: 12,
    marginBottom: 16,
  },
  debtCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  debtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  debtTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  debtValue: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  debtSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  emptyText: {
    color: colors.textSubtle,
    fontSize: 12,
    fontStyle: 'italic',
  },
  lowStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
  },
  lowStockIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lowStockInfo: {
    flex: 1,
  },
  lowStockName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  lowStockStock: {
    fontSize: 11,
    color: colors.danger,
    fontWeight: '600',
    marginTop: 2,
  },
});
