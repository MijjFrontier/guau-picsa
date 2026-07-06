import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Product } from '../context';

type SubNavTab = 'todo' | 'populares' | 'cercanos' | 'valorados';

export default function ExploreScreen() {
  const { products, addToCart } = useApp();
  const [activeTab, setActiveTab] = useState<SubNavTab>('todo');
  const router = useRouter();

  // Filtrar productos por categoría
  const pizzas = products.filter((p) => p.category === 'pizzas');
  const hamburguesas = products.filter((p) => p.category === 'hamburguesas');

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/detail',
      params: { id: product.id },
    });
  };

  const handleAddQuickly = (product: Product) => {
    addToCart(product, 1, []);
  };

  const renderProductCard = (product: Product) => {
    return (
      <TouchableOpacity
        key={product.id}
        style={styles.card}
        onPress={() => handleProductPress(product)}
        activeOpacity={0.9}
      >
        <Image source={{ uri: product.image }} style={styles.cardImage} contentFit="cover" />

        <Text style={styles.cardName}>{product.name}</Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {product.description}
        </Text>

        <Text style={styles.cardPrice}>S/ {product.price.toFixed(2)}</Text>

        <TouchableOpacity
          style={styles.plusButton}
          onPress={() => handleAddQuickly(product)}
        >
          <MaterialIcons name="add" size={18} color="#ffffff" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Área verde del encabezado */}
      <View style={styles.header}>
        <SafeAreaView style={styles.headerSafe}>
          {/* Barra superior (Menú, Ubicación, Perfil) */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.headerIconBtn}>
              <MaterialIcons name="menu" size={24} color="#ffffff" />
            </TouchableOpacity>
            
            <View style={styles.locationContainer}>
              <Text style={styles.locationText}>Calle Elm 96 - 79</Text>
            </View>

            <TouchableOpacity style={styles.headerIconBtn}>
              <MaterialIcons name="person" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Pestañas de subnavegación */}
          <View style={styles.subNavBar}>
            {/* Pestaña: Todo */}
            <TouchableOpacity 
              style={styles.subNavTab}
              onPress={() => setActiveTab('todo')}
            >
              <Text style={[styles.subNavText, activeTab === 'todo' && styles.subNavTextActive]}>Todo</Text>
              {activeTab === 'todo' && <View style={styles.dotIndicator} />}
            </TouchableOpacity>

            {/* Pestaña: Populares */}
            <TouchableOpacity 
              style={styles.subNavTab}
              onPress={() => setActiveTab('populares')}
            >
              <Text style={[styles.subNavText, activeTab === 'populares' && styles.subNavTextActive]}>Populares</Text>
              {activeTab === 'populares' && <View style={styles.dotIndicator} />}
            </TouchableOpacity>

            {/* Pestaña: Cercanos */}
            <TouchableOpacity 
              style={styles.subNavTab}
              onPress={() => setActiveTab('cercanos')}
            >
              <Text style={[styles.subNavText, activeTab === 'cercanos' && styles.subNavTextActive]}>Cercanos</Text>
              {activeTab === 'cercanos' && <View style={styles.dotIndicator} />}
            </TouchableOpacity>

            {/* Pestaña: Mejor valorados */}
            <TouchableOpacity 
              style={styles.subNavTab}
              onPress={() => setActiveTab('valorados')}
            >
              <Text style={[styles.subNavText, activeTab === 'valorados' && styles.subNavTextActive]}>Mejor valorados</Text>
              {activeTab === 'valorados' && <View style={styles.dotIndicator} />}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Panel de contenido superpuesto principal */}
      <View style={styles.sheet}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {/* Sección: Pizzas */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pizza</Text>
              <TouchableOpacity>
                <Text style={styles.verTodoText}>Ver todo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              {pizzas.map((pizza) => renderProductCard(pizza))}
            </View>
          </View>

          {/* Sección: Hamburguesas */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Hamburguesas</Text>
              <TouchableOpacity>
                <Text style={styles.verTodoText}>Ver todo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              {hamburguesas.map((burger) => renderProductCard(burger))}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#76b947', // contenedor primario (verde)
    height: Platform.OS === 'ios' ? 180 : 150,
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
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    height: 56,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  subNavBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  subNavTab: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  subNavText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  subNavTextActive: {
    color: '#ffffff',
  },
  dotIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ffffff',
    marginTop: 4,
  },
  sheet: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
    paddingTop: 10,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 120 : 90,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '750',
    fontFamily: 'Plus Jakarta Sans',
    color: '#101c2c',
  },
  verTodoText: {
    fontSize: 13,
    color: '#7c7c7c',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    width: '47.5%',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(193, 201, 181, 0.3)',
    padding: 12,
    alignItems: 'center',
    position: 'relative',
    marginBottom: 4,
  },
  cardImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101c2c',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 10,
    color: '#727a68',
    textAlign: 'center',
    lineHeight: 13,
    height: 26, // fijar altura para evitar discrepancias de tamaño
    marginBottom: 8,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: '#101c2c',
    textAlign: 'center',
  },
  plusButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#76b947',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
