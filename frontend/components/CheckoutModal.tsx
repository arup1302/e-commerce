import React, { useState } from 'react';
import { View, Text, Modal, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Spacing, FontSize, BorderRadius } from '../config/theme';
import { Button } from './Button';
import { Input } from './Input';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (order: any) => void;
  summary: {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
    itemCount: number;
  };
}

export function CheckoutModal({ visible, onClose, onSuccess, summary }: CheckoutModalProps) {
  const { refreshCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
  });

  const handleCheckout = async () => {
    if (!address.fullName || !address.street || !address.city || !address.zipCode) {
      Alert.alert('Error', 'Please fill in all required address fields');
      return;
    }

    try {
      setLoading(true);
      const response = await api.checkout(address);
      await refreshCart();
      onSuccess(response.order);
    } catch (error: any) {
      Alert.alert('Checkout Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Checkout</Text>
          <TouchableOpacity onPress={onClose} testID="checkout-close">
            <Icon name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          
          <Input
            label="Full Name *"
            placeholder="John Doe"
            value={address.fullName}
            onChangeText={(text) => setAddress(prev => ({ ...prev, fullName: text }))}
            testID="checkout-fullname"
          />
          
          <Input
            label="Street Address *"
            placeholder="123 Main Street"
            value={address.street}
            onChangeText={(text) => setAddress(prev => ({ ...prev, street: text }))}
            testID="checkout-street"
          />
          
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Input
                label="City *"
                placeholder="New York"
                value={address.city}
                onChangeText={(text) => setAddress(prev => ({ ...prev, city: text }))}
                testID="checkout-city"
              />
            </View>
            <View style={styles.halfInput}>
              <Input
                label="State"
                placeholder="NY"
                value={address.state}
                onChangeText={(text) => setAddress(prev => ({ ...prev, state: text }))}
                testID="checkout-state"
              />
            </View>
          </View>
          
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Input
                label="ZIP Code *"
                placeholder="10001"
                value={address.zipCode}
                onChangeText={(text) => setAddress(prev => ({ ...prev, zipCode: text }))}
                keyboardType="numeric"
                testID="checkout-zipcode"
              />
            </View>
            <View style={styles.halfInput}>
              <Input
                label="Phone"
                placeholder="(555) 123-4567"
                value={address.phone}
                onChangeText={(text) => setAddress(prev => ({ ...prev, phone: text }))}
                keyboardType="phone-pad"
                testID="checkout-phone"
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Order Summary</Text>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({summary.itemCount})</Text>
              <Text style={styles.summaryValue}>${summary.subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (8%)</Text>
              <Text style={styles.summaryValue}>${summary.tax.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={[styles.summaryValue, summary.shipping === 0 && styles.freeShipping]}>
                {summary.shipping === 0 ? 'FREE' : `$${summary.shipping.toFixed(2)}`}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${summary.total.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.paymentInfo}>
            <Icon name="card" size={20} color={Colors.textSecondary} />
            <Text style={styles.paymentText}>
              Payment: Dummy/Simulated (No real charge)
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title={`Pay $${summary.total.toFixed(2)}`}
            onPress={handleCheckout}
            loading={loading}
            size="large"
            testID="checkout-pay"
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: '500',
  },
  freeShipping: {
    color: Colors.success,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  totalValue: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.primary,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.md,
   
  },
  paymentText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  footer: {
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginVertical:10
  },
});
