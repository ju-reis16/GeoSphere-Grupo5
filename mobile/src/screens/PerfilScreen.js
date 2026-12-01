import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../services/api';

export default function PerfilScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Ionicons name="person-circle-outline" size={64} color="#1B5E20" />
        <Text style={styles.email}>{user?.email || 'Usuário autenticado'}</Text>
        <Text style={styles.role}>Perfil: {user?.role || 'admin'}</Text>
        <Text style={styles.api}>API conectada: {API_BASE_URL}</Text>

        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  email: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: '#263238',
  },
  role: {
    marginTop: 4,
    fontSize: 13,
    color: '#546E7A',
  },
  api: {
    marginTop: 12,
    fontSize: 12,
    color: '#78909C',
    textAlign: 'center',
  },
  logoutBtn: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#C62828',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
