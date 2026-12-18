import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { Tabs, Stack } from '../types';
import { green, cream } from '../components';
import { useAppSelector, remaining } from '../store';
import { Search, Favorites } from '../screens/Catalog';
import Shopping from '../screens/Shopping';
import Details from '../screens/Details';
const Tab = createBottomTabNavigator<Tabs>();
const Root = createNativeStackNavigator<Stack>();
const icons = { Search: 'search', Shopping: 'basket-outline', Favorites: 'heart-outline' } as const;
function Home() {
  const count = useAppSelector(remaining);
  return <Tab.Navigator screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: green, tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} /> })}>
    <Tab.Screen name="Search" component={Search} options={{ title: 'Рецепты' }} />
    <Tab.Screen name="Shopping" component={Shopping} options={{ title: 'Покупки', tabBarBadge: count || undefined }} />
    <Tab.Screen name="Favorites" component={Favorites} options={{ title: 'Избранное' }} />
  </Tab.Navigator>;
}
export default function Navigation() {
  return <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: cream, primary: green } }}>
    <Root.Navigator screenOptions={{ headerTintColor: green, headerStyle: { backgroundColor: cream }, headerShadowVisible: false }}>
      <Root.Screen name="Home" component={Home} options={{ headerShown: false }} />
      <Root.Screen name="Details" component={Details} options={({ route }) => ({ headerBackTitle: 'Назад', title: route.params.title })} />
    </Root.Navigator></NavigationContainer>;
}
