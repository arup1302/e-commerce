import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Colors, Spacing, FontSize, BorderRadius } from '../../config/theme';
import { Button, CartItem, CheckoutModal } from '../../components';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { RootStackParamList } from '../navigation/RootNavigator';
import { TabParamList } from '../navigation/TabNavigator';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Cart'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const CartScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { isAuthenticated } = useAuth();
  const { cart, isLoading, updateQuantity, removeFromCart, refreshCart } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [summary, setSummary] = useState({
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    itemCount: 0,
  });

  useEffect(() => {
    if (isAuthenticated && cart.items.length > 0) {
      fetchSummary();
    }
  }, [isAuthenticated, cart]);

  const fetchSummary = async () => {
    try {
      const response = await api.getCheckoutSummary();
      setSummary(response.summary);
    } catch (error) {
      // Calculate locally if API fails
      const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const tax = subtotal * 0.08;
      const shipping = subtotal >= 50 ? 0 : 5.99;
      setSummary({
        subtotal,
        tax,
        shipping,
        total: subtotal + tax + shipping,
        itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      });
    }
  };

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    try {
      if (quantity <= 0) {
        handleRemove(productId);
        return;
      }
      await updateQuantity(productId, quantity);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update quantity');
    }
  };

  const handleRemove = async (productId: string) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFromCart(productId);
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to remove item');
            }
          },
        },
      ]
    );
  };

  const handleCheckoutSuccess = (order: any) => {
    setShowCheckout(false);
    Alert.alert(
      'Order Placed!',
      `Your order ${order.orderNumber} has been placed successfully.`,
      [
        {
          text: 'View Orders',
          onPress: () => navigation.navigate('Profile'),
        },
        { text: 'Continue Shopping', onPress: () => navigation.navigate('Home') },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Icon name="cart-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Sign in to view cart</Text>
          <Text style={styles.emptyText}>Please sign in to add items to your cart</Text>
          <Button
            title="Sign In"
            onPress={() => navigation.navigate('Auth')}
            style={styles.emptyButton}
            testID="cart-signin"
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading && cart.items.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Shopping Cart</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Icon name="cart-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add some items to get started</Text>
          <Button
            title="Start Shopping"
            onPress={() => navigation.navigate('Home')}
            style={styles.emptyButton}
            testID="cart-start-shopping"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Shopping Cart</Text>
        <Text style={styles.itemCount}>{summary.itemCount} item(s)</Text>
      </View>

      <FlatList
        data={cart.items}
        renderItem={({ item, index }) => (
          <CartItem
            item={item}
            onUpdateQuantity={(qty) => handleUpdateQuantity(item.product._id, qty)}
            onRemove={() => handleRemove(item.product._id)}
            testID={`cart-item-${index}`}
          />
        )}
        keyExtractor={(item) => item.product._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${summary.subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={[styles.summaryValue, summary.shipping === 0 && styles.freeShipping]}>
            {summary.shipping === 0 ? 'FREE' : `$${summary.shipping.toFixed(2)}`}
          </Text>
        </View>
        {summary.shipping > 0 && (
          <Text style={styles.freeShippingNote}>
            Free shipping on orders over $50
          </Text>
        )}
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Estimated Total</Text>
          <Text style={styles.totalValue}>${summary.total.toFixed(2)}</Text>
        </View>
        <Button
          title="Proceed to Checkout"
          onPress={() => setShowCheckout(true)}
          size="large"
          testID="cart-checkout"
        />
      </View>

      <CheckoutModal
        visible={showCheckout}
        onClose={() => setShowCheckout(false)}
        onSuccess={handleCheckoutSuccess}
        summary={summary}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
  },
  itemCount: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  list: {
    paddingHorizontal: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: Spacing.lg,
    minWidth: 200,
  },
  summaryContainer: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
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
  freeShippingNote: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    marginBottom: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginBottom: Spacing.md,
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
});

export default CartScreen;
