import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  AsyncStorage,
  SafeAreaView,
  Linking,
  Dimensions,
  ActivityIndicator,
  FlatList,
  TextInput,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();
const { width } = Dimensions.get('window');

// Cores do app
const colors = {
  primary: '#6366f1',
  primaryLight: '#e0e7ff',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  background: '#f9fafb',
  surface: '#ffffff',
  text: '#1f2937',
  textSecondary: '#6b7280',
  border: '#e5e7eb',
};

// ============ SCREEN: HOME (Início) ============
function HomeScreen({ onMedicationLog, medicationToday, symptoms, onSymptomLog }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Suporte para gerenciar vozes</Text>
        <Text style={styles.headerSubtitle}>
          Ferramentas de coping + lembretes. Consulte um médico se intensificar.
        </Text>
      </View>

      {/* Card: Medicação */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💊 Você tomou sua medicação hoje?</Text>
        <TouchableOpacity
          style={[
            styles.button,
            medicationToday && styles.buttonSuccess,
          ]}
          onPress={() => onMedicationLog(!medicationToday)}
        >
          <Text
            style={[
              styles.buttonText,
              medicationToday && styles.buttonTextSuccess,
            ]}
          >
            {medicationToday ? '✓ Sim, tomei' : 'Marcar como tomada'}
          </Text>
        </TouchableOpacity>
        {medicationToday && (
          <Text style={styles.successText}>
            Excelente! Medicação tomada hoje.
          </Text>
        )}
      </View>

      {/* Card: Intensidade das vozes */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎙️ Vozes neste momento</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.buttonSmall, styles.buttonGreen]}
            onPress={() => onSymptomLog('Leve')}
          >
            <Text style={styles.buttonTextSmall}>🟢 Leve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.buttonSmall, styles.buttonAmber]}
            onPress={() => onSymptomLog('Moderada')}
          >
            <Text style={styles.buttonTextSmall}>🟡 Moderada</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.buttonSmall, styles.buttonRed]}
            onPress={() => onSymptomLog('Intensa')}
          >
            <Text style={styles.buttonTextSmall}>🔴 Intensa</Text>
          </TouchableOpacity>
        </View>
        {symptoms.length > 0 && (
          <Text style={styles.statsText}>
            Últimas: {symptoms.slice(0, 3).map(s => s.severity).join(', ')}
          </Text>
        )}
      </View>

      {/* Card: Resumo do dia */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Resumo do dia</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{symptoms.length}</Text>
            <Text style={styles.statLabel}>Vozes registradas</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{medicationToday ? 1 : 0}</Text>
            <Text style={styles.statLabel}>Medicação</Text>
          </View>
        </View>
      </View>

      {/* Card: Dica do dia */}
      <View style={[styles.card, styles.cardInfo]}>
        <Text style={[styles.cardTitle, { color: colors.info }]}>💡 Dica do dia</Text>
        <Text style={styles.tipText}>
          As vozes podem diminuir com prática de técnicas de coping consistentes. Tente usar uma técnica diferente a cada episódio para encontrar o que funciona melhor para você.
        </Text>
      </View>
    </ScrollView>
  );
}

// ============ SCREEN: COPING TECHNIQUES ============
function CopingScreen({ onTechniqueUse, copingLog }) {
  const copingTechniques = [
    {
      id: 'reality_check',
      title: 'Teste de realidade',
      description: 'Pergunte: Outros ouvem? Posso tocar?',
      fullDescription:
        'Questione a realidade das vozes. Pergunte a si mesmo: "Outras pessoas ouvem isso? Posso tocar isso? Há evidência concreta?" Esta é uma técnica cognitiva poderosa.',
      icon: '✓',
    },
    {
      id: 'ignore_voices',
      title: 'Ignorar propositalmente',
      description: 'Mude atenção para atividades reais.',
      fullDescription:
        'Dirija sua atenção completamente para algo real. Converse com alguém, assista um vídeo, leia - qualquer coisa que demande foco mental.',
      icon: '🎵',
    },
    {
      id: 'grounding',
      title: 'Técnica 5-4-3-2-1',
      description: '5 coisas que vê, 4 que toca, 3 que ouve...',
      fullDescription:
        'Liste: 5 coisas que você VÊ, 4 que você TOCA, 3 que você OUVE, 2 que você CHEIRA, 1 que você SENTE. Isso ancora você no presente.',
      icon: '👁️',
    },
    {
      id: 'talk_back',
      title: 'Responda às vozes',
      description: 'Diga em voz alta: "Você não é real".',
      fullDescription:
        'Fale em voz alta com as vozes. Diga coisas como "Você não é real", "Vou ignorá-lo", "Você não tem poder sobre mim". Isso reduz o impacto psicológico.',
      icon: '🗣️',
    },
    {
      id: 'physical',
      title: 'Atividade física',
      description: 'Caminhe, estique-se, dance ou faça exercício.',
      fullDescription:
        'O movimento físico redireciona a energia e interrompe padrões de pensamento. Mesmo uma caminhada de 5 minutos pode ajudar significativamente.',
      icon: '🏃',
    },
    {
      id: 'social',
      title: 'Conexão social',
      description: 'Converse com alguém de confiança.',
      fullDescription:
        'O contato humano é curativo. Ligues para um amigo, junte-se a um grupo, ou simplesmente converse com alguém. A solidão intensifica as vozes.',
      icon: '👥',
    },
    {
      id: 'journal',
      title: 'Escrever',
      description: 'Anote o que as vozes dizem.',
      fullDescription:
        'Escrever externaliza os pensamentos. Isso cria distância entre você e as vozes, ajudando você a ganharperspectiva e identificar padrões.',
      icon: '📝',
    },
    {
      id: 'breathing',
      title: 'Respiração calma',
      description: 'Inspire/segure/expire por 4 segundos.',
      fullDescription:
        'Inspire por 4, segure por 4, expire por 4. Repita 5-10 vezes. A respiração profunda acalma o sistema nervoso.',
      icon: '🫁',
    },
  ];

  const [selectedTech, setSelectedTech] = useState(null);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Técnicas de Coping</Text>
        <Text style={styles.headerSubtitle}>
          Use quando sentir as vozes se intensificarem
        </Text>
      </View>

      {selectedTech ? (
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedTech(null)}
          >
            <Text style={styles.backButtonText}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.detailTitle}>{selectedTech.title}</Text>
          <Text style={styles.detailDescription}>{selectedTech.fullDescription}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              onTechniqueUse(selectedTech);
              Alert.alert('Sucesso', `Técnica "${selectedTech.title}" registrada!`);
              setSelectedTech(null);
            }}
          >
            <Text style={styles.buttonText}>Usar esta técnica agora</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.techniqueGrid}>
            {copingTechniques.map(tech => (
              <TouchableOpacity
                key={tech.id}
                style={styles.techniqueCard}
                onPress={() => setSelectedTech(tech)}
              >
                <Text style={styles.techniqueIcon}>{tech.icon}</Text>
                <Text style={styles.techniqueName}>{tech.title}</Text>
                <Text style={styles.techniqueDesc}>{tech.description}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {copingLog.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📋 Últimas técnicas usadas</Text>
              {copingLog.slice(0, 5).map(log => (
                <View key={log.id} style={styles.logItem}>
                  <Text style={styles.logTechnique}>{log.technique}</Text>
                  <Text style={styles.logTime}>{log.time}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

// ============ SCREEN: TRACKING ============
function TrackingScreen({ symptoms, copingLog }) {
  const [filterType, setFilterType] = useState('all');

  const getSymptomStats = () => {
    if (symptoms.length === 0) return null;
    const counts = { Leve: 0, Moderada: 0, Intensa: 0 };
    symptoms.forEach(s => counts[s.severity]++);
    return counts;
  };

  const stats = getSymptomStats();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rastreamento</Text>
        <Text style={styles.headerSubtitle}>
          Visualize padrões e progresso
        </Text>
      </View>

      {/* Estatísticas do dia */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Hoje</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{copingLog.length}</Text>
            <Text style={styles.statName}>Técnicas usadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{symptoms.length}</Text>
            <Text style={styles.statName}>Vozes registradas</Text>
          </View>
        </View>
      </View>

      {/* Distribuição de intensidade */}
      {stats && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎙️ Distribuição das vozes</Text>
          <View style={styles.distributionContainer}>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { width: `${(stats.Leve / symptoms.length) * 100}%`, backgroundColor: colors.success }]} />
              <Text style={styles.distributionLabel}>Leve: {stats.Leve}</Text>
            </View>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { width: `${(stats.Moderada / symptoms.length) * 100}%`, backgroundColor: colors.warning }]} />
              <Text style={styles.distributionLabel}>Moderada: {stats.Moderada}</Text>
            </View>
            <View style={styles.distributionItem}>
              <View style={[styles.distributionBar, { width: `${(stats.Intensa / symptoms.length) * 100}%`, backgroundColor: colors.danger }]} />
              <Text style={styles.distributionLabel}>Intensa: {stats.Intensa}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Histórico de vozes */}
      {symptoms.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📋 Histórico de vozes</Text>
          {symptoms.map(symptom => (
            <View key={symptom.id} style={styles.historyItem}>
              <View style={styles.historyItemLeft}>
                <Text
                  style={[
                    styles.historySeverity,
                    symptom.severity === 'Leve' && { color: colors.success },
                    symptom.severity === 'Moderada' && { color: colors.warning },
                    symptom.severity === 'Intensa' && { color: colors.danger },
                  ]}
                >
                  {symptom.severity === 'Leve' && '🟢'}
                  {symptom.severity === 'Moderada' && '🟡'}
                  {symptom.severity === 'Intensa' && '🔴'}
                  {' '}{symptom.severity}
                </Text>
              </View>
              <Text style={styles.historyTime}>{symptom.time}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Estado vazio */}
      {symptoms.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📊</Text>
          <Text style={styles.emptyStateText}>Nenhum registro ainda</Text>
          <Text style={styles.emptyStateSubtext}>
            Comece registrando a intensidade das vozes na aba Início
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

// ============ SCREEN: RESOURCES ============
function ResourcesScreen() {
  const handleCall = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recursos</Text>
        <Text style={styles.headerSubtitle}>
          Apoio, informações e ajuda
        </Text>
      </View>

      {/* Card: Emergência */}
      <View style={[styles.card, styles.emergencyCard]}>
        <Text style={styles.emergencyTitle}>🚨 Emergência</Text>
        <Text style={styles.emergencyText}>
          Se você ou alguém próximo está em risco imediato, procure ajuda agora.
        </Text>
        <TouchableOpacity
          style={styles.emergencyButton}
          onPress={() => handleCall('188')}
        >
          <Text style={styles.emergencyButtonText}>📞 CVV: 188</Text>
        </TouchableOpacity>
        <Text style={styles.emergencySmall}>Ligação gratuita 24/7</Text>
      </View>

      {/* Card: Dicas importantes */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💡 Dicas importantes</Text>
        <View style={styles.tipsList}>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Mantenha consultas regulares com seu psiquiatra</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Tome a medicação conforme prescrito</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Durma bem e evite álcool/drogas</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Procure padrões: quando as vozes pioram?</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Cultive relacionamentos de apoio</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>✓</Text>
            <Text style={styles.tipContent}>Evite isolamento social</Text>
          </View>
        </View>
      </View>

      {/* Card: Informações sobre esquizofrenia */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📚 Saiba mais</Text>
        <Text style={styles.infoText}>
          <Text style={styles.infoLabel}>O que é esquizofrenia:</Text>
          {'\n'}Esquizofrenia é uma condição médica que afeta como o cérebro processa informações. Vozes são sintomas reais, não "problemas mentais" ou fraqueza pessoal.
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.infoLabel}>Recuperação é possível:</Text>
          {'\n'}Com medicação adequada, terapia e suporte, muitas pessoas com esquizofrenia levam vidas plenas e significativas.
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.infoLabel}>Você não está sozinho:</Text>
          {'\n'}Cerca de 20 milhões de pessoas têm esquizofrenia no mundo. Existem comunidades de apoio e recursos disponíveis.
        </Text>
      </View>

      {/* Card: Apoio comunitário */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🤝 Conexão e comunidade</Text>
        <Text style={styles.communityText}>
          Grupos de apoio conectam você com outras pessoas que entendem. Procure por:
        </Text>
        <View style={styles.communityList}>
          <Text style={styles.communityItem}>• Grupos locais de saúde mental</Text>
          <Text style={styles.communityItem}>• Comunidades online de apoio</Text>
          <Text style={styles.communityItem}>• Programas de reabilitação psicossocial</Text>
          <Text style={styles.communityItem}>• Organizações de defesa dos direitos</Text>
        </View>
      </View>

      {/* Card: Aviso legal */}
      <View style={[styles.card, styles.disclaimerCard]}>
        <Text style={styles.disclaimerTitle}>⚠️ Aviso importante</Text>
        <Text style={styles.disclaimerText}>
          Este aplicativo é uma ferramenta de suporte e NÃO substitui cuidados profissionais. Sempre consulte com um médico psiquiatra ou profissional de saúde mental qualificado. Em caso de emergência, procure o pronto-socorro mais próximo.
        </Text>
      </View>
    </ScrollView>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [symptoms, setSymptoms] = useState([]);
  const [copingLog, setCopingLog] = useState([]);
  const [medicationToday, setMedicationToday] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    checkIfNewDay();
  }, []);

  const loadData = async () => {
    try {
      const symptomsData = await AsyncStorage.getItem('symptoms');
      const copingData = await AsyncStorage.getItem('copingLog');
      const medData = await AsyncStorage.getItem('medicationToday');
      const dateData = await AsyncStorage.getItem('lastDate');

      if (symptomsData) setSymptoms(JSON.parse(symptomsData));
      if (copingData) setCopingLog(JSON.parse(copingData));
      if (medData) setMedicationToday(JSON.parse(medData));

      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setLoading(false);
    }
  };

  const checkIfNewDay = async () => {
    try {
      const lastDate = await AsyncStorage.getItem('lastDate');
      const today = new Date().toDateString();

      if (lastDate !== today) {
        await AsyncStorage.setItem('lastDate', today);
        setMedicationToday(false);
        setSymptoms([]);
        setCopingLog([]);
      }
    } catch (error) {
      console.error('Erro ao verificar dia:', error);
    }
  };

  const saveData = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
    }
  };

  const handleSymptomLog = (severity) => {
    const newSymptom = {
      time: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      severity,
      id: Date.now(),
    };
    const updatedSymptoms = [newSymptom, ...symptoms];
    setSymptoms(updatedSymptoms);
    saveData('symptoms', updatedSymptoms);
  };

  const handleTechniqueUse = (technique) => {
    const newLog = {
      time: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      technique: technique.title,
      id: Date.now(),
    };
    const updatedLog = [newLog, ...copingLog];
    setCopingLog(updatedLog);
    saveData('copingLog', updatedLog);
  };

  const handleMedicationLog = (value) => {
    setMedicationToday(value);
    saveData('medicationToday', value);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({ color }) => {
            let icon = '⚙️';
            if (route.name === 'Home') icon = '🏠';
            if (route.name === 'Coping') icon = '🎯';
            if (route.name === 'Tracking') icon = '📊';
            if (route.name === 'Resources') icon = '📚';
            return <Text style={{ fontSize: 20 }}>{icon}</Text>;
          },
        })}
      >
        <Tab.Screen
          name="Home"
          options={{ tabBarLabel: 'Início' }}
        >
          {() => (
            <SafeAreaView style={styles.safeArea}>
              <HomeScreen
                onMedicationLog={handleMedicationLog}
                medicationToday={medicationToday}
                symptoms={symptoms}
                onSymptomLog={handleSymptomLog}
              />
            </SafeAreaView>
          )}
        </Tab.Screen>

        <Tab.Screen
          name="Coping"
          options={{ tabBarLabel: 'Técnicas' }}
        >
          {() => (
            <SafeAreaView style={styles.safeArea}>
              <CopingScreen
                onTechniqueUse={handleTechniqueUse}
                copingLog={copingLog}
              />
            </SafeAreaView>
          )}
        </Tab.Screen>

        <Tab.Screen
          name="Tracking"
          options={{ tabBarLabel: 'Rastreamento' }}
        >
          {() => (
            <SafeAreaView style={styles.safeArea}>
              <TrackingScreen symptoms={symptoms} copingLog={copingLog} />
            </SafeAreaView>
          )}
        </Tab.Screen>

        <Tab.Screen
          name="Resources"
          options={{ tabBarLabel: 'Recursos' }}
        >
          {() => (
            <SafeAreaView style={styles.safeArea}>
              <ResourcesScreen />
            </SafeAreaView>
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// ============ STYLES ============
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  cardInfo: {
    backgroundColor: '#f0f9ff',
    borderColor: colors.info,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonSuccess: {
    backgroundColor: colors.success,
  },
  buttonTextSuccess: {
    color: '#fff',
  },
  successText: {
    marginTop: 8,
    color: colors.success,
    fontSize: 13,
    fontWeight: '500',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  buttonSmall: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonGreen: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: colors.success,
  },
  buttonAmber: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: colors.warning,
  },
  buttonRed: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  buttonTextSmall: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  statsText: {
    marginTop: 12,
    fontSize: 12,
    color: colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  tipText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  techniqueGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  techniqueCard: {
    width: (width - 52) / 2,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  techniqueIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  techniqueName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  techniqueDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  backButton: {
    marginBottom: 16,
    paddingVertical: 8,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  detailDescription: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
    marginBottom: 16,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logTechnique: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  logTime: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  statName: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  distributionContainer: {
    gap: 12,
  },
  distributionItem: {
    gap: 8,
  },
  distributionBar: {
    height: 8,
    borderRadius: 4,
  },
  distributionLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyItemLeft: {
    flex: 1,
  },
  historySeverity: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyTime: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  emptyState: {
    marginTop: 40,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  emergencyCard: {
    backgroundColor: '#fef2f2',
    borderColor: colors.danger,
    borderWidth: 2,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.danger,
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 14,
    color: colors.danger,
    marginBottom: 12,
    lineHeight: 20,
  },
  emergencyButton: {
    backgroundColor: colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emergencySmall: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  tipBullet: {
    fontSize: 16,
    color: colors.success,
    fontWeight: '700',
    marginTop: 2,
  },
  tipContent: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  infoText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  infoLabel: {
    fontWeight: '600',
    color: colors.text,
  },
  communityText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
    lineHeight: 20,
  },
  communityList: {
    gap: 8,
  },
  communityItem: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 20,
  },
  disclaimerCard: {
    backgroundColor: '#fffbeb',
    borderColor: colors.warning,
    marginBottom: 20,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.warning,
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 20,
  },
  tabBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 5,
    paddingTop: 5,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
});
