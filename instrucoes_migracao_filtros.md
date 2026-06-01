# Guia de Migração: Filtros de Mês e Ano Multi-Select Responsivos

Este guia contém as especificações de design, regras de negócio e os códigos de referência necessários para migrar o sistema de filtros de data por período (de/até) em seus outros dashboards para o **modelo compacto e responsivo de seleção múltipla por meses e anos**.

Ele inclui também um **Prompt Pronto** estruturado que você pode copiar e colar diretamente para a IA/Agente que fará a migração dos outros dashboards.

---

## 🚀 Prompt Pronto para o Agente de IA

*Copie o bloco de código abaixo e cole no chat do agente que irá realizar a alteração nos outros dashboards.*

```markdown
Olá! Preciso que você atualize os filtros de data deste dashboard para seguir um novo padrão moderno, extremamente compacto e totalmente responsivo (mobile-first).

### 🎯 Objetivos Principais
1. **Remover a seleção de data por período** (campos de data inicial e data final, calendários tradicionais e botões de alternar modo).
2. **Substituir por uma seleção múltipla de meses e anos** usando dropdowns customizados com checkboxes (Multi-select), permitindo selecionar mais de um mês e mais de um ano simultaneamente.
3. **Remover filtros redundantes de data**, como o antigo filtro de "Mês (dados)". Apenas os novos multi-selects de "Meses" e "Anos" devem controlar o filtro temporal.
4. **Otimizar o espaço visual (Design Compacto)**: Ajustar o grid de filtros para que todos fiquem lado a lado em uma única linha no desktop, com altura e paddings reduzidos para economizar espaço de tela.
5. **Responsividade Premium**: Tornar os filtros e o dashboard totalmente responsivos. No mobile, os filtros devem se organizar em 2 colunas e usar textos abreviados, e os modais/tabelas devem se comportar como bottom-sheets elegantes.

### 🛠️ Especificações Técnicas de Implementação

#### 1. Estrutura de Filtros (State/Types)
No arquivo de tipos/funções de filtros (ex: `filters.ts`), modifique a interface e o estado inicial para:
- Remover `dateStart`, `dateEnd` e `dateMode`.
- Remover a chave antiga `month` (se existir).
- Adicionar `selectedMonths: string[]` (lista de códigos de dois dígitos, ex: `"01"`, `"02"`) e `selectedYears: string[]` (lista de anos em string, ex: `"2024"`, `"2025"`).

#### 2. Lógica de Filtragem (Exemplo de Código)
Atualize a função que aplica os filtros para testar a inclusão da data de cada registro da seguinte forma:
```typescript
// Filtragem por Anos (múltiplos)
if (filters.selectedYears.length > 0) {
  if (!record.date) return false;
  if (!filters.selectedYears.includes(String(record.date.getFullYear()))) return false;
}

// Filtragem por Meses (múltiplos)
if (filters.selectedMonths.length > 0) {
  if (!record.date) return false;
  const m = String(record.date.getMonth() + 1).padStart(2, "0");
  if (!filters.selectedMonths.includes(m)) return false;
}
```

#### 3. Componente de Dropdown Multi-Select Reutilizável
Implemente um componente customizado `MultiSelect` no React/TSX usando `framer-motion` para animações fluidas e `lucide-react` para os ícones. Ele deve:
- Exibir a lista de opções com caixas de seleção (checkboxes) customizadas.
- Mostrar um rótulo dinâmico (ex: se vazio, mostra "Meses"; se tiver até 3 selecionados, mostra os nomes separados por vírgula; se tiver mais de 3, mostra "X selecionados").
- Ter um botão interno "Limpar" vermelho que zera a seleção desse dropdown.
- Fechar automaticamente ao clicar fora da área (listener de mousedown).

#### 4. Barra de Filtros Compacta e Responsiva
No componente de visualização de filtros (ex: `FiltersBar.tsx`):
- Defina a altura padrão dos inputs/selects/botões como `h-9` (mais compactos).
- Organize o grid com classes dinâmicas do Tailwind: `grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7` (ou o número exato de filtros que você tiver).
- Mapeie a lista de anos dinamicamente com base nos anos presentes no seu conjunto de dados.
- Mapeie os meses com valores abreviados de 3 letras em português brasileiro (`Jan`, `Fev`, `Mar`...) para economizar espaço horizontal.
- Oculte textos longos de botões (como "Limpar" e "Atualizar") em telas pequenas usando `hidden sm:inline`.

Por favor, faça essas modificações com atenção aos detalhes estéticos, usando cores harmoniosas, sombras suaves e efeito backdrop-blur no fundo da barra de filtros. Verifique e garanta que o código de tipagem e compilação do TypeScript permaneça 100% livre de erros.
```

---

## 📐 Estruturas e Códigos de Referência do Dashboard

Abaixo estão os trechos exatos de código implementados no seu repositório que você pode consultar se precisar tirar dúvidas técnicas sobre a migração.

### 1. Definições no [filters.ts](file:///c:/Dev/dashboard-taxas-cirurgicas/src/lib/filters.ts)

A interface de filtros limpa e a lógica de aplicação de múltiplos meses e anos:

```typescript
export interface Filters {
  selectedMonths: string[]; // Ex: ["01", "03"]
  selectedYears: string[];   // Ex: ["2024", "2025"]
  specialty: string;
  surgeon: string;
  procedure: string;
  sector: string;
  reason: string;
  search: string;
}

export const emptyFilters: Filters = {
  selectedMonths: [],
  selectedYears: [],
  specialty: "",
  surgeon: "",
  procedure: "",
  sector: "",
  reason: "",
  search: "",
};

export function applyFilters(records: Record[], f: Filters): Record[] {
  const q = f.search.trim().toLowerCase();
  return records.filter((r) => {
    // Filtros categóricos comuns
    if (f.specialty && r.category !== f.specialty) return false;
    if (f.sector && r.sector !== f.sector) return false;
    if (f.surgeon && r.surgeon !== f.surgeon) return false;
    if (f.procedure && r.procedure !== f.procedure) return false;
    if (f.reason && r.reason !== f.reason) return false;

    // Filtragem de Ano Múltiplo
    if (f.selectedYears.length > 0) {
      if (!r.date) return false;
      if (!f.selectedYears.includes(String(r.date.getFullYear()))) return false;
    }
    
    // Filtragem de Mês Múltiplo
    if (f.selectedMonths.length > 0) {
      if (!r.date) return false;
      const m = String(r.date.getMonth() + 1).padStart(2, "0");
      if (!f.selectedMonths.includes(m)) return false;
    }

    // Busca textual global
    if (q) {
      const hay = `${r.surgeon} ${r.procedure} ${r.reason} ${r.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
```

### 2. Implementação do Componente `MultiSelect` no [FiltersBar.tsx](file:///c:/Dev/dashboard-taxas-cirurgicas/src/components/dashboard/FiltersBar.tsx)

```tsx
import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const selectCls =
  "h-9 w-full appearance-none bg-secondary/30 border border-border/40 px-3 pr-8 text-[12px] font-medium text-foreground/90 outline-none transition-all duration-200 hover:bg-secondary/60 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer rounded-lg shadow-sm";

interface MultiSelectProps {
  placeholder: string;
  selected: string[];
  options: { value: string; label: string }[];
  onChange: (values: string[]) => void;
  icon?: React.ReactNode;
}

function MultiSelect({ placeholder, selected, options, onChange, icon }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggle = useCallback((val: string) => {
    onChange(
      selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val]
    );
  }, [selected, onChange]);

  const clearAll = useCallback(() => onChange([]), [onChange]);

  // Label inteligente baseado nas seleções
  const label = selected.length === 0
    ? placeholder
    : selected.length <= 3
      ? selected.map((v) => options.find((o) => o.value === v)?.label ?? v).join(", ")
      : `${selected.length} selecionados`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${selectCls} flex items-center gap-2 text-left ${selected.length > 0 ? "border-primary/50 bg-primary/5" : ""}`}
      >
        {icon}
        <span className={`flex-1 truncate ${selected.length === 0 ? "text-muted-foreground" : "text-foreground"}`}>
          {label}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180 text-primary" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-[calc(100%+2px)] z-50 max-h-52 overflow-auto rounded-lg border border-border/60 bg-popover/95 p-1 shadow-xl backdrop-blur-xl"
          >
            {selected.length > 0 && (
              <button
                onClick={clearAll}
                className="mb-0.5 flex w-full items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold text-destructive/80 transition-colors hover:bg-destructive/10"
              >
                <X className="h-3 w-3" />
                Limpar Seleções
              </button>
            )}
            {options.map((opt) => {
              const isActive = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => toggle(opt.value)}
                  className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-all duration-150 ${
                    isActive ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-secondary/60"
                  }`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-all duration-150 ${
                      isActive ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25" : "border-border/60 bg-secondary/30"
                    }`}
                  >
                    {isActive && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### 3. Extração Dinâmica de Anos para a UI

No componente principal, calculamos a lista de anos existentes nos dados para povoar o dropdown de Anos dinamicamente:

```tsx
const years = useMemo(() => {
  const ys = records
    .map((r) => r.date?.getFullYear())
    .filter((y): y is number => y != null);
  return Array.from(new Set(ys)).sort((a, b) => b - a); // Ordena decrescente
}, [records]);

const yearOptions = years.map((y) => ({ value: String(y), label: String(y) }));
```

---

## 📱 Dicas de Responsividade (Design Premium)

1. **Uso de Grid Responsivo (Tailwind)**:
   Use `grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7` na barra de filtros. Isso garante que em celulares pequenos eles fiquem em duas colunas organizadas e perfeitamente legíveis, expandindo conforme a tela cresce.
2. **Textos Adaptativos**:
   Use classes como `hidden sm:inline` ou `hidden lg:inline` para esconder textos secundários (como nomes de botões "Limpar", "Atualizar" ou informações de "Sincronização") em telas menores, deixando apenas o ícone ou textos curtos.
3. **Bottom Sheets em Dispositivos Móveis**:
   Para modais de detalhes ou tabelas expandidas no mobile, em vez de abrir um modal centralizado flutuante clássico, faça-o deslizar de baixo para cima (estilo iOS/Android bottom sheet) utilizando classes como:
   `fixed inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl sm:inset-auto sm:rounded-2xl`
