import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { HapticTab } from '@/components/haptic-tab';
import { useApp } from '../context';

export default function TabLayout() {
  const { cart } = useApp();

  // Calculate total number of items in the cart for the badge
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#326b00', // primary green
        tabBarInactiveTintColor: '#727a68', // outline gray
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIconStyle: styles.tabBarIcon,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons 
              name={focused ? 'home' : 'home'} 
              size={26} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explore" // we map explore.tsx as "Buscar" or we can rename it. We can rename search to search, but explore.tsx already exists, we will use it for Search.
        options={{
          title: 'Buscar',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons 
              name={focused ? 'search' : 'search'} 
              size={26} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Pedidos',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons 
              name={focused ? 'shopping-bag' : 'shopping-bag'} 
              size={26} 
              color={color} 
            />
          ),
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
          tabBarBadgeStyle: styles.badge,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons 
              name={focused ? 'person' : 'person'} 
              size={26} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: Platform.OS === 'ios' ? 88 : 65,
    paddingTop: Platform.OS === 'ios' ? 10 : 0,
    paddingBottom: Platform.OS === 'ios' ? 25 : 0,
    borderTopWidth: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 10,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: Platform.OS === 'ios' ? 0 : 6,
  },
  tabBarIcon: {
    marginTop: Platform.OS === 'ios' ? 0 : 6,
  },
  badge: {
    backgroundColor: '#ff7e47', // secondary-container (Orange)
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
    height: 16,
    minWidth: 16,
    borderRadius: 8,
  },
});
