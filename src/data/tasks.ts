import { Task } from '../types';

const PRIORITIES = ['low', 'medium', 'high'] as const;

const ASSIGNEES = [
  'Ana Lima',
  'Bruno Silva',
  'Carlos Souza',
  'Diana Costa',
  'Eduardo Reis',
];

const TITLES = [
  'Revisar pull request do módulo de pagamento',
  'Corrigir crash no iOS 17 ao abrir notificações',
  'Implementar dark mode na tela de perfil',
  'Adicionar testes unitários no TaskCard',
  'Migrar FlatList para FlashList na busca',
  'Refatorar store de auth com seletores Zustand',
  'Atualizar dependências do projeto',
  'Documentar endpoints da API',
  'Resolver conflito no Podfile.lock',
  'Implementar skeleton loading nas listas',
];

const DESCRIPTIONS = [
  'Identificado durante code review. Precisa ser resolvido antes do próximo release.',
  'Bug reportado por usuários no TestFlight. Alta prioridade para o time de iOS.',
  'Solicitação do design. Seguir o guia de estilos v2.3.',
  'Cobertura atual é de 12%. Meta é chegar em 60% até o fim do sprint.',
  'ScrollView + .map() está causando travamento com mais de 50 itens.',
  'useAuthStore() sem seletor está causando re-renders desnecessários.',
  'Várias libs com vulnerabilidades de segurança identificadas pelo Dependabot.',
  'Falta documentação dos parâmetros de paginação e filtros.',
  'Conflito recorrente após atualizações de pods. Precisa de uma estratégia definitiva.',
  'UX improvement. Usuários estão vendo tela em branco por 2-3 segundos.',
];

export const MOCK_TASKS: Task[] = Array.from({ length: 30 }, (_, i) => ({
  id: `task-${String(i + 1).padStart(3, '0')}`,
  title: TITLES[i % TITLES.length],
  description: DESCRIPTIONS[i % DESCRIPTIONS.length],
  priority: PRIORITIES[i % 3],
  completed: i % 5 === 0,
  createdAt: new Date(Date.now() - i * 86_400_000).toISOString(),
  assignedTo: ASSIGNEES[i % ASSIGNEES.length],
}));
