import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LoadingView } from './src/components/FeedbackStates';

import LoginScreen from './src/screens/LoginScreen';
import QuestoesListScreen from './src/screens/QuestoesListScreen';
import QuestaoDetailScreen from './src/screens/QuestaoDetailScreen';
import QuestaoFormScreen from './src/screens/QuestaoFormScreen';
import FlashcardsScreen from './src/screens/FlashcardsScreen';
import PerfilScreen from './src/screens/PerfilScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1B5E20' },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#1B5E20',
        tabBarInactiveTintColor: '#78909C',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'book-outline';
          if (route.name === 'QuestoesTab') iconName = 'help-circle-outline';
          if (route.name === 'FlashcardsTab') iconName = 'albums-outline';
          if (route.name === 'PerfilTab') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="QuestoesTab"
        component={QuestoesListScreen}
        options={{ title: 'Questões', headerTitle: 'GeoSphere • Questões' }}
      />
      <Tab.Screen
        name="FlashcardsTab"
        component={FlashcardsScreen}
        options={{ title: 'Flashcards', headerTitle: 'GeoSphere • Flashcards' }}
      />
      <Tab.Screen
        name="PerfilTab"
        component={PerfilScreen}
        options={{ title: 'Perfil', headerTitle: 'Minha Conta' }}
      />
    </Tab.Navigator>
  );
}

function Routes() {
  const { signed, loadingSession } = useAuth();

  if (loadingSession) {
    return <LoadingView message="Verificando sessão..." />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1B5E20' },
        headerTintColor: '#FFFFFF',
      }}
    >
      {!signed ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="QuestaoDetail"
            component={QuestaoDetailScreen}
            options={{ title: 'Detalhes da Questão' }}
          />
          <Stack.Screen
            name="QuestaoForm"
            component={QuestaoFormScreen}
            options={{ title: 'Cadastro de Questão' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Routes />
      </NavigationContainer>
    </AuthProvider>
  );
}
