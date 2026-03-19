import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Spacing, FontSize, BorderRadius } from '../config/theme';

interface CartItemProps {
  item: {
    product: {
      _id: string;
      name: string;
      image: string;
      price: number;
    };
    quantity: number;
    price: number;
  };
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  testID?: string;
}

export function CartItem({ item, onUpdateQuantity, onRemove, testID }: CartItemProps) {
  return (
    <View style={styles.container} testID={testID}>
      <Image 
        source={{ uri: item.product.image }} 
        style={styles.image}
        resizeMode="cover"
      />
      
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{item.product.name}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        
        <View style={styles.quantityRow}>
          <View style={styles.quantityControls}>
            <TouchableOpacity 
              style={styles.quantityButton}
              onPress={() => onUpdateQuantity(item.quantity - 1)}
              testID={`${testID}-decrease`}
            >
              <Icon name="remove" size={16} color={Colors.text} />
            </TouchableOpacity>
            
            <Text style={styles.quantity}>{item.quantity}</Text>
            
            <TouchableOpacity 
              style={styles.quantityButton}
              onPress={() => onUpdateQuantity(item.quantity + 1)}
              testID={`${testID}-increase`}
            >
              <Icon name="add" size={16} color={Colors.text} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.subtotal}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={onRemove}
        testID={`${testID}-remove`}
      >
        <Icon name="trash-outline" size={20} color={Colors.error} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  info: {
    flex: 1,
    marginLeft: Spacing.sm,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
  },
  price: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
  },
  quantityButton: {
    padding: Spacing.xs,
  },
  quantity: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    paddingHorizontal: Spacing.sm,
    minWidth: 32,
    textAlign: 'center',
  },
  subtotal: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primary,
  },
  removeButton: {
    padding: Spacing.xs,
    alignSelf: 'flex-start',
  },
});
