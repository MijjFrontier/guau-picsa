import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Product } from '../context';

export default function HomeScreen() {
  const { user, products, productsLoading, addToCart, cart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'pizzas' | 'hamburguesas' | 'ensaladas'>('pizzas');
  const router = useRouter();

  // Calculate items in cart
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filter products by selected category
  const filteredProducts = products.filter(
    (product) => product.category === selectedCategory
  );

  const handleProductPress = (product: Product) => {
    // Navigate to product detail using router and passing product details in query params or shared state
    // Expo Router supports pushing details using path variables
    router.push({
      pathname: '/detail',
      params: { id: product.id },
    });
  };

  const handleAddQuickly = (product: Product) => {
    addToCart(product, 1, []);
  };

  const renderProductCard = ({ item }: { item: Product }) => {
    return (
      <TouchableOpacity 
        style={styles.productCard} 
        onPress={() => handleProductPress(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardDiscountBadge}>
          <Text style={styles.discountText}>-3%</Text>
        </View>

        <Image source={{ uri: item.image }} style={styles.productImage} contentFit="cover" />

        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productDescription} numberOfLines={1}>
            {item.description}
          </Text>

          <View style={styles.productMeta}>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>33 min</Text>
              <Text style={styles.metaDivider}>•</Text>
              <Text style={styles.metaText}>S/ 5.00</Text>
              <Text style={styles.metaDivider}>•</Text>
              <View style={styles.ratingRow}>
                <Text style={styles.ratingText}>4.5</Text>
                <MaterialIcons name="star" size={12} color="#ff7e47" />
              </View>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceSymbol}>S/ </Text>
              <Text style={styles.priceValue}>{item.price.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.quickAddButton} 
          onPress={() => handleAddQuickly(item)}
        >
          <MaterialIcons name="add" size={20} color="#ffffff" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.greetingText}>Hola, {user?.displayName || 'Cliente'}</Text>
          <TouchableOpacity style={styles.addressSelector}>
            <Text style={styles.addressText}>Calle Elm 96 - 79</Text>
            <MaterialIcons name="keyboard-arrow-down" size={16} color="#7c7c7c" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.cartBadgeButton}
          onPress={() => router.push('/cart')}
        >
          <MaterialIcons name="shopping-bag" size={24} color="#ffffff" />
          {cartItemCount > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{cartItemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      <View style={styles.contentArea}>
        {/* Search Bar - Pressing takes to search screen */}
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => router.push('/explore')}
          activeOpacity={0.9}
        >
          <MaterialIcons name="search" size={22} color="#7c7c7c" />
          <Text style={styles.searchText}>Restaurantes, comida, bebidas...</Text>
          <MaterialIcons name="tune" size={22} color="#101c2c" style={styles.filterIcon} />
        </TouchableOpacity>

        {/* Categories Section */}
        <View style={styles.categoryContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {/* Category: Pizzas */}
            <TouchableOpacity
              style={[
                styles.categoryCard,
                { backgroundColor: selectedCategory === 'pizzas' ? '#fef5d6' : '#ffffff' },
                selectedCategory === 'pizzas' && styles.activeCategoryBorder
              ]}
              onPress={() => setSelectedCategory('pizzas')}
            >
              <View style={styles.categoryIconCircle}>
                <MaterialIcons name="local-pizza" size={28} color="#ff7e47" />
              </View>
              <Text style={styles.categoryLabel}>Pizzas</Text>
            </TouchableOpacity>

            {/* Category: Burgers */}
            <TouchableOpacity
              style={[
                styles.categoryCard,
                { backgroundColor: selectedCategory === 'hamburguesas' ? '#feebe7' : '#ffffff' },
                selectedCategory === 'hamburguesas' && styles.activeCategoryBorder
              ]}
              onPress={() => setSelectedCategory('hamburguesas')}
            >
              <View style={styles.categoryIconCircle}>
                <MaterialIcons name="fastfood" size={28} color="#ff7e47" />
              </View>
              <Text style={styles.categoryLabel}>Hamburguesas</Text>
            </TouchableOpacity>

            {/* Category: Salads */}
            <TouchableOpacity
              style={[
                styles.categoryCard,
                { backgroundColor: selectedCategory === 'ensaladas' ? '#e7f5e5' : '#ffffff' },
                selectedCategory === 'ensaladas' && styles.activeCategoryBorder
              ]}
              onPress={() => setSelectedCategory('ensaladas')}
            >
              <View style={styles.categoryIconCircle}>
                <MaterialIcons name="eco" size={28} color="#76b947" />
              </View>
              <Text style={styles.categoryLabel}>Ensaladas</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Product List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Lo más pedido</Text>
          <TouchableOpacity onPress={() => router.push('/explore')}>
            <Text style={styles.viewAllText}>Ver Todo</Text>
          </TouchableOpacity>
        </View>

        {/* Products List */}
        {productsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#326b00" />
            <Text style={styles.loadingText}>Cargando delicias...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredProducts}
            renderItem={renderProductCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.productList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <MaterialIcons name="restaurant-menu" size={48} color="#727a68" />
                <Text style={styles.emptyText}>No hay productos en esta categoría.</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff', // surface
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 15,
    paddingBottom: 15,
    backgroundColor: '#f8f9ff',
  },
  userInfo: {
    flexDirection: 'col',
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'Plus Jakarta Sans',
    color: '#101c2c',
  },
  addressSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  addressText: {
    fontSize: 13,
    color: '#7c7c7c',
    marginRight: 4,
  },
  cartBadgeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#76b947', // primary-container
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#76b947',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  badgeContainer: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#ff7e47', // secondary-container (Orange)
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  contentArea: {
    flex: 1,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    backgroundColor: '#f8f9ff', // surface
    paddingTop: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 20,
  },
  searchText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#7c7c7c',
  },
  filterIcon: {
    marginLeft: 8,
  },
  categoryContainer: {
    marginBottom: 20,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryCard: {
    width: 120,
    height: 150,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  activeCategoryBorder: {
    borderWidth: 2,
    borderColor: '#ff7e47',
  },
  categoryIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#253141',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Plus Jakarta Sans',
    color: '#101c2c',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#76b947',
  },
  productList: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 100 : 80,
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 12,
    flexDirection: 'row',
    marginBottom: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardDiscountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#ff7e47',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    zIndex: 1,
  },
  discountText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  productImage: {
    width: 96,
    height: 96,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  productInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
    paddingRight: 20,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101c2c',
    marginBottom: 2,
  },
  productDescription: {
    fontSize: 12,
    color: '#727a68',
    marginBottom: 6,
  },
  productMeta: {
    flexDirection: 'column',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7c7c7c',
  },
  metaDivider: {
    fontSize: 10,
    color: '#c1c9b5',
    marginHorizontal: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#101c2c',
    marginRight: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceSymbol: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ff7e47',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '850',
    fontFamily: 'Plus Jakarta Sans',
    color: '#ff7e47',
  },
  quickAddButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#76b947',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#727a68',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: '#727a68',
    textAlign: 'center',
  },
});
