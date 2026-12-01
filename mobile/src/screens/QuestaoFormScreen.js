import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api, extrairMensagemErro } from '../services/api';
import { ErrorView, LoadingView } from '../components/FeedbackStates';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];

export default function QuestaoFormScreen({ route, navigation }) {
  const questaoEdicao = route.params?.questao || null;
  const modoEdicao = Boolean(questaoEdicao);

  const [categorias, setCategorias] = useState([]);
  const [vestibulares, setVestibulares] = useState([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroOpcoes, setErroOpcoes] = useState('');

  const [idCategoria, setIdCategoria] = useState(questaoEdicao?.id_categoria || null);
  const [idVestibular, setIdVestibular] = useState(questaoEdicao?.id_vestibular || null);
  const [ano, setAno] = useState(questaoEdicao?.ano ? String(questaoEdicao.ano) : '');
  const [pergunta, setPergunta] = useState(questaoEdicao?.pergunta || '');
  const [comentario, setComentario] = useState(questaoEdicao?.comentario || '');
  const [alternativas, setAlternativas] = useState(() => {
    if (questaoEdicao?.alternativas?.length) {
      return questaoEdicao.alternativas.map((a) => ({
        texto_alternativa: a.texto_alternativa,
        correta: Boolean(a.correta),
      }));
    }
    return [
      { texto_alternativa: '', correta: true },
      { texto_alternativa: '', correta: false },
      { texto_alternativa: '', correta: false },
      { texto_alternativa: '', correta: false },
    ];
  });

  const [erroValidacao, setErroValidacao] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregarOpcoes() {
    try {
      setCarregandoOpcoes(true);
      setErroOpcoes('');
      const [resCat, resVest] = await Promise.all([
        api.get('/categorias'),
        api.get('/vestibulares'),
      ]);
      const cats = Array.isArray(resCat.data) ? resCat.data : [];
      const vests = Array.isArray(resVest.data) ? resVest.data : [];
      setCategorias(cats);
      setVestibulares(vests);

      if (!idCategoria && cats.length > 0) setIdCategoria(cats[0].id);
      if (!idVestibular && vests.length > 0) setIdVestibular(vests[0].id);
    } catch (error) {
      setErroOpcoes(extrairMensagemErro(error, 'Não foi possível carregar categorias e vestibulares.'));
    } finally {
      setCarregandoOpcoes(false);
    }
  }

  useEffect(() => {
    navigation.setOptions({
      title: modoEdicao ? 'Editar Questão' : 'Nova Questão',
    });
    carregarOpcoes();
  }, []);

  function atualizarTextoAlternativa(index, texto) {
    setAlternativas((prev) =>
      prev.map((alt, i) => (i === index ? { ...alt, texto_alternativa: texto } : alt))
    );
  }

  function marcarCorreta(index) {
    setAlternativas((prev) =>
      prev.map((alt, i) => ({ ...alt, correta: i === index }))
    );
  }

  function validarFormulario() {
    if (!idCategoria) return 'Selecione uma categoria.';
    if (!idVestibular) return 'Selecione um vestibular.';
    if (ano.trim()) {
      const anoNum = Number(ano.trim());
      if (Number.isNaN(anoNum) || anoNum < 1980 || anoNum > 2100) {
        return 'Informe um ano válido entre 1980 e 2100.';
      }
    }
    if (pergunta.trim().length < 10) {
      return 'O enunciado da pergunta deve ter pelo menos 10 caracteres.';
    }
    const preenchidas = alternativas.filter((a) => a.texto_alternativa.trim().length > 0);
    if (preenchidas.length < 2) {
      return 'Preencha pelo menos 2 alternativas.';
    }
    const temCorretaPreenchida = preenchidas.some((a) => a.correta);
    if (!temCorretaPreenchida) {
      return 'Marque uma alternativa preenchida como correta.';
    }
    return null;
  }

  async function handleSalvar() {
    setErroValidacao('');
    const erro = validarFormulario();
    if (erro) {
      setErroValidacao(erro);
      return;
    }

    const payload = {
      id_categoria: idCategoria,
      id_vestibular: idVestibular,
      ano: ano.trim() ? Number(ano.trim()) : null,
      pergunta: pergunta.trim(),
      comentario: comentario.trim() || null,
      alternativas: alternativas
        .filter((a) => a.texto_alternativa.trim().length > 0)
        .map((a) => ({
          texto_alternativa: a.texto_alternativa.trim(),
          correta: a.correta,
        })),
    };

    try {
      setSalvando(true);
      if (modoEdicao) {
        await api.put(`/questoes/${questaoEdicao.id}`, payload);
        Alert.alert('Sucesso', 'Questão atualizada com sucesso!');
      } else {
        await api.post('/questoes', payload);
        Alert.alert('Sucesso', 'Questão cadastrada com sucesso!');
      }
      navigation.goBack();
    } catch (error) {
      setErroValidacao(extrairMensagemErro(error, 'Erro ao salvar questão.'));
    } finally {
      setSalvando(false);
    }
  }

  if (carregandoOpcoes) {
    return <LoadingView message="Carregando formulário..." />;
  }

  if (erroOpcoes) {
    return <ErrorView message={erroOpcoes} onRetry={carregarOpcoes} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {erroValidacao ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color="#C62828" />
          <Text style={styles.errorText}>{erroValidacao}</Text>
        </View>
      ) : null}

      <Text style={styles.label}>Categoria *</Text>
      <View style={styles.chipRow}>
        {categorias.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, idCategoria === cat.id && styles.chipActive]}
            onPress={() => setIdCategoria(cat.id)}
          >
            <Text style={[styles.chipText, idCategoria === cat.id && styles.chipTextActive]}>
              {cat.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Vestibular *</Text>
      <View style={styles.chipRow}>
        {vestibulares.map((vest) => (
          <TouchableOpacity
            key={vest.id}
            style={[styles.chip, idVestibular === vest.id && styles.chipActive]}
            onPress={() => setIdVestibular(vest.id)}
          >
            <Text style={[styles.chipText, idVestibular === vest.id && styles.chipTextActive]}>
              {vest.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Ano (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: 2024"
        keyboardType="numeric"
        maxLength={4}
        value={ano}
        onChangeText={setAno}
      />

      <Text style={styles.label}>Enunciado da Questão *</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Digite o enunciado completo (mínimo 10 caracteres)..."
        multiline
        numberOfLines={4}
        value={pergunta}
        onChangeText={setPergunta}
      />

      <Text style={styles.label}>Alternativas * (toque no círculo para marcar a correta)</Text>
      {alternativas.map((alt, index) => (
        <View key={index} style={styles.altRow}>
          <TouchableOpacity
            style={styles.radioBtn}
            onPress={() => marcarCorreta(index)}
          >
            <Ionicons
              name={alt.correta ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={alt.correta ? '#1B5E20' : '#90A4AE'}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.altInput}
            placeholder={`Alternativa ${LETRAS[index] || index + 1}`}
            value={alt.texto_alternativa}
            onChangeText={(txt) => atualizarTextoAlternativa(index, txt)}
          />
        </View>
      ))}

      <Text style={styles.label}>Comentário Explicativo (opcional)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Explique por que a alternativa correta está certa..."
        multiline
        numberOfLines={3}
        value={comentario}
        onChangeText={setComentario}
      />

      <TouchableOpacity
        style={[styles.saveBtn, salvando && styles.saveBtnDisabled]}
        onPress={handleSalvar}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveBtnText}>
            {modoEdicao ? 'Salvar Alterações' : 'Cadastrar Questão'}
          </Text>
        )}
      </TouchableOpacity>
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
    paddingBottom: 36,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#C62828',
    fontSize: 13,
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#37474F',
    marginTop: 12,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CFD8DC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipActive: {
    backgroundColor: '#1B5E20',
    borderColor: '#1B5E20',
  },
  chipText: {
    fontSize: 13,
    color: '#37474F',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#263238',
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  altRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  radioBtn: {
    padding: 4,
  },
  altInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#263238',
  },
  saveBtn: {
    marginTop: 22,
    backgroundColor: '#1B5E20',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
});
