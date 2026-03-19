import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Spacing, FontSize, BorderRadius } from '../../config/theme';
import { Button } from '../../components';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { checkoutAPI } from '../../services/api';
import { RootStackParamList } from '../navigation/RootNavigator';

interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

interface PaymentInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardName: string;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Checkout'>;

const CheckoutScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { cart, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  
  useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert('Sign In Required', 'Please sign in to checkout.', [
        { text: 'Sign In', onPress: () => navigation.replace('Auth') }
      ]);
    }
  }, [isAuthenticated]);

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: user?.name || '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: '',
  });
  
  const [payment, setPayment] = useState<PaymentInfo>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
  });

  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingCost = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;

  const validateShipping = (): boolean => {
    const { fullName, address, city, state, zipCode, phone } = shipping;
    if (!fullName || !address || !city || !state || !zipCode || !phone) {
      Alert.alert('Error', 'Please fill in all shipping fields');
      return false;
    }
    return true;
  };

  const validatePayment = (): boolean => {
    const { cardNumber, expiryDate, cvv, cardName } = payment;
    if (!cardNumber || !expiryDate || !cvv || !cardName) {
      Alert.alert('Error', 'Please fill in all payment fields');
      return false;
    }
    if (cardNumber.replace(/\s/g, '').length < 16) {
      Alert.alert('Error', 'Please enter a valid card number');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 'shipping' && validateShipping()) {
      setStep('payment');
    } else if (step === 'payment' && validatePayment()) {
      setStep('review');
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.items.length === 0) {
      Alert.alert('Error', 'Your cart is empty. Add some items first.');
      return;
    }
    
    setIsLoading(true);
    try {
      const orderData = {
        shippingAddress: shipping,
        paymentMethod: 'card',
      };
      
      await checkoutAPI.processCheckout(orderData);
      await clearCart();
      
      Alert.alert(
        'Order Placed!',
        'Thank you for your order. You will receive a confirmation email shortly.',
        [
          {
            text: 'Continue Shopping',
            onPress: () => navigation.navigate('MainTabs'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Checkout Failed', error.message || 'Failed to place order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '').replace(/\D/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted.substring(0, 19);
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.substring(0, 2)}/${cleaned.substring(2, 4)}`;
    }
    return cleaned;
  };

  const renderShippingForm = () => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>Shipping Address</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={shipping.fullName}
          onChangeText={(text) => setShipping({ ...shipping, fullName: text })}
          placeholder="John Doe"
          testID="shipping-name"
        />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Address</Text>
        <TextInput
          style={styles.input}
          value={shipping.address}
          onChangeText={(text) => setShipping({ ...shipping, address: text })}
          placeholder="123 Main Street, Apt 4"
          testID="shipping-address"
        />
      </View>
      
      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.flex1]}>
          <Text style={styles.inputLabel}>City</Text>
          <TextInput
            style={styles.input}
            value={shipping.city}
            onChangeText={(text) => setShipping({ ...shipping, city: text })}
            placeholder="New York"
            testID="shipping-city"
          />
        </View>
        
        <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
          <Text style={styles.inputLabel}>State</Text>
          <TextInput
            style={styles.input}
            value={shipping.state}
            onChangeText={(text) => setShipping({ ...shipping, state: text })}
            placeholder="NY"
            testID="shipping-state"
          />
        </View>
      </View>
      
      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.flex1]}>
          <Text style={styles.inputLabel}>ZIP Code</Text>
          <TextInput
            style={styles.input}
            value={shipping.zipCode}
            onChangeText={(text) => setShipping({ ...shipping, zipCode: text })}
            placeholder="10001"
            keyboardType="numeric"
            testID="shipping-zip"
          />
        </View>
        
        <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
          <Text style={styles.inputLabel}>Phone</Text>
          <TextInput
            style={styles.input}
            value={shipping.phone}
            onChangeText={(text) => setShipping({ ...shipping, phone: text })}
            placeholder="(555) 123-4567"
            keyboardType="phone-pad"
            testID="shipping-phone"
          />
        </View>
      </View>
      
      <Button
        title="Continue to Payment"
        onPress={handleNextStep}
        size="large"
        style={styles.continueButton}
        testID="continue-payment"
      />
    </View>
  );

  const renderPaymentForm = () => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>Payment Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Name on Card</Text>
        <TextInput
          style={styles.input}
          value={payment.cardName}
          onChangeText={(text) => setPayment({ ...payment, cardName: text })}
          placeholder="John Doe"
          testID="payment-name"
        />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Card Number</Text>
        <TextInput
          style={styles.input}
          value={payment.cardNumber}
          onChangeText={(text) => setPayment({ ...payment, cardNumber: formatCardNumber(text) })}
          placeholder="4242 4242 4242 4242"
          keyboardType="numeric"
          maxLength={19}
          testID="payment-card"
        />
      </View>
      
      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.flex1]}>
          <Text style={styles.inputLabel}>Expiry Date</Text>
          <TextInput
            style={styles.input}
            value={payment.expiryDate}
            onChangeText={(text) => setPayment({ ...payment, expiryDate: formatExpiryDate(text) })}
            placeholder="MM/YY"
            keyboardType="numeric"
            maxLength={5}
            testID="payment-expiry"
          />
        </View>
        
        <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
          <Text style={styles.inputLabel}>CVV</Text>
          <TextInput
            style={styles.input}
            value={payment.cvv}
            onChangeText={(text) => setPayment({ ...payment, cvv: text.replace(/\D/g, '') })}
            placeholder="123"
            keyboardType="numeric"
            maxLength={4}
            secureTextEntry
            testID="payment-cvv"
          />
        </View>
      </View>
      
      <View style={styles.buttonRow}>
        <Button
          title="Back"
          variant="outline"
          onPress={() => setStep('shipping')}
          style={styles.backButton}
        />
        <Button
          title="Review Order"
          onPress={handleNextStep}
          style={styles.continueButton}
          testID="continue-review"
        />
      </View>
      
     
    </View>
  );

  const renderReview = () => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>Order Review</Text>
      
      <View style={styles.reviewSection}>
        <Text style={styles.reviewLabel}>Shipping To:</Text>
        <Text style={styles.reviewText}>{shipping.fullName}</Text>
        <Text style={styles.reviewText}>{shipping.address}</Text>
        <Text style={styles.reviewText}>
          {shipping.city}, {shipping.state} {shipping.zipCode}
        </Text>
        <Text style={styles.reviewText}>{shipping.phone}</Text>
      </View>
      
      <View style={styles.reviewSection}>
        <Text style={styles.reviewLabel}>Payment Method:</Text>
        <Text style={styles.reviewText}>
          Card ending in {payment.cardNumber.slice(-4)}
        </Text>
      </View>
      
      <View style={styles.reviewSection}>
        <Text style={styles.reviewLabel}>Order Summary:</Text>
        {cart.items.map((item) => (
          <View key={item.product._id} style={styles.orderItem}>
            <Text style={styles.orderItemName} numberOfLines={1}>
              {item.product.name} × {item.quantity}
            </Text>
            <Text style={styles.orderItemPrice}>
              ${(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}
        
        <View style={styles.totalSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Shipping</Text>
            <Text style={[styles.totalValue, shippingCost === 0 && styles.freeText]}>
              {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax (8%)</Text>
            <Text style={styles.totalValue}>${tax.toFixed(2)}</Text>
          </View>
          <View style={[styles.totalRow, styles.grandTotalRow]}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.buttonRow}>
        <Button
          title="Back"
          variant="outline"
          onPress={() => setStep('payment')}
          style={styles.backButton}
        />
        <Button
          title="Place Order"
          onPress={handlePlaceOrder}
          loading={isLoading}
          style={styles.continueButton}
          testID="place-order"
        />
      </View>
      
     
    </View>
  );

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {['shipping', 'payment', 'review'].map((s, index) => (
        <React.Fragment key={s}>
          <View style={[
            styles.stepDot,
            (step === s || 
             (step === 'payment' && index === 0) || 
             (step === 'review' && index <= 1)) && styles.activeStepDot
          ]}>
            <Text style={[
              styles.stepNumber,
              (step === s || 
               (step === 'payment' && index === 0) || 
               (step === 'review' && index <= 1)) && styles.activeStepNumber
            ]}>
              {index + 1}
            </Text>
          </View>
          {index < 2 && (
            <View style={[
              styles.stepLine,
              ((step === 'payment' && index === 0) || 
               (step === 'review')) && styles.activeStepLine
            ]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {renderStepIndicator()}
          
          {step === 'shipping' && renderShippingForm()}
          {step === 'payment' && renderPaymentForm()}
          {step === 'review' && renderReview()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeStepDot: {
    backgroundColor: Colors.primary,
  },
  stepNumber: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textLight,
  },
  activeStepNumber: {
    color: Colors.background,
  },
  stepLine: {
    width: 60,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.xs,
  },
  activeStepLine: {
    backgroundColor: Colors.primary,
  },
  formSection: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  formTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  dummyNotice: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
    marginTop: -Spacing.xs,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  row: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },
  marginLeft: {
    marginLeft: Spacing.sm,
  },
  continueButton: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
  },
  backButton: {
    marginRight: Spacing.sm,
    minWidth: 100,
  },
  reviewSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  reviewLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  reviewText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  orderItemName: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
    marginRight: Spacing.sm,
  },
  orderItemPrice: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
  },
  totalSection: {
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  totalLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  freeText: {
    color: Colors.success,
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
  },
  grandTotalLabel: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  grandTotalValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.primary,
  },
});

export default CheckoutScreen;
