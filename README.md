# Taskly Demo

Projeto de demonstração criado para a talk **"Performance na Prática: entendendo o problema antes de resolver"** — React Native BH.

O app é um gerenciador de tarefas simples com **3 erros de performance plantados intencionalmente**, usados como base para demonstrar diagnóstico e correção ao vivo com o React DevTools Profiler.

---

## Instalação

```bash
git clone https://github.com/Falkaniere/taskly-demo.git
cd taskly-demo
npm install
npx expo start
```

---

## Estrutura dos branches

| Branch | Descrição |
|---|---|
| `main` | Versão **com os erros** — use para mostrar o problema |
| `fix/performance` | Versão **corrigida** — use para mostrar a solução |

```bash
# Para alternar durante a demo
git checkout main          # erros visíveis no Profiler
git checkout fix/performance  # erros corrigidos
```

---

## Os 3 erros

### Erro #1 — ScrollView + .map() (sem virtualização)

**Arquivo:** `src/screens/TaskListScreen.tsx`

```tsx
// ❌ Cria 30 views nativas de uma vez na Main Thread
<ScrollView>
  {filteredTasks.map((task) => (
    <TaskCard key={task.id} task={task} ... />
  ))}
</ScrollView>
```

**Por que é problemático:** o ScrollView manda a Main Thread alocar uma view nativa para cada item imediatamente, mesmo os que estão fora da tela. Com 30 itens não dói. Com 200 itens, congela na montagem e dropa frames no scroll.

**Solução:** `FlatList` (nativo) ou `FlashList` (@shopify/flash-list). Ambos implementam windowing + cell recycling — só os itens visíveis existem como views nativas.

---

### Erro #2 — Sem memoização (re-renders em cascata)

**Arquivo:** `src/components/cards/TaskCard.tsx`

```tsx
// ❌ Sem memo() — re-renderiza sempre que o pai re-renderizar
export function TaskCard({ task, onPress, onComplete }: Props) {
  // ❌ Recalcula em todo render, mesmo sem mudança
  const formattedDate = new Date(task.createdAt).toLocaleDateString('pt-BR', {...});
  ...
}
```

**Arquivo:** `src/screens/TaskListScreen.tsx`

```tsx
// ❌ Nova referência de função a cada render
// Isso tornaria memo() no TaskCard inútil
onPress={() => handlePress(task.id)}
```

**Por que é problemático:** ao digitar na busca, o estado `search` muda, o pai re-renderiza, e todos os 30 TaskCards re-renderizam junto — mesmo os que não têm nada a ver com a busca.

**Solução:** trio `memo()` + `useMemo()` + `useCallback()`. Os três precisam trabalhar juntos — `memo()` no filho sem `useCallback()` no pai é inútil, porque funções inline criam novas referências a cada render.

---

### Erro #3 — Zustand sem seletores

**Arquivo:** `src/screens/TaskListScreen.tsx`

```tsx
// ❌ Subscreve ao store inteiro
// Se qualquer campo mudar (token, isLoading, user) → re-render
const { user } = useAuthStore();
```

**Por que é problemático:** qualquer mudança em qualquer campo do store notifica todos os componentes que chamam `useAuthStore()` sem seletor. O componente re-renderiza mesmo que o campo que ele usa não tenha mudado.

**Solução:** seletor específico para cada campo.

```tsx
// ✅ Só re-renderiza quando user mudar
const user = useAuthStore((s) => s.user);

// ✅ Para múltiplos campos — useShallow compara campo a campo
import { useShallow } from 'zustand/react/shallow';
const { user, token } = useAuthStore(
  useShallow((s) => ({ user: s.user, token: s.token }))
);
```

---

## Demo ao vivo — passo a passo

### Mostrando o Erro #2 com o React DevTools Profiler

1. Certifique-se de estar no branch `main`
2. Abra o app no simulador
3. Abra o Chrome → `chrome://inspect` → inspecione o app
4. Vá para a aba **Profiler** do React DevTools
5. Clique em **Record** (círculo vermelho)
6. Digite qualquer coisa na busca do app
7. Clique em **Stop**
8. Observe: todos os 30 TaskCards aparecem no gráfico, re-renderizando a cada tecla
9. Faça o checkout para `fix/performance`
10. Repita: agora apenas o componente pai aparece no gráfico

---

## Referências

- [FlatList — React Native docs](https://reactnative.dev/docs/flatlist)
- [FlashList — Shopify](https://shopify.github.io/flash-list)
- [React.memo — React docs](https://react.dev/reference/react/memo)
- [Zustand — prevent rerenders with useShallow](https://docs.pmnd.rs/zustand/guides/prevent-rerenders-with-use-shallow)
- [Ultimate Guide to React Native Optimization — Callstack](https://www.callstack.com/ebooks/the-ultimate-guide-to-react-native-optimization)

---

## Talk

**"Performance na Prática: entendendo o problema antes de resolver"**
React Native BH — Julho 2025

Speaker: [Jonatas Falkaniere](https://github.com/Falkaniere)
