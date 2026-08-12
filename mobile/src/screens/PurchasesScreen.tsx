import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { usePurchases } from '../api/hooks/usePurchases';
import { colors } from '../theme/colors';
import { Truck } from 'lucide-react-native';

export default function PurchasesScreen() {
  const { data: purchases = [], isLoading, refetch } = usePurchases();

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={purchases}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.refRow}>
                <Truck size={16} color={colors.primaryLight} />
                <Text style={styles.refNo}>{item.referenceNo}</Text>
              </View>
              <Text style={styles.total}>${Number(item.grandTotal).toFixed(2)}</Text>
            </View>

            <Text style={styles.supplierText}>Supplier: {item.supplier?.name || 'N/A'}</Text>

            <View style={styles.footer}>
              <Text style={styles.statusTag}>{item.paymentStatus || 'UNPAID'}</Text>
              <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
          </View>
        )}
      />
    </View>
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
  listPadding: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  refNo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  total: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.success,
  },
  supplierText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorderDark,
  },
  statusTag: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.primaryLight,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  date: {
    fontSize: 11,
    color: colors.textSubtle,
  },
});
