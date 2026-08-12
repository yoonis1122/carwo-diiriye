import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { useCustomers } from '../api/hooks/useCustomers';
import { colors } from '../theme/colors';
import { Users, Eye, Phone, Mail, MapPin, Receipt, X } from 'lucide-react-native';

export default function CustomersScreen() {
  const { data: customers = [], isLoading, refetch } = useCustomers();
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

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
        data={customers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPadding}
        onRefresh={refetch}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <View style={styles.userRow}>
                <View style={styles.avatarCircle}>
                  <Users size={18} color={colors.primaryLight} />
                </View>
                <View>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.phone}>{item.phone || 'No phone'}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.eyeBtn} onPress={() => setSelectedCustomer(item)}>
                <Eye size={16} color={colors.primaryLight} />
                <Text style={styles.eyeBtnText}>Taariikhda</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.debtBox}>
              <Text style={styles.debtLabel}>Deynta Lagu leeyahay (Outstanding Debt):</Text>
              <Text style={styles.debtVal}>${Number(item.outstandingBalance || 0).toFixed(2)}</Text>
            </View>
          </View>
        )}
      />

      {/* Customer History & Taken Products Modal */}
      <Modal visible={!!selectedCustomer} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>👤 Taariikhda Macmiilka ({selectedCustomer?.name})</Text>
              <TouchableOpacity onPress={() => setSelectedCustomer(null)}>
                <X size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.custDebtBanner}>
                <Text style={styles.custDebtTitle}>Total Outstanding Debt:</Text>
                <Text style={styles.custDebtAmount}>${Number(selectedCustomer?.outstandingBalance || 0).toFixed(2)}</Text>
              </View>

              <Text style={styles.historyTitle}>📦 Alaabta la Deemay & Iibyadii Hore:</Text>

              {selectedCustomer?.sales?.length === 0 ? (
                <Text style={styles.emptyText}>Dimna iibi ah laguma samayn macmiilkan.</Text>
              ) : (
                selectedCustomer?.sales?.map((sale: any) => (
                  <View key={sale.id} style={styles.saleHistoryCard}>
                    <View style={styles.saleRefRow}>
                      <Text style={styles.saleRef}>Ref: {sale.referenceNo}</Text>
                      <Text style={styles.saleDate}>{new Date(sale.date).toLocaleDateString()}</Text>
                    </View>

                    {/* Products list */}
                    <View style={styles.itemsList}>
                      {sale.items?.map((item: any) => (
                        <Text key={item.id} style={styles.itemTag}>
                          • {item.product?.name} ({item.quantity} x ${Number(item.unitPrice).toFixed(2)})
                        </Text>
                      ))}
                    </View>

                    <View style={styles.saleFooter}>
                      <Text style={styles.saleGrand}>Total: ${Number(sale.grandTotal).toFixed(2)}</Text>
                      <Text style={styles.saleDue}>Due: ${Number(sale.dueAmount).toFixed(2)}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  phone: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  eyeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.bgDark,
  },
  eyeBtnText: {
    fontSize: 11,
    color: colors.primaryLight,
    fontWeight: 'bold',
  },
  debtBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorderDark,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  debtLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  debtVal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.bgCardDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  modalBody: {
    marginVertical: 12,
  },
  custDebtBanner: {
    backgroundColor: colors.dangerBg,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  custDebtTitle: {
    fontSize: 12,
    color: colors.danger,
    fontWeight: 'bold',
  },
  custDebtAmount: {
    fontSize: 16,
    color: colors.danger,
    fontWeight: 'bold',
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
    marginBottom: 10,
  },
  emptyText: {
    color: colors.textSubtle,
    fontSize: 12,
    fontStyle: 'italic',
  },
  saleHistoryCard: {
    backgroundColor: colors.bgDark,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  saleRefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  saleRef: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primaryLight,
  },
  saleDate: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  itemsList: {
    marginVertical: 6,
  },
  itemTag: {
    fontSize: 11,
    color: colors.textMuted,
  },
  saleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorderDark,
  },
  saleGrand: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.success,
  },
  saleDue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.danger,
  },
});
