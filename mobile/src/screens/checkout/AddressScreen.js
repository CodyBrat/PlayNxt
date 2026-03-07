import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const AddressScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    label: 'home',
  });
  const [errors, setErrors] = useState({});

  const savedAddresses = user?.addresses || [];

  useEffect(() => {
    if (savedAddresses.length > 0) {
      const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
      setSelectedAddress(defaultAddr._id);
    } else {
      setShowNewForm(true);
    }
  }, []);

  const validateNewAddress = () => {
    const errs = {};
    if (!newAddress.fullName.trim()) errs.fullName = 'Full name is required';
    if (!newAddress.phone.trim()) errs.phone = 'Phone is required';
    if (!/^[6-9]\d{9}$/.test(newAddress.phone)) errs.phone = 'Invalid phone number';
    if (!newAddress.addressLine1.trim()) errs.addressLine1 = 'Address is required';
    if (!newAddress.city.trim()) errs.city = 'City is required';
    if (!newAddress.state.trim()) errs.state = 'State is required';
    if (!newAddress.pincode.trim()) errs.pincode = 'Pincode is required';
    if (!/^[1-9][0-9]{5}$/.test(newAddress.pincode)) errs.pincode = 'Invalid pincode';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    let address;
    if (showNewForm || savedAddresses.length === 0) {
      if (!validateNewAddress()) return;
      address = newAddress;
    } else {
      address = savedAddresses.find((a) => a._id === selectedAddress);
    }

    navigation.navigate('OrderSummary', { shippingAddress: address });
  };

  const updateField = (field, value) => {
    setNewAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const ADDRESS_LABELS = [
    { key: 'home', label: 'Home', icon: '🏠' },
    { key: 'work', label: 'Work', icon: '💼' },
    { key: 'other', label: 'Other', icon: '📍' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Shipping Address"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Saved addresses */}
          {savedAddresses.length > 0 && !showNewForm && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Saved Addresses</Text>
              {savedAddresses.map((addr) => (
                <TouchableOpacity
                  key={addr._id}
                  style={[
                    styles.addressCard,
                    selectedAddress === addr._id && styles.addressCardSelected,
                  ]}
                  onPress={() => setSelectedAddress(addr._id)}
                >
                  <View style={styles.radioRow}>
                    <View style={[styles.radio, selectedAddress === addr._id && styles.radioSelected]}>
                      {selectedAddress === addr._id && <View style={styles.radioDot} />}
                    </View>
                    <View style={styles.addressInfo}>
                      <View style={styles.addressHeader}>
                        <Text style={styles.addressName}>{addr.fullName}</Text>
                        <View style={styles.labelBadge}>
                          <Text style={styles.labelText}>{addr.label}</Text>
                        </View>
                      </View>
                      <Text style={styles.addressLine}>
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                      </Text>
                      <Text style={styles.addressLine}>
                        {addr.city}, {addr.state} - {addr.pincode}
                      </Text>
                      <Text style={styles.addressPhone}>{addr.phone}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.addNewBtn}
                onPress={() => setShowNewForm(true)}
              >
                <Text style={styles.addNewText}>+ Add New Address</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* New address form */}
          {(showNewForm || savedAddresses.length === 0) && (
            <View style={styles.section}>
              <View style={styles.formHeader}>
                <Text style={styles.sectionTitle}>
                  {savedAddresses.length > 0 ? 'New Address' : 'Delivery Address'}
                </Text>
                {savedAddresses.length > 0 && (
                  <TouchableOpacity onPress={() => setShowNewForm(false)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Address label */}
              <Text style={styles.fieldLabel}>Address Type</Text>
              <View style={styles.labelRow}>
                {ADDRESS_LABELS.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.labelOption,
                      newAddress.label === item.key && styles.labelOptionActive,
                    ]}
                    onPress={() => updateField('label', item.key)}
                  >
                    <Text style={styles.labelEmoji}>{item.icon}</Text>
                    <Text style={[
                      styles.labelOptionText,
                      newAddress.label === item.key && styles.labelOptionTextActive,
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input label="Full Name" value={newAddress.fullName}
                onChangeText={(v) => updateField('fullName', v)}
                error={errors.fullName} autoCapitalize="words" />
              <Input label="Phone Number" value={newAddress.phone}
                onChangeText={(v) => updateField('phone', v)}
                error={errors.phone} keyboardType="phone-pad" maxLength={10} />
              <Input label="Address Line 1" value={newAddress.addressLine1}
                onChangeText={(v) => updateField('addressLine1', v)}
                error={errors.addressLine1} placeholder="House no, Street name" />
              <Input label="Address Line 2 (Optional)" value={newAddress.addressLine2}
                onChangeText={(v) => updateField('addressLine2', v)}
                placeholder="Landmark, Area" />
              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: spacing.sm }}>
                  <Input label="City" value={newAddress.city}
                    onChangeText={(v) => updateField('city', v)} error={errors.city} />
                </View>
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <Input label="State" value={newAddress.state}
                    onChangeText={(v) => updateField('state', v)} error={errors.state} />
                </View>
              </View>
              <Input label="Pincode" value={newAddress.pincode}
                onChangeText={(v) => updateField('pincode', v)}
                error={errors.pincode} keyboardType="number-pad" maxLength={6} />
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomBar}>
          <Button
            title="Continue to Review"
            onPress={handleContinue}
            fullWidth
            size="large"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.xl, paddingBottom: 100 },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.text.primary, marginBottom: spacing.base },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.base },
  cancelText: { ...typography.label, color: colors.status.error },
  fieldLabel: { ...typography.label, color: colors.text.secondary, marginBottom: spacing.sm },
  labelRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  labelOption: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: spacing.md, backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md, borderWidth: 1, borderColor: colors.dark.border,
  },
  labelOptionActive: { borderColor: colors.primary[500], backgroundColor: 'rgba(99, 102, 241, 0.1)' },
  labelEmoji: { fontSize: 16 },
  labelOptionText: { ...typography.bodySmall, color: colors.text.tertiary, fontWeight: '500' },
  labelOptionTextActive: { color: colors.primary[400] },
  row: { flexDirection: 'row' },
  addressCard: {
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.lg, padding: spacing.base,
    marginBottom: spacing.md, borderWidth: 1.5, borderColor: colors.dark.border,
  },
  addressCardSelected: { borderColor: colors.primary[500] },
  radioRow: { flexDirection: 'row', gap: spacing.md },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: colors.dark.borderLight, alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  radioSelected: { borderColor: colors.primary[500] },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary[500] },
  addressInfo: { flex: 1 },
  addressHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  addressName: { ...typography.label, color: colors.text.primary },
  labelBadge: {
    backgroundColor: colors.dark.surfaceLight, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: spacing.radius.xs,
  },
  labelText: { ...typography.caption, color: colors.text.tertiary, textTransform: 'capitalize' },
  addressLine: { ...typography.bodySmall, color: colors.text.secondary, lineHeight: 20 },
  addressPhone: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: spacing.xs },
  addNewBtn: { alignItems: 'center', paddingVertical: spacing.base },
  addNewText: { ...typography.label, color: colors.primary[400] },
  bottomBar: {
    padding: spacing.base, backgroundColor: colors.dark.surface,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
});

export default AddressScreen;
