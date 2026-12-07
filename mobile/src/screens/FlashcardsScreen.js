import React, { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api, extrairMensagemErro } from '../services/api';
import { EmptyView, ErrorView, LoadingView } from '../components/FeedbackStates';

export default function FlashcardsScreen() {
  const [flashcards, setFlashcards] = useState([]);
  const [busca, setBusca] = useState('');
  const [viradoId, setViradoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregarFlashcards = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCarregando(true);
      setErro('');
      const response = await api.get('/view-flashcards');
      setFlashcards(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar os flashcards.'));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarFlashcards(flashcards.length > 0);
    }, [carregarFlashcards, flashcards.length])
  );

  const flashcardsFiltrados = flashcards.filter((card) => {
    if (!filtro || !busca) return true;

    const termo = busca.toLowerCase();

    if (filtro === "categoria") {
        return (card.categoria || "").toLowerCase().includes(termo);
    }

    if (filtro === "palavra") {
        return (
            (card.pergunta || "").toLowerCase().includes(termo) ||
            (card.resposta || "").toLowerCase().includes(termo)
        );
    }

    return true;
});

  if (carregando && flashcards.length === 0) {
    return <LoadingView message="Carregando flashcards..." />;
  }

  if (erro && flashcards.length === 0) {
    return <ErrorView message={erro} onRetry={() => carregarFlashcards(false)} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#78909C" />
        <TextInput
          style={styles.searchInput}
          placeholder="Filtrar flashcards por tema ou palavra..."
          placeholderTextColor="#90A4AE"
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <FlatList
        data={filtrados}
        keyExtractor={(item, index) => String(item.id || index)}
        contentContainerStyle={filtrados.length === 0 ? styles.emptyContainer : styles.list}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregarFlashcards(true);
            }}
            colors={['#1B5E20']}
          />
        }
        ListEmptyComponent={
          <EmptyView
            title="Nenhum flashcard encontrado"
            subtitle="Tente limpar o filtro ou aguarde novos conteúdos."
          />
        }
        renderItem={({ item, index }) => {
          const cardKey = item.id || index;
          const aberto = viradoId === cardKey;

          return (
            <TouchableOpacity
              style={[styles.card, aberto && styles.cardAberto]}
              onPress={() => setViradoId(aberto ? null : cardKey)}
              activeOpacity={0.85}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.categoria}>{item.nome || 'Geografia'}</Text>
                <Text style={styles.dica}>{aberto ? 'Resposta' : 'Toque para virar'}</Text>
              </View>
              <Text style={styles.texto}>
                {aberto ? item.resposta : item.pergunta}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#263238',
  },
  list: {
    padding: 14,
    gap: 12,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#1B5E20',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardAberto: {
    backgroundColor: '#E8F5E9',
    borderLeftColor: '#1565C0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoria: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1B5E20',
    textTransform: 'uppercase',
  },
  dica: {
    fontSize: 11,
    color: '#78909C',
  },
  texto: {
    fontSize: 15,
    color: '#263238',
    lineHeight: 22,
    fontWeight: '500',
  },
});
