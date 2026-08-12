import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useSales, useDeleteSale } from '../api/hooks/useSales';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { Receipt, Edit, Trash2, Lock } from 'lucide-react-native';

export default function SalesScreen() {
  const { user } = useAuthStore();
  const isCashier =
    (typeof user?.role === 'object' && user?.role?.name?.toLowerCase() === 'cashier') ||
    user?.role === 'Cashier';

  const { data: sales = [], isLoading, refetch } = useSales();
  const deleteMutation = useDeleteSale();

  const handleDelete = (sale: any) => {
    if (isCashier) {
      Alert.alert('Restricted', 'Cashiers cannot delete sales records.');
      return;
    }
    Alert.alert(
      'Tir Iibka (Delete Sale)',
      `Ma ziada rabtaa inaad tirto sale-kan ${sale.referenceNo}? Stock-ga waa lagu soo celin doonaa.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Delete',
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(sale.id, {
              onSuccess: () => Alert.alert('Deleted', 'Sale transaction deleted successfully.'),
            });
          },
        },
      ]
    );
  };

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
        data={sales}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.saleCard}>
            <View style={styles.saleHeader}>
              <View style={styles.refRow}>
                <Receipt size={16} color={colors.primaryLight} />
                <Text style={styles.refNo}>{item.referenceNo}</Text>
              </View>
              <Text style={styles.grandTotal}>${Number(item.grandTotal).toFixed(2)}</Text>
            </View>

            <Text style={styles.productsText} numberOfLines={1}>
              {item.items?.map((i: any) => i.product?.name).join(', ') || 'N/A'}
            </Text>

            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.statusTag,
                  {
                    backgroundColor:
                      item.paymentStatus === 'PAID'
                        ? colors.successBg
                        : item.paymentStatus === 'PARTIAL'
                        ? colors.blueBg
                        : colors.dangerBg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        item.paymentStatus === 'PAID'
                          ? colors.success
                          : item.paymentStatus === 'PARTIAL'
                          ? colors.blue
                          : colors.danger,
                    },
                  ]}
                >
                  {item.paymentStatus}
                </Text>
              </View>

              <Text style={styles.methodTag}>{item.paymentMethod || 'CASH'}</Text>
            </View>

            {/* Actions Row */}
            <View style={styles.actionRow}>
              <Text style={styles.dateText}>
                {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>

              {isCashier ? (
                <View style={styles.restrictedBadge}>
                  <Lock size={12} color={colors.textSubtle} />
                  <Text style={styles.restrictedText}>Restricted</Text>
                </View>
              ) : (
                <View style={styles.actionBtns}>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => handleDelete(item)}>
                    <Trash2 size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              )}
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
  saleCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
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
  grandTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.success,
  },
  productsText: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  methodTag: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.textSubtle,
    backgroundColor: colors.bgDark,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorderDark,
    paddingTop: 8,
  },
  dateText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  restrictedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  restrictedText: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  actionBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: colors.bgDark,
  },
});
