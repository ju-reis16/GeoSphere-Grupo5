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

function agruparQuestoes(rows) {
  const mapa = new Map();
  (Array.isArray(rows) ? rows : []).forEach((row) => {
    const id = Number(row.id);
    if (!mapa.has(id)) {
      mapa.set(id, {
        id,
        id_categoria: row.id_categoria,
        id_vestibular: row.id_vestibular,
        ano: row.ano,
        categoria: row.categoria || 'Sem categoria',
        vestibular: row.vestibular || '',
        pergunta: row.pergunta || '',
        comentario: row.comentario || '',
        alternativas: [],
      });
    }
    mapa.get(id).alternativas.push({
      id_alternativa: row.id_alternativa,
      texto_alternativa: row.texto_alternativa || '',
      correta: Boolean(row.correta),
    });
  });
  return Array.from(mapa.values());
}

export default function QuestoesListScreen({ navigation }) {
  const [questoes, setQuestoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregarQuestoes = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCarregando(true);
      setErro('');
      const response = await api.get('/questoes-vestibulares');
      setQuestoes(agruparQuestoes(response.data));
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar as questões.'));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarQuestoes(questoes.length > 0);
    }, [carregarQuestoes, questoes.length])
  );

  const filtradas = questoes.filter((q) => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return true;
    return (
      q.pergunta.toLowerCase().includes(termo) ||
      q.categoria.toLowerCase().includes(termo) ||
      q.vestibular.toLowerCase().includes(termo)
    );
  });

  if (carregando && questoes.length === 0) {
    return <LoadingView message="Buscando questões na nuvem..." />;
  }

  if (erro && questoes.length === 0) {
    return <ErrorView message={erro} onRetry={() => carregarQuestoes(false)} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#78909C" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por tema, vestibular ou palavra..."
            placeholderTextColor="#90A4AE"
            value={busca}
            onChangeText={setBusca}
          />
          {busca ? (
            <TouchableOpacity onPress={() => setBusca('')}>
              <Ionicons name="close-circle" size={18} color="#90A4AE" />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('QuestaoForm', { questao: null })}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {erro ? (
        <TouchableOpacity style={styles.inlineError} onPress={() => carregarQuestoes(false)}>
          <Text style={styles.inlineErrorText}>{erro} Toque para tentar novamente.</Text>
        </TouchableOpacity>
      ) : null}

      <FlatList
        data={filtradas}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={filtradas.length === 0 ? styles.emptyContainer : styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregarQuestoes(true);
            }}
            colors={['#1B5E20']}
          />
        }
        ListEmptyComponent={
          <EmptyView
            title="Nenhuma questão encontrada"
            subtitle="Tente outro termo de busca ou cadastre uma nova questão."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('QuestaoDetail', { id: item.id })}
          >
            <View style={styles.badgeRow}>
              <View style={styles.badgeCat}>
                <Text style={styles.badgeCatText}>{item.categoria}</Text>
              </View>
              <View style={styles.badgeVest}>
                <Text style={styles.badgeVestText}>
                  {item.vestibular}
                  {item.ano ? ` • ${item.ano}` : ''}
                </Text>
              </View>
            </View>

            <Text style={styles.pergunta} numberOfLines={3}>
              {item.pergunta}
            </Text>

            <View style={styles.cardFooter}>
              <Text style={styles.altCount}>
                {item.alternativas.length} alternativas
              </Text>
              <View style={styles.detailLink}>
                <Text style={styles.detailLinkText}>Responder</Text>
                <Ionicons name="chevron-forward" size={16} color="#1B5E20" />
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#263238',
  },
  addButton: {
    backgroundColor: '#1B5E20',
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineError: {
    backgroundColor: '#FFEBEE',
    padding: 10,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 8,
  },
  inlineErrorText: {
    color: '#C62828',
    fontSize: 13,
    textAlign: 'center',
  },
  listContent: {
    padding: 14,
    gap: 12,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  badgeCat: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeCatText: {
    color: '#1B5E20',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeVest: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeVestText: {
    color: '#1565C0',
    fontSize: 12,
    fontWeight: '700',
  },
  pergunta: {
    fontSize: 15,
    color: '#263238',
    lineHeight: 22,
    fontWeight: '500',
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  altCount: {
    fontSize: 12,
    color: '#78909C',
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailLinkText: {
    color: '#1B5E20',
    fontWeight: '700',
    fontSize: 13,
  },
});
