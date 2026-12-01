import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api, extrairMensagemErro } from '../services/api';
import { ErrorView, LoadingView } from '../components/FeedbackStates';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];

export default function QuestaoDetailScreen({ route, navigation }) {
  const { id } = route.params;

  const [questao, setQuestao] = useState(null);
  const [selecionada, setSelecionada] = useState(null);
  const [respondeu, setRespondeu] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarDetalhes = useCallback(async () => {
    try {
      setCarregando(true);
      setErro('');
      const response = await api.get(`/questoes/${id}`);
      const rows = Array.isArray(response.data) ? response.data : [];

      if (rows.length === 0) {
        setErro('Questão não encontrada.');
        setQuestao(null);
        return;
      }

      const primeira = rows[0];
      setQuestao({
        id: Number(primeira.id),
        id_categoria: primeira.id_categoria,
        id_vestibular: primeira.id_vestibular,
        ano: primeira.ano,
        categoria: primeira.categoria || 'Sem categoria',
        vestibular: primeira.vestibular || '',
        pergunta: primeira.pergunta || '',
        comentario: primeira.comentario || 'Sem comentário explicativo cadastrado.',
        alternativas: rows.map((r) => ({
          id_alternativa: r.id_alternativa,
          texto_alternativa: r.texto_alternativa || '',
          correta: Boolean(r.correta),
        })),
      });
      setSelecionada(null);
      setRespondeu(false);
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Erro ao carregar detalhes da questão.'));
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      carregarDetalhes();
    }, [carregarDetalhes])
  );

  function confirmarExclusao() {
    Alert.alert(
      'Excluir questão',
      'Deseja realmente excluir esta questão do banco de dados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/questoes/${id}`);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erro', extrairMensagemErro(error, 'Não foi possível excluir.'));
            }
          },
        },
      ]
    );
  }

  if (carregando) {
    return <LoadingView message="Carregando questão..." />;
  }

  if (erro || !questao) {
    return <ErrorView message={erro || 'Questão indisponível.'} onRetry={carregarDetalhes} />;
  }

  const acertou =
    respondeu &&
    selecionada !== null &&
    questao.alternativas[selecionada]?.correta;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerActions}>
        <View style={styles.badges}>
          <Text style={styles.badgeCat}>{questao.categoria}</Text>
          <Text style={styles.badgeVest}>
            {questao.vestibular}
            {questao.ano ? ` (${questao.ano})` : ''}
          </Text>
        </View>

        <View style={styles.actionIcons}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('QuestaoForm', { questao })}
          >
            <Ionicons name="create-outline" size={20} color="#1565C0" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={confirmarExclusao}>
            <Ionicons name="trash-outline" size={20} color="#C62828" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.pergunta}>{questao.pergunta}</Text>

      <View style={styles.alternativasContainer}>
        {questao.alternativas.map((alt, index) => {
          const isSelected = selecionada === index;
          let cardStyle = styles.altCard;
          if (respondeu) {
            if (alt.correta) cardStyle = [styles.altCard, styles.altCorrect];
            else if (isSelected) cardStyle = [styles.altCard, styles.altWrong];
          } else if (isSelected) {
            cardStyle = [styles.altCard, styles.altSelected];
          }

          return (
            <TouchableOpacity
              key={alt.id_alternativa || index}
              style={cardStyle}
              disabled={respondeu}
              onPress={() => setSelecionada(index)}
            >
              <View style={styles.letraBadge}>
                <Text style={styles.letraText}>{LETRAS[index] || index + 1}</Text>
              </View>
              <Text style={styles.altText}>{alt.texto_alternativa}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {!respondeu ? (
        <TouchableOpacity
          style={[styles.submitBtn, selecionada === null && styles.submitDisabled]}
          disabled={selecionada === null}
          onPress={() => setRespondeu(true)}
        >
          <Text style={styles.submitText}>Confirmar Resposta</Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.feedbackCard, acertou ? styles.feedbackOk : styles.feedbackErr]}>
          <Text style={styles.feedbackTitle}>
            {acertou ? 'Resposta Correta!' : 'Resposta Incorreta'}
          </Text>
          <Text style={styles.feedbackBody}>{questao.comentario}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    flex: 1,
  },
  badgeCat: {
    backgroundColor: '#E8F5E9',
    color: '#1B5E20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    fontSize: 12,
    fontWeight: '700',
  },
  badgeVest: {
    backgroundColor: '#E3F2FD',
    color: '#1565C0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    fontSize: 12,
    fontWeight: '700',
  },
  actionIcons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  pergunta: {
    fontSize: 16,
    lineHeight: 24,
    color: '#263238',
    fontWeight: '600',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  alternativasContainer: {
    gap: 10,
  },
  altCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  altSelected: {
    borderColor: '#1B5E20',
    backgroundColor: '#F1F8E9',
  },
  altCorrect: {
    borderColor: '#2E7D32',
    backgroundColor: '#E8F5E9',
  },
  altWrong: {
    borderColor: '#C62828',
    backgroundColor: '#FFEBEE',
  },
  letraBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ECEFF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letraText: {
    fontWeight: '700',
    color: '#37474F',
    fontSize: 13,
  },
  altText: {
    flex: 1,
    fontSize: 14,
    color: '#263238',
    lineHeight: 20,
  },
  submitBtn: {
    marginTop: 20,
    backgroundColor: '#1B5E20',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  feedbackCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  feedbackOk: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
  },
  feedbackErr: {
    backgroundColor: '#FFEBEE',
    borderColor: '#EF5350',
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 6,
  },
  feedbackBody: {
    fontSize: 14,
    color: '#37474F',
    lineHeight: 20,
  },
});
