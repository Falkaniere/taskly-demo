import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { FlatList } from 'react-native';
import { TaskCard } from '../components/cards/TaskCard.fixed';
import { useAuthStore } from '../store/auth';
import { MOCK_TASKS } from '../data/tasks';
import { Task } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// TaskListScreen — versão SEM os 3 erros (branch: fix/performance)
//
// ERRO #1 CORRIGIDO — FlatList no lugar de ScrollView + .map()
//   Apenas os itens visíveis existem como views nativas.
//   A Main Thread mantém ~10 itens na memória, não 30.
//
// ERRO #2 CORRIGIDO — Memoização completa (trio)
//   - filteredTasks e pendingCount: useMemo com deps mínimas
//   - handlePress e handleComplete: useCallback com referências estáveis
//   - TaskCard: memo() funciona porque as funções agora têm
//     referência estável graças ao useCallback no pai
//
// ERRO #3 CORRIGIDO — Seletores no Zustand
//   Cada campo subscrito de forma independente.
//   Se token mudar, apenas os componentes que usam token re-renderizam.
// ─────────────────────────────────────────────────────────────────────────────

export function TaskListScreen() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [search, setSearch] = useState('');

  // ✅ ERRO #3 CORRIGIDO: seletor específico
  // Esta tela só re-renderiza quando user mudar
  // Se token ou isLoading mudarem → sem re-render aqui
  const user = useAuthStore((s) => s.user);

  // ✅ ERRO #2 CORRIGIDO: useMemo com deps mínimas
  // Só recalcula quando tasks ou search mudarem
  const filteredTasks = useMemo(
    () => tasks.filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.assignedTo.toLowerCase().includes(search.toLowerCase())
    ),
    [tasks, search]
  );

  // ✅ Só recalcula quando filteredTasks mudar
  const pendingCount = useMemo(
    () => filteredTasks.filter((t) => !t.completed).length,
    [filteredTasks]
  );

  // ✅ ERRO #2 CORRIGIDO: useCallback
  // handlePress tem referência estável — memo() do TaskCard funciona
  const handlePress = useCallback((id: string) => {
    console.log('Abrir tarefa:', id);
  }, []);

  // ✅ useCallback com setTasks funcional (não precisa de deps)
  const handleComplete = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: true } : t))
    );
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Olá, {user?.name} 👋</Text>
        <Text style={styles.subtitle}>
          {pendingCount} {pendingCount === 1 ? 'tarefa pendente' : 'tarefas pendentes'}
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Buscar por título ou responsável..."
        placeholderTextColor="#64748B"
        value={search}
        onChangeText={setSearch}
      />

      {/* ✅ ERRO #1 CORRIGIDO: FlatList com virtualização
          Apenas os itens visíveis existem como views nativas.
          Ao scrollar, células são recicladas. */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={handlePress}      // ✅ referência estável
            onComplete={handleComplete} // ✅ referência estável
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        // Para listas com altura fixa conhecida, adicione:
        // getItemLayout={(_, index) => ({
        //   length: ITEM_HEIGHT,
        //   offset: ITEM_HEIGHT * index,
        //   index,
        // })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  greeting: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
  },
  search: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    color: '#F8FAFC',
    fontSize: 14,
  },
  list: {
    paddingBottom: 32,
  },
});
