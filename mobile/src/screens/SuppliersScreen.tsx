import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useSuppliers } from '../api/hooks/usePurchases';
import { colors } from '../theme/colors';
import { Truck } from 'lucide-react-native';

export default function SuppliersScreen() {
  const { data: suppliers = [], isLoading, refetch } = useSuppliers();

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
        data={suppliers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.avatarCircle}>
                <Truck size={18} color={colors.primaryLight} />
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.company}>{item.companyName || 'Supplier'}</Text>
                <Text style={styles.phone}>{item.phone || 'No phone'}</Text>
              </View>
            </View>

            <View style={styles.debtRow}>
              <Text style={styles.debtLabel}>Deynta Lagu leeyahay (AP):</Text>
              <Text style={styles.debtVal}>${Number(item.outstandingBalance || 0).toFixed(2)}</Text>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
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
  name: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  company: {
    fontSize: 11,
    color: colors.primaryLight,
  },
  phone: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  debtRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorderDark,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  debtLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  debtVal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.danger,
  },
});
