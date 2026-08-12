import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useProducts } from '../api/hooks/useProducts';
import { colors } from '../theme/colors';
import { Package } from 'lucide-react-native';

export default function InventoryScreen() {
  const { data: products = [], isLoading, refetch } = useProducts();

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
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Package size={20} color={colors.primaryLight} />
            </View>

            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.sku}>SKU: {item.sku}</Text>
              <Text style={styles.category}>{item.category?.name || 'General'}</Text>
            </View>

            <View style={styles.rightInfo}>
              <Text style={styles.price}>${Number(item.sellingPrice).toFixed(2)}</Text>
              <Text
                style={[
                  styles.stock,
                  { color: item.currentStock <= item.minimumStock ? colors.danger : colors.success },
                ]}
              >
                Stock: {item.currentStock}
              </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  iconCircle: {
    width: 42,
    height: 42,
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
  sku: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 2,
  },
  category: {
    fontSize: 10,
    color: colors.primaryLight,
    marginTop: 2,
  },
  rightInfo: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.success,
  },
  stock: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
  },
});
