import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, CartItem } from '../context';

export default function CartScreen() {
  const { cart, updateCartItemQuantity, removeFromCart, submitOrder, user } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // Calcular precios
  const subtotal = cart.reduce((sum, item) => {
    const extrasCost = item.extras.reduce((s, e) => s + e.price, 0);
    return sum + (item.product.price + extrasCost) * item.quantity;
  }, 0);

  const deliveryCost = cart.length > 0 ? 5.00 : 0.00;
  const total = subtotal + deliveryCost;

  const handleConfirmOrder = async () => {
    if (!user) {
      Alert.alert('Inicia sesión', 'Debes iniciar sesión para confirmar tu pedido.');
      router.push('/login');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega deliciosos productos a tu carrito primero.');
      return;
    }

    setIsSubmitting(true);
    const success = await submitOrder();
    setIsSubmitting(false);

    if (success) {
      Alert.alert(
        '¡Pedido Confirmado! 🍕',
        'Tu orden ha sido registrada con éxito y ya se está preparando.',
        [{ text: 'Aceptar', onPress: () => router.push('/(tabs)') }]
      );
    } else {
      Alert.alert('Error', 'Hubo un problema al registrar tu pedido. Por favor inténtalo de nuevo.');
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    const extrasCost = item.extras.reduce((s, e) => s + e.price, 0);
    const itemTotal = (item.product.price + extrasCost) * item.quantity;

    return (
      <View style={styles.cartItem}>
        <Image source={{ uri: item.product.image }} style={styles.itemImage} contentFit="cover" />

        <View style={styles.itemDetails}>
          <Text style={styles.itemName}>{item.product.name}</Text>
          
          {item.extras.length > 0 ? (
            <Text style={styles.itemExtras}>
              {item.extras.map((e) => `+ ${e.name}`).join(', ')}
            </Text>
          ) : (
            <Text style={styles.itemExtras}>Sin ingredientes extra</Text>
          )}

          <Text style={styles.itemTotal}>S/ {itemTotal.toFixed(2)}</Text>
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => removeFromCart(item.cartItemId)}
          >
            <MaterialIcons name="delete-outline" size={18} color="#ba1a1a" />
          </TouchableOpacity>

          <View style={styles.counter}>
            <TouchableOpacity 
              style={styles.counterBtn}
              onPress={() => updateCartItemQuantity(item.cartItemId, item.quantity - 1)}
            >
              <MaterialIcons name="remove" size={16} color="#101c2c" />
            </TouchableOpacity>
            
            <Text style={styles.counterVal}>{item.quantity}</Text>
            
            <TouchableOpacity 
              style={styles.counterBtn}
              onPress={() => updateCartItemQuantity(item.cartItemId, item.quantity + 1)}
            >
              <MaterialIcons name="add" size={16} color="#101c2c" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Área verde del encabezado */}
      <View style={styles.greenHeader}>
        <SafeAreaView style={styles.headerSafe}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Mi Carrito</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* Panel de contenido superpuesto blanco */}
      <View style={styles.sheet}>
        <FlatList
          data={cart}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.cartItemId}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="shopping-cart-checkout" size={72} color="#c1c9b5" />
            <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
            <Text style={styles.emptySubtitle}>
              Agrega productos de nuestra pizzería para comenzar tu orden.
            </Text>
            <TouchableOpacity 
              style={styles.browseBtn}
              onPress={() => router.push('/(tabs)')}
            >
              <Text style={styles.browseBtnText}>Ver el menú</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Área de resumen de compra (Checkout) */}
      {cart.length > 0 && (
        <View style={styles.summaryContainer}>
          {/* Código de promoción ficticio */}
          <TouchableOpacity style={styles.promoButton}>
            <MaterialIcons name="confirmation-number" size={20} color="#76b947" />
            <Text style={styles.promoText}>Agregar código de promoción</Text>
            <MaterialIcons name="chevron-right" size={20} color="#727a68" />
          </TouchableOpacity>

          {/* Cálculos de precios */}
          <View style={styles.calcContainer}>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Subtotal</Text>
              <Text style={styles.calcValue}>S/ {subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Costo de Envío</Text>
              <Text style={styles.calcValue}>S/ {deliveryCost.toFixed(2)}</Text>
            </View>
            <View style={[styles.calcRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>S/ {total.toFixed(2)}</Text>
            </View>
          </View>

          {/* Botón de acción */}
          <TouchableOpacity 
            style={styles.confirmBtn} 
            onPress={handleConfirmOrder}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <MaterialIcons name="local-pizza" size={22} color="#ffffff" style={styles.btnIcon} />
                <Text style={styles.confirmBtnText}>Confirmar Pedido</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  greenHeader: {
    backgroundColor: '#76b947',
    height: Platform.OS === 'ios' ? 140 : 110,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerSafe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    height: 56,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Plus Jakarta Sans',
    color: '#ffffff',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
    paddingTop: 10,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 250, // Espacio para el bloque de checkout
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
    alignItems: 'center',
  },
  itemImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101c2c',
    marginBottom: 2,
  },
  itemExtras: {
    fontSize: 11,
    color: '#727a68',
    marginBottom: 6,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '750',
    color: '#ff7e47',
  },
  rightActions: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 72,
  },
  deleteButton: {
    padding: 4,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6eeff',
    borderRadius: 8,
    paddingHorizontal: 4,
    height: 32,
  },
  counterBtn: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#101c2c',
    paddingHorizontal: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#101c2c',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#727a68',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
    lineHeight: 18,
  },
  browseBtn: {
    backgroundColor: '#76b947',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 24,
  },
  browseBtnText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  summaryContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 88 : 70, // Alinear exactamente sobre las pestañas inferiores
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 10,
  },
  promoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9ff',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16,
  },
  promoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    color: '#101c2c',
    fontWeight: '600',
  },
  calcContainer: {
    marginBottom: 16,
    gap: 8,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  calcLabel: {
    fontSize: 13,
    color: '#727a68',
  },
  calcValue: {
    fontSize: 13,
    color: '#101c2c',
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(193, 201, 181, 0.3)',
    paddingTop: 10,
    marginTop: 2,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101c2c',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '850',
    color: '#ff7e47',
    fontFamily: 'Plus Jakarta Sans',
  },
  confirmBtn: {
    backgroundColor: '#ff7e47', // contenedor secundario (naranja)
    borderRadius: 16,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ff7e47',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 4,
  },
  btnIcon: {
    marginRight: 8,
  },
  confirmBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
