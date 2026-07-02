import React, { memo, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Task, Priority } from '../../types';

const PRIORITY_COLORS: Record<Priority, string> = {
  low: '#22C55E',
  medium: '#F59E0B',
  high: '#EF4444',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

type Props = {
  task: Task;
  onPress: (id: string) => void;
  onComplete: (id: string) => void;
};

// ✅ ERRO #2 CORRIGIDO:
//
// 1. memo() — este componente só re-renderiza se task, onPress
//    ou onComplete mudarem. Para que funcione, o pai precisa
//    passar funções estáveis via useCallback.
//
// 2. useMemo() com deps mínimas — cada valor derivado é cacheado
//    independentemente. priorityColor só recalcula quando
//    task.priority mudar. formattedDate só recalcula quando
//    task.createdAt mudar.
export const TaskCard = memo(function TaskCard({ task, onPress, onComplete }: Props) {

  // ✅ Cacheia enquanto task.priority não mudar
  const priorityColor = useMemo(
    () => PRIORITY_COLORS[task.priority],
    [task.priority]
  );

  const priorityLabel = useMemo(
    () => PRIORITY_LABELS[task.priority],
    [task.priority]
  );

  // ✅ toLocaleDateString só roda quando createdAt mudar
  const formattedDate = useMemo(
    () => new Date(task.createdAt).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    [task.createdAt]
  );

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(task.id)}
    >
      <View style={styles.header}>
        <View style={[styles.priorityBadge, { backgroundColor: priorityColor }]}>
          <Text style={styles.priorityText}>{priorityLabel}</Text>
        </View>
        {task.completed && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>✓ Concluída</Text>
          </View>
        )}
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {task.title}
      </Text>

      <Text style={styles.description} numberOfLines={2}>
        {task.description}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.meta}>
          {task.assignedTo} · {formattedDate}
        </Text>
        {!task.completed && (
          <Pressable
            onPress={() => onComplete(task.id)}
            style={styles.completeBtn}
          >
            <Text style={styles.completeBtnText}>Concluir</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  priorityBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  priorityText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  completedBadge: {
    backgroundColor: '#0D948820',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#0D9488',
  },
  completedText: {
    color: '#0D9488',
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    color: '#64748B',
    fontSize: 12,
    flex: 1,
  },
  completeBtn: {
    backgroundColor: '#0D9488',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  completeBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
