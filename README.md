# GuauPicsa 🍕📱

GuauPicsa es una aplicación móvil moderna desarrollada con **React Native** y **Expo** (v54.0.0), diseñada específicamente para una pizzería local. El sistema ofrece un flujo completo desde el registro de usuarios hasta el pedido y seguimiento en tiempo real, integrado con servicios de **Firebase**.

---

## 🚀 Características Principales

1. **Autenticación (Firebase Auth):**
   * Registro e Inicio de sesión con correo electrónico y contraseña.
   * Autenticación rápida integrada (incluido soporte de mock/flujo para Registro con Google).
   * Persistencia de sesión nativa mediante `@react-native-async-storage/async-storage`.

2. **Buscador y Menú Categorizado (Grid de 2 Columnas):**
   * Vista de menú completo agrupado por categorías (Pizzas, Hamburguesas, Ensaladas).
   * Tarjetas premium estilizadas de dos columnas, con imágenes circulares y adición rápida.

3. **Detalles del Producto Avanzado:**
   * Diseño inmersivo con cabecera de color verde y plato superpuesto en 3D.
   * Adición interactiva de ingredientes extra (Queso, Tomates, Piña, Tocino) en carrusel horizontal.
   * Distribución y escalas tipográficas de alta fidelidad.

4. **Carrito de Compras y Checkout:**
   * Control dinámico de cantidades y eliminación de ítems.
   * Resumen de pedido con cálculo de subtotal, costo de envío e integración de cupón.

5. **Base de Datos en Tiempo Real (Firebase Realtime Database):**
   * Lectura de catálogo de productos en tiempo real.
   * Registro y almacenamiento histórico del historial de pedidos del cliente.

---

## 🛠️ Configuración del Entorno y Ejecución

Sigue estos pasos para instalar y ejecutar el proyecto localmente:

### 1. Requisitos Previos
* Tener instalado [Node.js](https://nodejs.org/) (versión LTS recomendada).
* Tener instalado el celular con la aplicación **Expo Go** (disponible en Play Store / App Store) para pruebas físicas, o configurado un emulador local de Android/iOS.

### 2. Instalar Dependencias
Clona el repositorio e instala los paquetes necesarios en el directorio raíz del proyecto:
```bash
npm install
```

### 3. Iniciar el Servidor de Desarrollo (Metro)
Ejecuta el comando para arrancar Expo:
```bash
npx expo start
```
O si deseas probar directamente en el navegador:
```bash
npm run web
```

### 4. Probar la Aplicación
* **Celular Físico:** Escanea el código QR mostrado en la terminal utilizando la aplicación **Expo Go** (en Android) o la app de Cámara (en iOS).
* **Emulador:** Presiona `a` para abrir en un emulador de Android o `i` para un simulador de iOS (requiere Xcode/Android Studio).
* **Navegador Web:** Presiona `w` en la terminal para abrir la versión Web.

---

## 📂 Estructura del Proyecto

* `app/` - Enrutamiento basado en archivos (Expo Router v54).
  * `(tabs)/` - Pestañas principales de navegación inferior.
    * `index.tsx` - Pantalla de Inicio / Menú.
    * `explore.tsx` - Buscador / Todo (cuadrícula de 2 columnas).
    * `cart.tsx` - Carrito de compras.
    * `profile.tsx` - Perfil de usuario e historial de pedidos.
  * `detail.tsx` - Pantalla de detalle del producto (ingredientes extra y carrito).
  * `login.tsx` - Pantalla de inicio de sesión.
  * `register.tsx` - Pantalla de registro de usuario nuevo.
  * `context.tsx` - Contexto global de React (estado del carrito, usuarios y Firebase).
  * `firebase.ts` - Configuración e inicialización de Firebase App, Auth y Realtime Database.
* `assets/` - Recursos estáticos e imágenes.
* `components/` - Componentes gráficos reutilizables.
