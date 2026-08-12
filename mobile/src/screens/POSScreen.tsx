import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useProducts, useCategories } from '../api/hooks/useProducts';
import { useCustomers, useCreateCustomer } from '../api/hooks/useCustomers';
import { useCreateSale } from '../api/hooks/useSales';
import { colors } from '../theme/colors';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  X,
  CreditCard,
  Receipt,
} from 'lucide-react-native';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  currentStock: number;
}

export default function POSScreen() {
  const { data: products = [], isLoading: isLoadingProducts } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: customers = [] } = useCustomers();

  const createSaleMutation = useCreateSale();
  const createCustomerMutation = useCreateCustomer();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartVisible, setIsCartVisible] = useState(false);

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOBILE_MONEY' | 'CREDIT'>('CASH');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [paidNowAmount, setPaidNowAmount] = useState<string>('');
  const [discount, setDiscount] = useState<string>('0');
  const [tax, setTax] = useState<string>('0');

  // Customer Mode Toggle
  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('existing');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');

  // Cart Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountVal = parseFloat(discount) || 0;
  const taxVal = parseFloat(tax) || 0;
  const grandTotal = Math.max(0, subtotal + taxVal - discountVal);

  const paidNowVal = parseFloat(paidNowAmount) || 0;
  const remainingDebt = Math.max(0, grandTotal - paidNowVal);

  // Cart Actions
  const addToCart = (product: any) => {
    if (product.currentStock <= 0) {
      Alert.alert('Out of Stock', `${product.name} is currently out of stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          Alert.alert('Stock Limit', `Only ${product.currentStock} items available in stock.`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.sellingPrice),
          quantity: 1,
          currentStock: product.currentStock,
        },
      ];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty > item.currentStock) {
              Alert.alert('Stock Limit', `Maximum available stock is ${item.currentStock}`);
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Filtered Products
  const filteredProducts = products.filter((p: any) => {
    const matchesCat = selectedCategory ? p.categoryId === selectedCategory : true;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Handle Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Cart Empty', 'Fadlan marka hore alaab ku dar cart-ga!');
      return;
    }

    let finalCustomerId: string | null = null;

    if (paymentMethod === 'CREDIT') {
      if (customerMode === 'existing') {
        if (!selectedCustomerId) {
          Alert.alert('Customer Required', 'Fadlan dooro macmiilka deynta loo qorayo.');
          return;
        }
        finalCustomerId = selectedCustomerId;
      } else {
        if (!newCustName.trim() || !newCustPhone.trim()) {
          Alert.alert('Customer Required', 'Fadlan qor magaca iyo telefoonka macmiilka cusub.');
          return;
        }
        try {
          const newCust = await createCustomerMutation.mutateAsync({
            name: newCustName.trim(),
            phone: newCustPhone.trim(),
            email: newCustEmail.trim() || undefined,
          });
          finalCustomerId = newCust.id;
        } catch (e: any) {
          Alert.alert('Customer Error', e.response?.data?.message || 'Ma awoodin in macmiilka la abuuuro');
          return;
        }
      }
    }

    const salePayload = {
      customerId: finalCustomerId,
      paymentMethod,
      subtotal,
      taxAmount: taxVal,
      discount: discountVal,
      grandTotal,
      paidAmount: paymentMethod === 'CREDIT' ? paidNowVal : grandTotal,
      dueAmount: paymentMethod === 'CREDIT' ? remainingDebt : 0,
      paymentStatus: paymentMethod === 'CREDIT' ? (remainingDebt <= 0 ? 'PAID' : paidNowVal > 0 ? 'PARTIAL' : 'UNPAID') : 'PAID',
      status: 'COMPLETED',
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.price,
        subTotal: item.price * item.quantity,
      })),
    };

    createSaleMutation.mutate(salePayload, {
      onSuccess: (data: any) => {
        Alert.alert(
          'Sale Completed! 🎉',
          `Invoice Ref: ${data.referenceNo}\nTotal: $${grandTotal.toFixed(2)}${paymentMethod === 'CREDIT' ? `\nPaid: $${paidNowVal.toFixed(2)}\nDue: $${remainingDebt.toFixed(2)}` : ''}`
        );
        setCart([]);
        setIsCartVisible(false);
        setSelectedCustomerId('');
        setNewCustName('');
        setNewCustPhone('');
        setNewCustEmail('');
        setPaidNowAmount('');
        setDiscount('0');
        setTax('0');
      },
      onError: (err: any) => {
        Alert.alert('Sale Failed', err.response?.data?.message || 'Transaction could not be processed.');
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* Search & Category Filter Header */}
      <View style={styles.topHeader}>
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textSubtle} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search product by name or SKU..."
            placeholderTextColor={colors.textSubtle}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={colors.textSubtle} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Categories Scroll Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          <TouchableOpacity
            style={[styles.categoryChip, selectedCategory === null && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.categoryChipText, selectedCategory === null && styles.categoryChipTextActive]}>
              All Products
            </Text>
          </TouchableOpacity>
          {categories.map((cat: any) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={[styles.categoryChipText, selectedCategory === cat.id && styles.categoryChipTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product Grid */}
      {isLoadingProducts ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primaryLight} />
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.productGrid}
          renderItem={({ item }) => {
            const inCart = cart.find((c) => c.id === item.id);
            return (
              <View style={styles.productCard}>
                <View style={styles.productBadgeRow}>
                  <Text style={styles.stockBadge}>Stock: {item.currentStock}</Text>
                </View>
                <Text style={styles.productName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.productSku}>SKU: {item.sku}</Text>
                <View style={styles.productFooter}>
                  <Text style={styles.productPrice}>${Number(item.sellingPrice).toFixed(2)}</Text>
                  <TouchableOpacity
                    style={[styles.addBtn, item.currentStock <= 0 && styles.addBtnDisabled]}
                    onPress={() => addToCart(item)}
                    disabled={item.currentStock <= 0}
                  >
                    <Plus size={16} color="#fff" />
                    {inCart ? <Text style={styles.cartQtyTag}>{inCart.quantity}</Text> : null}
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Floating View Cart Bar */}
      {cart.length > 0 && (
        <TouchableOpacity style={styles.floatingCartBar} onPress={() => setIsCartVisible(true)}>
          <View style={styles.cartBadgeCircle}>
            <ShoppingCart size={18} color="#fff" />
            <Text style={styles.cartBadgeText}>{cart.reduce((a, b) => a + b.quantity, 0)}</Text>
          </View>
          <Text style={styles.cartBarTotal}>View Cart (${grandTotal.toFixed(2)})</Text>
          <Text style={styles.cartBarCheckout}>Checkout →</Text>
        </TouchableOpacity>
      )}

      {/* Cart & Payment Sheet Modal */}
      <Modal visible={isCartVisible} animationType="slide" transparent>
        <View style={styles.cartOverlay}>
          <View style={styles.cartSheet}>
            <View style={styles.cartHeader}>
              <View style={styles.cartHeaderTitleRow}>
                <ShoppingCart size={20} color={colors.primaryLight} />
                <Text style={styles.cartHeaderTitle}>Checkout ({cart.length} items)</Text>
              </View>
              <TouchableOpacity onPress={() => setIsCartVisible(false)}>
                <X size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.cartBody}>
              {/* Selected Cart Items */}
              {cart.map((item) => (
                <View key={item.id} style={styles.cartItemRow}>
                  <View style={styles.cartItemInfo}>
                    <Text style={styles.cartItemName}>{item.name}</Text>
                    <Text style={styles.cartItemPrice}>${item.price.toFixed(2)} each</Text>
                  </View>

                  <View style={styles.qtyControls}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, -1)}>
                      <Minus size={14} color={colors.textWhite} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, 1)}>
                      <Plus size={14} color={colors.textWhite} />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.cartItemSubtotal}>${(item.price * item.quantity).toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                    <Trash2 size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Payment Method Selector */}
              <Text style={styles.sectionHeaderLabel}>Qaybta Lacag Bixinta (Payment Method)</Text>
              <View style={styles.paymentMethodRow}>
                <TouchableOpacity
                  style={[styles.methodBtn, paymentMethod === 'CASH' && styles.methodBtnActive]}
                  onPress={() => setPaymentMethod('CASH')}
                >
                  <Text style={[styles.methodBtnText, paymentMethod === 'CASH' && styles.methodBtnTextActive]}>💵 Cash</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.methodBtn, paymentMethod === 'MOBILE_MONEY' && styles.methodBtnActive]}
                  onPress={() => setPaymentMethod('MOBILE_MONEY')}
                >
                  <Text style={[styles.methodBtnText, paymentMethod === 'MOBILE_MONEY' && styles.methodBtnTextActive]}>📱 Mobile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.methodBtn, paymentMethod === 'CREDIT' && styles.methodBtnActive]}
                  onPress={() => setPaymentMethod('CREDIT')}
                >
                  <Text style={[styles.methodBtnText, paymentMethod === 'CREDIT' && styles.methodBtnTextActive]}>📝 Credit</Text>
                </TouchableOpacity>
              </View>

              {/* Conditional Customer Credit Card (Rendered ONLY when CREDIT is selected) */}
              {paymentMethod === 'CREDIT' && (
                <View style={styles.creditCustomerBox}>
                  <Text style={styles.creditBoxTitle}>👤 Macmiilka Deynta Loo Qorayo (Customer Credit)</Text>

                  {/* Customer Mode Switcher */}
                  <View style={styles.toggleRow}>
                    <TouchableOpacity
                      style={[styles.toggleBtn, customerMode === 'existing' && styles.toggleBtnActive]}
                      onPress={() => setCustomerMode('existing')}
                    >
                      <Text style={[styles.toggleText, customerMode === 'existing' && styles.toggleTextActive]}>Dooro Macmiil</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.toggleBtn, customerMode === 'new' && styles.toggleBtnActive]}
                      onPress={() => setCustomerMode('new')}
                    >
                      <Text style={[styles.toggleText, customerMode === 'new' && styles.toggleTextActive]}>+ Add Customer</Text>
                    </TouchableOpacity>
                  </View>

                  {customerMode === 'existing' ? (
                    <ScrollView horizontal style={styles.customerChipsScroll}>
                      {customers.map((c: any) => (
                        <TouchableOpacity
                          key={c.id}
                          style={[styles.custChip, selectedCustomerId === c.id && styles.custChipActive]}
                          onPress={() => setSelectedCustomerId(c.id)}
                        >
                          <Text style={[styles.custChipName, selectedCustomerId === c.id && styles.custChipNameActive]}>{c.name}</Text>
                          <Text style={styles.custChipDebt}>Debt: ${Number(c.outstandingBalance || 0).toFixed(2)}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  ) : (
                    <View style={styles.newCustForm}>
                      <TextInput
                        style={styles.formInput}
                        placeholder="Magaca Macmiilka *"
                        placeholderTextColor={colors.textSubtle}
                        value={newCustName}
                        onChangeText={setNewCustName}
                      />
                      <TextInput
                        style={styles.formInput}
                        placeholder="Telefoonka *"
                        placeholderTextColor={colors.textSubtle}
                        value={newCustPhone}
                        onChangeText={setNewCustPhone}
                        keyboardType="phone-pad"
                      />
                    </View>
                  )}

                  {/* Partial Credit Payment Field */}
                  <View style={styles.partialPayGroup}>
                    <Text style={styles.partialLabel}>Lacagta Hada la Bixiyay (Paid Now $)</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="0.00"
                      placeholderTextColor={colors.textSubtle}
                      value={paidNowAmount}
                      onChangeText={setPaidNowAmount}
                      keyboardType="numeric"
                    />
                    <Text style={styles.remainingDebtText}>
                      Deynta Baaqiga ah (Remaining Debt): <Text style={{ color: colors.danger }}>${remainingDebt.toFixed(2)}</Text>
                    </Text>
                  </View>
                </View>
              )}

              {/* Grand Total Summary */}
              <View style={styles.summaryBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryVal}>${subtotal.toFixed(2)}</Text>
                </View>

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Grand Total</Text>
                  <Text style={styles.grandTotalVal}>${grandTotal.toFixed(2)}</Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.checkoutBtn, createSaleMutation.isPending && styles.addBtnDisabled]}
              onPress={handleCheckout}
              disabled={createSaleMutation.isPending}
            >
              {createSaleMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.checkoutBtnText}>Complete Sale (${grandTotal.toFixed(2)})</Text>
              )}
            </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {
    padding: 14,
    backgroundColor: colors.bgCardDark,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgDark,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    color: colors.textWhite,
    fontSize: 13,
    marginLeft: 8,
  },
  categoriesScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.bgDark,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  productGrid: {
    padding: 10,
    paddingBottom: 80,
  },
  productCard: {
    flex: 1,
    margin: 6,
    backgroundColor: colors.bgCardDark,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
    justifyContent: 'space-between',
  },
  productBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 6,
  },
  stockBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.primaryLight,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  productName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  productSku: {
    fontSize: 10,
    color: colors.textSubtle,
    marginTop: 2,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.success,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    opacity: 0.5,
  },
  cartQtyTag: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.danger,
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  floatingCartBar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 8,
  },
  cartBadgeCircle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cartBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cartBarTotal: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cartBarCheckout: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  cartOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  cartSheet: {
    backgroundColor: colors.bgCardDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '85%',
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
    paddingBottom: 12,
  },
  cartHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  cartBody: {
    marginVertical: 12,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorderDark,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  cartItemPrice: {
    fontSize: 11,
    color: colors.textMuted,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 10,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    color: colors.textWhite,
    fontWeight: 'bold',
    fontSize: 13,
  },
  cartItemSubtotal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.success,
    marginRight: 10,
  },
  sectionHeaderLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textMuted,
    marginTop: 14,
    marginBottom: 8,
  },
  paymentMethodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  methodBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  methodBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  methodBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textMuted,
  },
  methodBtnTextActive: {
    color: '#fff',
  },
  creditCustomerBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: 'rgba(2, 132, 199, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.3)',
  },
  creditBoxTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primaryLight,
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.bgDark,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.textMuted,
  },
  toggleTextActive: {
    color: '#fff',
  },
  customerChipsScroll: {
    flexDirection: 'row',
  },
  custChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.bgDark,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  custChipActive: {
    borderColor: colors.primaryLight,
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  custChipName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  custChipNameActive: {
    color: colors.primaryLight,
  },
  custChipDebt: {
    fontSize: 10,
    color: colors.danger,
  },
  newCustForm: {
    gap: 8,
  },
  formInput: {
    backgroundColor: colors.bgDark,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    color: colors.textWhite,
    fontSize: 12,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
  },
  partialPayGroup: {
    marginTop: 10,
  },
  partialLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  remainingDebtText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: 'bold',
    marginTop: 4,
  },
  summaryBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: colors.bgDark,
    borderRadius: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  summaryVal: {
    fontSize: 12,
    color: colors.textWhite,
    fontWeight: 'bold',
  },
  grandTotalVal: {
    fontSize: 16,
    color: colors.success,
    fontWeight: 'bold',
  },
  checkoutBtn: {
    backgroundColor: colors.success,
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  checkoutBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
