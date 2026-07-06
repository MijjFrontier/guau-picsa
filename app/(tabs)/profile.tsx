import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Order } from '../context';
import { auth } from '../firebase';

export default function ProfileScreen() {
  const { user, orders, ordersLoading } = useApp();
  const [showOrders, setShowOrders] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut(auth);
            // El contexto disparará automáticamente la redirección al login
          } catch (e) {
            Alert.alert('Error', 'No se pudo cerrar la sesión.');
          }
        },
      },
    ]);
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrderCard = ({ item }: { item: Order }) => {
    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View style={styles.orderMeta}>
            <Text style={styles.orderId}>Orden #{item.id?.substring(1, 6).toUpperCase()}</Text>
            <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
          </View>
          <View style={[styles.statusBadge, styles[`statusBadge_${item.status}`]]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.orderItems}>
          {item.items.map((prod, idx) => (
            <Text key={idx} style={styles.orderItemRow}>
              • {prod.quantity}x {prod.name} (S/ {prod.price.toFixed(2)})
              {prod.extras && prod.extras.length > 0 && ` [Extras: ${prod.extras.map(e => e.name).join(', ')}]`}
            </Text>
          ))}
        </View>

        <View style={styles.orderFooter}>
          <Text style={styles.orderTotalLabel}>Monto Total:</Text>
          <Text style={styles.orderTotalValue}>S/ {item.total.toFixed(2)}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Área del encabezado (Fondo verde) */}
      <View style={styles.header}>
        <SafeAreaView style={styles.headerSafe}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Mi Perfil</Text>
            <TouchableOpacity style={styles.headerBtn}>
              <MaterialIcons name="settings" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Detalles del perfil */}
          <View style={styles.profileDetails}>
            <View style={styles.avatarBorder}>
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDoTFWmbIyz0N6bU1ZB0eI7PVfPkeP2SncdRgJDJPCh1WvrLEFz83YDTksMfl-EkpuhJl1Y_lPQysaxdbVhbVOpnO9fcm2Hto52oAerLZcGCVUCxb-m8WjLKbLyXzru0_u-qGfsdugnTtYqb8JIIXLujMh9lJrftFAWt7b3CSl8DPf52hAQ_607c4lzNAe6yVwFN_NlbawaaaS4m8-68czPzcTqWjf0rVlHrRNHy5j030H7kavWw4X3V5SjClWgxlrQCkfZ7ZWTGAtH',
                }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            </View>
            <Text style={styles.usernameText}>{user?.displayName || 'Cliente GuauPicsa'}</Text>
            <Text style={styles.userEmailText}>{user?.email}</Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Panel de contenido principal */}
      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.sheetScroll} showsVerticalScrollIndicator={false}>
          {showOrders ? (
            /* Vista del historial de pedidos */
            <View style={styles.ordersSection}>
              <View style={styles.sectionHeader}>
                <TouchableOpacity style={styles.backToMenuRow} onPress={() => setShowOrders(false)}>
                  <MaterialIcons name="chevron-left" size={24} color="#326b00" />
                  <Text style={styles.backToMenuText}>Volver a Opciones</Text>
                </TouchableOpacity>
                <Text style={styles.sectionTitle}>Historial de Pedidos</Text>
              </View>

              {ordersLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#326b00" />
                  <Text style={styles.loadingText}>Cargando pedidos...</Text>
                </View>
              ) : orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="receipt-long" size={48} color="#c1c9b5" />
                  <Text style={styles.emptyText}>Aún no tienes pedidos registrados.</Text>
                </View>
              ) : (
                <FlatList
                  data={orders}
                  renderItem={renderOrderCard}
                  keyExtractor={(item) => item.id || ''}
                  scrollEnabled={false} // Anidado dentro de ScrollView
                />
              )}
            </View>
          ) : (
            /* Lista de opciones */
            <View style={styles.optionsList}>
              {/* Opción: Mis Pedidos */}
              <TouchableOpacity style={styles.optionItem} onPress={() => setShowOrders(true)}>
                <View style={styles.optionLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name="receipt-long" size={20} color="#326b00" />
                  </View>
                  <Text style={styles.optionLabel}>Mis Pedidos</Text>
                </View>
                <View style={styles.optionRight}>
                  {orders.length > 0 && (
                    <View style={styles.ordersCountBadge}>
                      <Text style={styles.ordersCountText}>{orders.length}</Text>
                    </View>
                  )}
                  <MaterialIcons name="chevron-right" size={20} color="#727a68" />
                </View>
              </TouchableOpacity>

              {/* Opción: Direcciones de Entrega */}
              <TouchableOpacity style={styles.optionItem}>
                <View style={styles.optionLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name="location-on" size={20} color="#326b00" />
                  </View>
                  <Text style={styles.optionLabel}>Direcciones de Entrega</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#727a68" />
              </TouchableOpacity>

              {/* Opción: Métodos de Pago */}
              <TouchableOpacity style={styles.optionItem}>
                <View style={styles.optionLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name="credit-card" size={20} color="#326b00" />
                  </View>
                  <Text style={styles.optionLabel}>Métodos de Pago</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#727a68" />
              </TouchableOpacity>

              {/* Opción: Cupones */}
              <TouchableOpacity style={styles.optionItem}>
                <View style={styles.optionLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name="confirmation-number" size={20} color="#326b00" />
                  </View>
                  <Text style={styles.optionLabel}>Cupones</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#727a68" />
              </TouchableOpacity>

              {/* Opción: Configuración */}
              <TouchableOpacity style={styles.optionItem}>
                <View style={styles.optionLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name="settings" size={20} color="#326b00" />
                  </View>
                  <Text style={styles.optionLabel}>Configuración</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#727a68" />
              </TouchableOpacity>
            </View>
          )}

          {/* Botón de Cerrar Sesión */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color="#ba1a1a" style={styles.logoutIcon} />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff',
  },
  header: {
    backgroundColor: '#76b947', // contenedor primario
    height: Platform.OS === 'ios' ? 290 : 270,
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
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Plus Jakarta Sans',
    color: '#ffffff',
  },
  profileDetails: {
    alignItems: 'center',
    marginTop: 10,
  },
  avatarBorder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: '#ffffff',
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 41,
  },
  usernameText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: 'Plus Jakarta Sans',
    marginTop: 8,
  },
  userEmailText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  sheet: {
    flex: 1,
    backgroundColor: '#ffffff', // contenedor blanco
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
  },
  sheetScroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 120 : 90,
  },
  optionsList: {
    marginBottom: 24,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e6eeff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#101c2c',
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ordersCountBadge: {
    backgroundColor: '#ff7e47',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ordersCountText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '750',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(186, 26, 26, 0.08)',
    borderRadius: 16,
    height: 56,
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.15)',
  },
  logoutIcon: {
    marginRight: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ba1a1a',
  },
  ordersSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  backToMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -8,
    marginBottom: 12,
  },
  backToMenuText: {
    fontSize: 14,
    color: '#326b00',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#101c2c',
    fontFamily: 'Plus Jakarta Sans',
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(193, 201, 181, 0.2)',
    paddingBottom: 10,
    marginBottom: 10,
  },
  orderMeta: {
    flexDirection: 'column',
  },
  orderId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101c2c',
  },
  orderDate: {
    fontSize: 11,
    color: '#727a68',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadge_pendiente: {
    backgroundColor: '#fef5d6',
  },
  statusBadge_preparando: {
    backgroundColor: '#e6eeff',
  },
  statusBadge_entregado: {
    backgroundColor: '#e7f5e5',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#253141',
  },
  orderItems: {
    marginBottom: 10,
  },
  orderItemRow: {
    fontSize: 12,
    color: '#101c2c',
    lineHeight: 18,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(193, 201, 181, 0.2)',
    paddingTop: 10,
  },
  orderTotalLabel: {
    fontSize: 12,
    color: '#727a68',
  },
  orderTotalValue: {
    fontSize: 15,
    fontWeight: '750',
    color: '#ff7e47',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: '#727a68',
  },
  emptyContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#727a68',
    marginTop: 10,
  },
});
