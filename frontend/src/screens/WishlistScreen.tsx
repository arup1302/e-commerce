import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Colors, Spacing, FontSize } from '../../config/theme';
import { Button, ProductCard } from '../../components';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { RootStackParamList } from '../navigation/RootNavigator';
import { TabParamList } from '../navigation/TabNavigator';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Wishlist'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const WishlistScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { isAuthenticated } = useAuth();
  const { wishlist, isLoading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart(productId);
      Alert.alert('Success', 'Item added to cart!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add item');
    }
  };

  const handleProductPress = (productId: string) => {
    navigation.navigate('ProductDetail', { productId });
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Icon name="heart-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Sign in to view wishlist</Text>
          <Text style={styles.emptyText}>
            Please sign in to save items to your wishlist
          </Text>
          <Button
            title="Sign In"
            onPress={() => navigation.navigate('Auth')}
            style={styles.emptyButton}
            testID="wishlist-signin"
          />
        </View>
      </SafeAreaView>
    );
  }

  if (wishlist.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Wishlist</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Icon name="heart-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
          <Text style={styles.emptyText}>
            Save items you love by tapping the heart icon
          </Text>
          <Button
            title="Start Shopping"
            onPress={() => navigation.navigate('Home')}
            style={styles.emptyButton}
            testID="wishlist-start-shopping"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Wishlist</Text>
        <Text style={styles.itemCount}>{wishlist.length} item(s)</Text>
      </View>

      <FlatList
        data={wishlist}
        renderItem={({ item, index }) => (
          <View style={styles.productWrapper}>
            <ProductCard
              product={item}
              onPress={() => handleProductPress(item._id)}
              onAddToCart={() => handleAddToCart(item._id)}
              testID={`wishlist-item-${index}`}
            />
          </View>
        )}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  row: {
    justifyContent: 'space-between',
  },
  productWrapper: {
    width: '48%',
    marginBottom: Spacing.sm,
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
});

export default WishlistScreen;
