import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, onValue, set, push } from 'firebase/database';
import { auth, database } from './firebase';

export interface ExtraItem {
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: 'pizzas' | 'hamburguesas' | 'ensaladas';
}

export interface CartItem {
  cartItemId: string; // ID único para esta entrada del carrito (id del producto + hash de extras)
  product: Product;
  quantity: number;
  extras: ExtraItem[];
}

export interface Order {
  id?: string;
  items: {
    name: string;
    price: number;
    quantity: number;
    extras: ExtraItem[];
  }[];
  total: number;
  createdAt: string;
  status: 'pendiente' | 'preparando' | 'en camino' | 'entregado';
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, extras: ExtraItem[]) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  products: Product[];
  productsLoading: boolean;
  submitOrder: () => Promise<boolean>;
  orders: Order[];
  ordersLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Escuchar el estado de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Escuchar los productos de Realtime Database e insertar si está vacío
  useEffect(() => {
    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convertir el diccionario de objetos a un array
        const productList: Product[] = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setProducts(productList);
        setProductsLoading(false);
      } else {
        // Auto-poblar si la base de datos está vacía
        seedDatabase();
      }
    });

    return () => unsubscribe();
  }, []);

  // Escuchar los pedidos del usuario
  useEffect(() => {
    if (!user) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const ordersRef = ref(database, `orders/${user.uid}`);
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList: Order[] = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(orderList);
      } else {
        setOrders([]);
      }
      setOrdersLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Asistente de poblamiento para pre-llenar la base de datos
  const seedDatabase = async () => {
    const initialProducts: Record<string, Omit<Product, 'id'>> = {
      pizza_antonio: {
        name: 'Pizza Antonio',
        price: 2.99,
        description: 'Deliciosa pizza artesanal con jamón, tocino, miel de maple, cebolla caramelizada, queso mozzarella y salsa pomodoro.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-5zep1zjciNNU__0AXHVxai_rfUeAqt8tBtxP02WH9qZ1D27hKa3q1C1BKta8R9mj8Zy0OMnDtZZrikCXstQf92BgE7dl7nkFcoHehiRXvivpylZUOTjZxa5rn5suXV980JH1ohUF82OfdyVc9a8szQS_RJ-bkfLZv3tgxONQAjf78JSGWNmSFXVLti3xdKzn7uXkqmMelux2Ogb2C5fP86q3S3C_T9fFjtPPY_s6bhGREaKBhkYLX6SXh-rOmu0DALzgBIzUOXSr',
        category: 'pizzas'
      },
      pizza_mario: {
        name: 'Pizza Mario',
        price: 3.99,
        description: 'Pizza premium cargada con champiñones frescos, tomates cherry, albahaca y una base especial de tres quesos.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-5zep1zjciNNU__0AXHVxai_rfUeAqt8tBtxP02WH9qZ1D27hKa3q1C1BKta8R9mj8Zy0OMnDtZZrikCXstQf92BgE7dl7nkFcoHehiRXvivpylZUOTjZxa5rn5suXV980JH1ohUF82OfdyVc9a8szQS_RJ-bkfLZv3tgxONQAjf78JSGWNmSFXVLti3xdKzn7uXkqmMelux2Ogb2C5fP86q3S3C_T9fFjtPPY_s6bhGREaKBhkYLX6SXh-rOmu0DALzgBIzUOXSr',
        category: 'pizzas'
      },
      burger_pollo: {
        name: 'Hamburguesa de Pollo',
        price: 2.99,
        description: 'Pechuga de pollo crujiente empanizada al estilo de la casa, lechuga fresca, tomate y salsa tártara.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBjdYiIizm0oR75NSpBF9ws5PbW2UeTDH9nD-vNNxwzzxcq8Bei4pmzBT-ajKDFafHPTrFylarE5FaUNFHNDzRuvkYh0tfdZjpNXbbxj9wNtdas3JJbXA0_7DG-AlrXfh5qQC7OyUOzHXJ20TuhwotWQ5vVdu2ifAHC1Q-N1V_Jbvw8VmuV5865Z6zcTxMDFZ9ftoNSgczTm5k5lq5HgFVoT3T1gK_7zGQyTKdJyBguBMqlJxMhvDIq3yNqv7xOio0WejPHDMTEHGFD',
        category: 'hamburguesas'
      },
      burger_queso: {
        name: 'Hamburguesa de Queso',
        price: 3.50,
        description: 'Carne de res seleccionada a la parrilla, doble queso cheddar derretido, pepinillos y salsa de tomate especial.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBjdYiIizm0oR75NSpBF9ws5PbW2UeTDH9nD-vNNxwzzxcq8Bei4pmzBT-ajKDFafHPTrFylarE5FaUNFHNDzRuvkYh0tfdZjpNXbbxj9wNtdas3JJbXA0_7DG-AlrXfh5qQC7OyUOzHXJ20TuhwotWQ5vVdu2ifAHC1Q-N1V_Jbvw8VmuV5865Z6zcTxMDFZ9ftoNSgczTm5k5lq5HgFVoT3T1gK_7zGQyTKdJyBguBMqlJxMhvDIq3yNqv7xOio0WejPHDMTEHGFD',
        category: 'hamburguesas'
      },
      ensalada_cesar: {
        name: 'Ensalada César',
        price: 3.99,
        description: 'Lechuga romana fresca, crutones de ajo crujientes, queso parmesano rallado y el clásico aderezo César.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDvTapr_WW8_50ZAzZ9zhem7y1-ZHKDmu0iTuMo_XlCRk_oloZWxrS9oy9xjYElv_Np2cwfTWvUUmQyZMATFcOpygwtuXZLS6drdpviyFIEhwprFBXuBdoSxNNHVPy4xvlNr3IaUSNjL5Hq1cYjNxCcFHx0xJZV45CefXqquDDstOpFyF_1zBDIY1tEWLNhsk1POQsxviWMgmxezNjPHWcMqck6E8LbiN9QCk36pDegwrjtRQD4SbTtU7UevOAYQWujeaNIfXw48k1S',
        category: 'ensaladas'
      }
    };

    try {
      await set(ref(database, 'products'), initialProducts);
      console.log('Database successfully seeded with menu items.');
    } catch (e) {
      console.error('Failed to seed database:', e);
    }
  };

  // Operaciones del carrito
  const addToCart = (product: Product, quantity: number, extras: ExtraItem[]) => {
    // Generar una clave de elemento única basada en el ID del producto y los extras seleccionados
    const extrasHash = extras
      .map((e) => `${e.name}-${e.price}`)
      .sort()
      .join('|');
    const cartItemId = `${product.id}_${extrasHash}`;

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex((item) => item.cartItemId === cartItemId);
      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += quantity;
        return newCart;
      }
      return [...prevCart, { cartItemId, product, quantity, extras }];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateCartItemQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  // Enviar pedido a Firebase Realtime Database
  const submitOrder = async (): Promise<boolean> => {
    if (!user || cart.length === 0) return false;

    const itemsTotal = cart.reduce((sum, item) => {
      const extrasCost = item.extras.reduce((s, e) => s + e.price, 0);
      return sum + (item.product.price + extrasCost) * item.quantity;
    }, 0);

    const deliveryCost = 5.00; // Costo de envío de S/ 5.00
    const totalOrderCost = itemsTotal + deliveryCost;

    const orderData = {
      items: cart.map((item) => ({
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        extras: item.extras,
      })),
      total: parseFloat(totalOrderCost.toFixed(2)),
      createdAt: new Date().toISOString(),
      status: 'pendiente',
    };

    try {
      const userOrdersRef = ref(database, `orders/${user.uid}`);
      const newOrderRef = push(userOrdersRef);
      await set(newOrderRef, orderData);
      clearCart();
      return true;
    } catch (e) {
      console.error('Error submitting order:', e);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        products,
        productsLoading,
        submitOrder,
        orders,
        ordersLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
