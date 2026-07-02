import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { TaskCard } from '../components/cards/TaskCard';
import { useAuthStore } from '../store/auth';
import { MOCK_TASKS } from '../data/tasks';
import { Task } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// TaskListScreen — versão COM os 3 erros (branch: main)
//
// ERRO #1 — ScrollView + .map()
//   Todos os 30 TaskCards são criados como views nativas de uma vez.
//   A Main Thread precisa alocar e manter todos na memória,
//   mesmo os que estão fora da tela.
//   → Abra o Xcode Instruments ou o Hermes profiler e observe o uso de memória.
//
// ERRO #2 — Sem memoização
//   filteredTasks e pendingCount são recalculados em todo render.
//   As funções handlePress e handleComplete são criadas como objetos
//   novos a cada render, quebrando qualquer memo() que o TaskCard
//   pudesse ter.
//   → Abra o React DevTools Profiler e grave uma digitação na busca.
//   Observe todos os 30 TaskCards acendendo a cada tecla.
//
// ERRO #3 — useAuthStore() sem seletor
//   Consome o store inteiro. Qualquer mudança em qualquer campo
//   (user, token, isLoading) re-renderiza esta tela inteira.
//   → Chame useAuthStore.getState().setLoading(true) no console
//   e observe a tela re-renderizar mesmo sem dados visuais mudando.
// ─────────────────────────────────────────────────────────────────────────────

export function TaskListScreen() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [search, setSearch] = useState('');

  // ⚠️ ERRO #3: consome o store inteiro sem seletor
  // Se user mudar, isLoading mudar, ou token mudar →
  // esta tela inteira re-renderiza, mesmo que só use user.name
  const { user } = useAuthStore();

  // ⚠️ ERRO #2: recalculado em todo render
  // Quando search muda → re-render → filteredTasks é recriado
  // Mas quando o pai re-renderiza por outros motivos, também recalcula
  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.assignedTo.toLowerCase().includes(search.toLowerCase())
  );

  // ⚠️ ERRO #2: recalculado em todo render (depende de filteredTasks)
  const pendingCount = filteredTasks.filter((t) => !t.completed).length;

  // ⚠️ ERRO #2: nova referência a cada render
  // Isso quebra qualquer memo() que TaskCard pudesse ter
  const handlePress = (id: string) => {
    console.log('Abrir tarefa:', id);
  };

  // ⚠️ ERRO #2: nova referência a cada render
  const handleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: true } : t))
    );
  };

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

      {/* ⚠️ ERRO #1: ScrollView + .map()
          Cria 30 TaskCards de uma vez na memória.
          Todos existem como views nativas mesmo fora da tela. */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            // ⚠️ ERRO #2: funções inline — nova referência a cada render
            // memo() no TaskCard seria inútil com este padrão
            onPress={() => handlePress(task.id)}
            onComplete={() => handleComplete(task.id)}
          />
        ))}
      </ScrollView>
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
