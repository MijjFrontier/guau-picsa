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
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, ExtraItem } from './context';

interface VisualExtra extends ExtraItem {
  image: string;
}

const AVAILABLE_EXTRAS: VisualExtra[] = [
  { 
    name: 'Queso', 
    price: 0.80, 
    image: 'https://images.unsplash.com/photo-1486299267070-83823f5448dd?w=100&auto=format&fit=crop&q=60' 
  },
  { 
    name: 'Tomates', 
    price: 0.50, 
    image: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=100&auto=format&fit=crop&q=60' 
  },
  { 
    name: 'Piña', 
    price: 0.60, 
    image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=100&auto=format&fit=crop&q=60' 
  },
  { 
    name: 'Tocino', 
    price: 1.20, 
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=100&auto=format&fit=crop&q=60' 
  },
];

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, addToCart } = useApp();
  const router = useRouter();

  const product = products.find((p) => p.id === id);

  const [quantity, setQuantity] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<ExtraItem[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);

  if (!product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={48} color="#ba1a1a" />
        <Text style={styles.errorText}>Producto no encontrado</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Volver</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const toggleExtra = (extra: ExtraItem) => {
    setSelectedExtras((prev) => {
      const exists = prev.find((e) => e.name === extra.name);
      if (exists) {
        return prev.filter((e) => e.name !== extra.name);
      }
      return [...prev, extra];
    });
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedExtras);
    Alert.alert('Éxito', `${product.name} agregado al carrito!`, [
      { text: 'Aceptar', onPress: () => router.back() }
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Área de encabezado verde principal */}
      <View style={styles.greenHeader}>
        <SafeAreaView style={styles.headerSafe}>
          {/* Navegación superior */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.navBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.navBtn, styles.favoriteCircle]} 
              onPress={() => setIsFavorite(!isFavorite)}
            >
              <MaterialIcons 
                name="favorite" 
                size={22} 
                color={isFavorite ? '#ff7e47' : '#ffffff'} 
              />
            </TouchableOpacity>
          </View>

          {/* Información de encabezado de producto dentro del área verde */}
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{product.name}</Text>
            <Text style={styles.headerPrice}>S/ {product.price.toFixed(2)}</Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Panel de contenido superpuesto principal */}
      <View style={styles.sheet}>
        {/* Imagen de producto superpuesta */}
        <View style={styles.imageOverlayContainer}>
          <Image source={{ uri: product.image }} style={styles.mainImage} contentFit="cover" />
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {/* Título de producto repetido al centro */}
          <Text style={styles.bodyProductTitle}>{product.name}</Text>

          {/* Ingredientes / Descripción */}
          <Text style={styles.descriptionText}>{product.description}</Text>

          {/* Título de extras */}
          <Text style={styles.extrasTitle}>Añadir ingredientes extra</Text>

          {/* Lista horizontal de extras */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.extrasScroll}
          >
            {AVAILABLE_EXTRAS.map((extra) => {
              const isSelected = selectedExtras.some((e) => e.name === extra.name);
              return (
                <TouchableOpacity
                  key={extra.name}
                  style={[styles.extraCard, isSelected && styles.extraCardSelected]}
                  onPress={() => toggleExtra(extra)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri: extra.image }} style={styles.extraImage} />
                  <Text style={[styles.extraName, isSelected && styles.extraNameSelected]}>
                    {extra.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Botón de acción Añadir al carrito */}
          <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
            <MaterialIcons name="shopping-bag" size={22} color="#ffffff" style={styles.btnIcon} />
            <Text style={styles.addToCartBtnText}>Añadir al carrito</Text>
          </TouchableOpacity>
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
  greenHeader: {
    backgroundColor: '#76b947', // contenedor primario (verde)
    height: Platform.OS === 'ios' ? 350 : 330,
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
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteCircle: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  headerInfo: {
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32, // increased from 28
    fontWeight: '800',
    fontFamily: 'Plus Jakarta Sans',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 6,
  },
  headerPrice: {
    fontSize: 36, // increased from 32
    fontWeight: '850',
    fontFamily: 'Plus Jakarta Sans',
    color: '#ffffff',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
    position: 'relative',
  },
  imageOverlayContainer: {
    position: 'absolute',
    top: -100,
    left: '50%',
    marginLeft: -100, // mitad del ancho (200)
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#ffffff',
    padding: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
    zIndex: 10,
  },
  mainImage: {
    width: '100%',
    height: '100%',
    borderRadius: 92,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 135, // incrementado para dejar un espacio libre debajo de la pizza circular
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  bodyProductTitle: {
    fontSize: 28, // incrementado de 24
    fontWeight: '800',
    fontFamily: 'Plus Jakarta Sans',
    color: '#101c2c',
    textAlign: 'center',
    marginBottom: 32, // incrementado de 20 para dar más espacio
  },
  descriptionText: {
    fontSize: 16, // incrementado de 14
    color: '#727a68',
    textAlign: 'center',
    lineHeight: 24, // incrementado de 22
    paddingHorizontal: 16,
    marginBottom: 48, // incrementado de 32 para dar más espacio
  },
  extrasTitle: {
    fontSize: 20, // incrementado de 17
    fontWeight: '700',
    color: '#101c2c',
    textAlign: 'center',
    marginBottom: 24, // incrementado de 20 para dar más espacio
    fontFamily: 'Plus Jakarta Sans',
  },
  extrasScroll: {
    paddingHorizontal: 10,
    paddingBottom: 4,
    marginBottom: 55, // incrementado de 45 para dar más espacio
    gap: 12,
  },
  extraCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6eeff',
    borderRadius: 24,
    paddingLeft: 8,
    paddingRight: 16,
    height: 48,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  extraCardSelected: {
    borderColor: '#ff7e47',
    backgroundColor: '#feebe7',
  },
  extraImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  extraName: {
    fontSize: 14, // incrementado de 13
    fontWeight: '600',
    color: '#101c2c',
    marginLeft: 8,
  },
  extraNameSelected: {
    color: '#ff7e47',
  },
  addToCartBtn: {
    backgroundColor: '#ff7e47', // contenedor secundario (naranja)
    width: '90%',
    height: 56,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ff7e47',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  btnIcon: {
    marginRight: 8,
  },
  addToCartBtnText: {
    color: '#ffffff',
    fontSize: 18, // incrementado de 16
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9ff',
  },
  errorText: {
    fontSize: 16,
    color: '#101c2c',
    marginVertical: 16,
    fontWeight: '600',
  },
  backBtn: {
    backgroundColor: '#76b947',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  backBtnText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
