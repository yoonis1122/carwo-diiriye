import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { Store, User, LogOut, ShieldCheck, Globe, DollarSign } from 'lucide-react-native';

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Profile Banner */}
      <View style={styles.profileCard}>
        <Image source={require('../../assets/logo.jpg')} style={styles.logo} />
        <View style={styles.profileInfo}>
          <Text style={styles.companyName}>Carwo Diiriye Company</Text>
          <Text style={styles.userRole}>
            User: {user?.firstName} {user?.lastName} ({typeof user?.role === 'object' ? user?.role?.name : user?.role})
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      {/* Settings Options */}
      <View style={styles.sectionCard}>
        <View style={styles.row}>
          <Store size={20} color={colors.primaryLight} />
          <View style={styles.rowInfo}>
            <Text style={styles.rowTitle}>Company Info</Text>
            <Text style={styles.rowSub}>Carwo Diiriye Company POS</Text>
          </View>
        </View>

        <View style={styles.row}>
          <DollarSign size={20} color={colors.success} />
          <View style={styles.rowInfo}>
            <Text style={styles.rowTitle}>Currency</Text>
            <Text style={styles.rowSub}>USD ($)</Text>
          </View>
        </View>

        <View style={styles.row}>
          <ShieldCheck size={20} color={colors.indigo} />
          <View style={styles.rowInfo}>
            <Text style={styles.rowTitle}>Backend Server API</Text>
            <Text style={styles.rowSub}>https://carwo-diiriye.onrender.com/api</Text>
          </View>
        </View>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <LogOut size={18} color="#fff" />
        <Text style={styles.logoutText}>Logout from Mobile App</Text>
      </TouchableOpacity>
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
  profileCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
    marginBottom: 16,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  profileInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  userRole: {
    fontSize: 12,
    color: colors.primaryLight,
    fontWeight: '600',
    marginTop: 2,
  },
  email: {
    fontSize: 11,
    color: colors.textSubtle,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: colors.bgCardDark,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.bgCardBorderDark,
    gap: 16,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.textWhite,
  },
  rowSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  logoutBtn: {
    backgroundColor: colors.danger,
    borderRadius: 14,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
