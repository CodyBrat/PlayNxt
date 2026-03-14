import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const MENU_SECTIONS = [
    {
      title: 'My Account',
      items: [
        { icon: '📦', label: 'My Orders', action: () => navigation.navigate('OrderHistory') },
        { icon: '❤️', label: 'Wishlist', action: () => navigation.navigate('Wishlist') },
        { icon: '📍', label: 'Addresses', action: () => {} },
        { icon: '💳', label: 'Payment Methods', action: () => {} },
      ],
    },
    {
      title: 'Settings',
      items: [
        { icon: '🔔', label: 'Notifications', action: () => {} },
        { icon: '🌙', label: 'Appearance', action: () => {} },
        { icon: '🔒', label: 'Privacy & Security', action: () => {} },
        { icon: '🌐', label: 'Language', subtitle: 'English', action: () => {} },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: '💬', label: 'Help & Support', action: () => {} },
        { icon: '📄', label: 'Terms of Service', action: () => {} },
        { icon: '🛡️', label: 'Privacy Policy', action: () => {} },
        { icon: 'ℹ️', label: 'About PlayNxt', subtitle: 'v1.0.0', action: () => {} },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.firstName?.[0]?.toUpperCase() || 'U'}
              </Text>
            </View>
          </View>
          <Text style={styles.userName}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <TouchableOpacity style={styles.editProfileBtn}>
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Menu sections */}
        {MENU_SECTIONS.map((section, sectionIdx) => (
          <View key={sectionIdx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card style={styles.menuCard}>
              {section.items.map((item, itemIdx) => (
                <TouchableOpacity
                  key={itemIdx}
                  style={[
                    styles.menuItem,
                    itemIdx < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                  onPress={item.action}
                  activeOpacity={0.7}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <View style={styles.menuInfo}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.subtitle && (
                      <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                    )}
                  </View>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  header: { alignItems: 'center', paddingVertical: spacing['2xl'], paddingHorizontal: spacing.xl },
  avatarContainer: { marginBottom: spacing.base },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary[600],
    alignItems: 'center', justifyContent: 'center', ...spacing.shadow.glow,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: colors.white },
  userName: { ...typography.h2, color: colors.text.primary, marginBottom: spacing.xs },
  userEmail: { ...typography.body, color: colors.text.tertiary, marginBottom: spacing.base },
  editProfileBtn: {
    paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
    borderRadius: spacing.radius.full, borderWidth: 1.5, borderColor: colors.primary[500],
  },
  editProfileText: { ...typography.label, color: colors.primary[400] },
  section: { paddingHorizontal: spacing.base, marginBottom: spacing.base },
  sectionTitle: { ...typography.labelSmall, color: colors.text.muted, marginBottom: spacing.sm, marginLeft: spacing.xs },
  menuCard: { padding: 0, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base,
    paddingVertical: spacing.md + 2,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: colors.dark.border },
  menuIcon: { fontSize: 18, marginRight: spacing.md, width: 26, textAlign: 'center' },
  menuInfo: { flex: 1 },
  menuLabel: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  menuSubtitle: { ...typography.caption, color: colors.text.muted, marginTop: 1 },
  menuArrow: { fontSize: 22, color: colors.text.muted },
  logoutBtn: {
    marginHorizontal: spacing.base, marginTop: spacing.md,
    paddingVertical: spacing.base, alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: spacing.radius.lg,
    borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutText: { ...typography.label, color: colors.status.error },
});

export default ProfileScreen;
