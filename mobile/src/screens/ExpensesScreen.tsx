import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useExpenses } from '../api/hooks/useExpenses';
import { colors } from '../theme/colors';
import { Wallet } from 'lucide-react-native';

export default function ExpensesScreen() {
  const { data: expenses = [], isLoading, refetch } = useExpenses();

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
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconCircle}>
                <Wallet size={18} color={colors.danger} />
              </View>
              <View style={styles.info}>
                <Text style={styles.ref}>{item.referenceNo}</Text>
                <Text style={styles.category}>{item.category?.name || 'General Expense'}</Text>
                {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
              </View>
              <Text style={styles.amount}>-${Number(item.amount).toFixed(2)}</Text>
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
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  ref: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  category: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  note: {
    fontSize: 10,
    color: colors.textSubtle,
    marginTop: 2,
  },
  amount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.danger,
  },
});
