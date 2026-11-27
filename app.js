/**
 * SIMULADOR DE AMORTIZAÇÃO DE EMPRÉSTIMOS E FINANCIAMENTOS
 * SAC & PRICE com Amortizações Extras, Taxas e Correção Monetária
 * Motor de Cálculo Financeiro Nativo Integrado (100% Offline & Independente)
 * Zero Dependência Externa - Fidelidade Bancária Itaú (DDC) & Cloudflare Pages
 */

const ENGINE_CONFIG = {
  name: 'Motor Financeiro Nativo Offline',
  version: '3.0.0',
  isOffline: true,
  // Mantido para compatibilidade e testes de batimento automatizados
  apiReferenceUrl: 'https://simuladoramortizacao.com.br/api/v1/amortization-simulator',
  apiReferenceKey: 'dBxyK8QLzT3hc3QdmDSNMeNv3cjH2pkxcHYftu2wUhY7E8agv7'
};

const STORAGE_KEYS = {
  STATE: 'amort_state_v3',
  SCENARIOS: 'amort_scenarios_v3',
  THEME: 'amort_theme_v1'
};

// Default Scenario extracted from the user's provided simulation data
// Preset Scenarios based on the official Itaú DDC (Demonstrativo Descritivo de Crédito)
const HISTORICAL_DDC_PLANS = [
  {
    id: 'plan_1',
    type: 'correction',
    name: 'Correção Monetária TR Histórica (Parcelas 1 a 20)',
    value: 0.17,
    firstPayment: 1,
    lastPayment: 20,
    frequency: 1
  },
  {
    id: 'plan_2',
    type: 'fee',
    name: 'Seguro Mensal Histórico (MIP + DFI)',
    value: 40.00,
    firstPayment: 1,
    lastPayment: 20,
    frequency: 1
  },
  {
    id: 'plan_2_proj',
    type: 'fee',
    name: 'Seguro Mensal Atual / Projetado (MIP + DFI)',
    value: 31.00,
    firstPayment: 21,
    lastPayment: 420,
    frequency: 1
  },
  {
    id: 'plan_3',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Set/2025 - R$ 4,4k)',
    value: 4443.80,
    firstPayment: 7,
    lastPayment: 7,
    frequency: -1
  },
  {
    id: 'plan_4',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Out/2025 - R$ 1,8k)',
    value: 1800.00,
    firstPayment: 8,
    lastPayment: 8,
    frequency: -1
  },
  {
    id: 'plan_5',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Dez/2025 - R$ 7,1k)',
    value: 7148.42,
    firstPayment: 9,
    lastPayment: 9,
    frequency: -1
  },
  {
    id: 'plan_6',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Jan/2026 - R$ 4,1k)',
    value: 4100.00,
    firstPayment: 10,
    lastPayment: 10,
    frequency: -1
  },
  {
    id: 'plan_7',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Fev/2026 - R$ 3,5k)',
    value: 3550.00,
    firstPayment: 11,
    lastPayment: 11,
    frequency: -1
  },
  {
    id: 'plan_8',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Jul/2026 - R$ 50k)',
    value: 50000.00,
    firstPayment: 16,
    lastPayment: 16,
    frequency: -1
  },
  {
    id: 'plan_9',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Ago/2026 - R$ 6,6k)',
    value: 6600.00,
    firstPayment: 17,
    lastPayment: 17,
    frequency: -1
  },
  {
    id: 'plan_10',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Set/2026 - R$ 3,7k)',
    value: 3742.16,
    firstPayment: 18,
    lastPayment: 18,
    frequency: -1
  },
  {
    id: 'plan_11',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Extra (Out/2026 - R$ 2,8k)',
    value: 2836.92,
    firstPayment: 19,
    lastPayment: 19,
    frequency: -1
  }
];

const ACCELERATED_FUTURE_PLANS = [
  {
    id: 'plan_12',
    type: 'amortization',
    subType: 'term',
    name: 'Amortização Recorrente Planejada (R$ 2.800/mês)',
    value: 2800.00,
    firstPayment: 21,
    lastPayment: 420,
    frequency: 1
  },
  {
    id: 'plan_13',
    type: 'amortization',
    subType: 'term',
    name: 'Aporte Pontual Planejado (Mês 23 - R$ 12k)',
    value: 12000.00,
    firstPayment: 23,
    lastPayment: 23,
    frequency: -1
  },
  {
    id: 'plan_14',
    type: 'amortization',
    subType: 'term',
    name: 'Aporte Pontual Planejado (Mês 27 - R$ 2,5k)',
    value: 2500.00,
    firstPayment: 27,
    lastPayment: 27,
    frequency: -1
  },
  {
    id: 'plan_15',
    type: 'amortization',
    subType: 'term',
    name: 'Aporte Pontual Planejado (Mês 28 - R$ 10k)',
    value: 10000.00,
    firstPayment: 28,
    lastPayment: 28,
    frequency: -1
  }
];

const PRESET_SCENARIOS = {
  'Financiamento R$ 228k (SAC) - Estratégia Acelerada': {
    name: 'Financiamento R$ 228k (SAC) - Estratégia Acelerada',
    loanAmount: 228000,
    date: '2025-02-26',
    amortizationSystemType: 0,
    interestRate: 12.19,
    interestRateType: 0,
    numberOfInstallments: 420,
    plans: [...HISTORICAL_DDC_PLANS, ...ACCELERATED_FUTURE_PLANS]
  },
  'Financiamento R$ 228k (SAC) - Contrato Oficial DDC Itaú (118 meses)': {
    name: 'Financiamento R$ 228k (SAC) - Contrato Oficial DDC Itaú (118 meses)',
    loanAmount: 228000,
    date: '2025-02-26',
    amortizationSystemType: 0,
    interestRate: 12.19,
    interestRateType: 0,
    numberOfInstallments: 420,
    plans: [...HISTORICAL_DDC_PLANS]
  }
};

// Default Scenario extracted from the user's provided simulation data
const DEFAULT_USER_SCENARIO = {
  name: 'Financiamento R$ 228k (SAC) - Estratégia Acelerada',
  version: '2.1',
  updatedAt: '2026-10-27T10:45:00.000Z',
  loanAmount: 228000,
  date: '2025-02-26',
  amortizationSystemType: 0, // 0 = SAC, 1 = Price
  interestRate: 12.19,
  interestRateType: 0, // 0 = a.a. (anual), 1 = a.m. (mensal)
  numberOfInstallments: 420,
  plans: [...HISTORICAL_DDC_PLANS, ...ACCELERATED_FUTURE_PLANS]
};

// Application State
let appState = {
  ...DEFAULT_USER_SCENARIO,
  result: null,
  activeTableTab: 'withAmort', // 'withAmort' | 'withoutAmort'
  activeMainTab: localStorage.getItem('simulador_active_main_tab') || 'realLedger',
  nextActionsHorizon: 6,
  tablePage: 1,
  tablePageSize: 50,
  tableSearchTerm: ''
};

// Expor appState no escopo global window de forma reativa
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'appState', {
    get() { return appState; },
    set(newVal) { appState = newVal; },
    configurable: true
  });
}

// Utilities & Formatters
const fmt = {
  currency: (val) => {
    if (val === null || val === undefined || isNaN(val)) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  },
  currencyCompact: (val) => {
    if (val === null || val === undefined || isNaN(val)) return 'R$ 0';
    if (val >= 1000000) return 'R$ ' + (val / 1000000).toFixed(1).replace('.', ',') + 'M';
    if (val >= 1000) return 'R$ ' + (val / 1000).toFixed(0) + 'k';
    return fmt.currency(val);
  },
  number: (val, decimals = 2) => {
    if (val === null || val === undefined || isNaN(val)) return '0,00';
    return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(val);
  },
  percent: (val) => {
    return `${fmt.number(val, 2)}%`;
  },
  parseCurrency: (str) => {
    if (typeof str === 'number') return str;
    if (!str) return 0;
    const clean = str.replace(/[^\d]/g, '');
    return clean ? parseFloat(clean) / 100 : 0;
  },
  dateISOToMonthYear: (iso) => {
    if (!iso) return '-';
    const d = new Date(iso);
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return `${months[d.getUTCMonth()]}/${d.getUTCFullYear()}`;
  },
  dateISOToBR: (iso) => {
    if (!iso) return '-';
    const parts = iso.split('T')[0].split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return iso;
  }
};

// Garantir disponibilidade global de formatadores para todos os módulos
if (typeof window !== 'undefined') {
  window.fmt = fmt;
}
if (typeof globalThis !== 'undefined') {
  globalThis.fmt = fmt;
}

// Local Storage Handlers
function saveCurrentStateToStorage() {
  try {
    const toSave = {
      name: appState.name,
      loanAmount: appState.loanAmount,
      date: appState.date,
      amortizationSystemType: appState.amortizationSystemType,
      interestRate: appState.interestRate,
      interestRateType: appState.interestRateType,
      numberOfInstallments: appState.numberOfInstallments,
      plans: appState.plans
    };
    localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(toSave));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
}

async function loadStateAndGlobalDefault() {
  let fetchedDefault = null;
  // 1. Fetch default-scenario.json from site if available (cache-busted)
  try {
    const res = await fetch('./default-scenario.json?v=' + Date.now(), { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.loanAmount === 'number' && Array.isArray(data.plans)) {
        fetchedDefault = data;
        Object.assign(DEFAULT_USER_SCENARIO, data);
      }
    }
  } catch (e) {
    console.warn('default-scenario.json fetch failed, using embedded default', e);
  }

  const serverTs = fetchedDefault?.updatedAt || DEFAULT_USER_SCENARIO.updatedAt;
  const lastAppliedTs = localStorage.getItem('simulador_applied_default_ts');

  // If server default has been updated (or first run), apply it immediately as the active scenario for all visitors
  if (serverTs && serverTs !== lastAppliedTs) {
    appState = { ...appState, ...DEFAULT_USER_SCENARIO };
    localStorage.setItem('simulador_applied_default_ts', serverTs);
    saveCurrentStateToStorage();
    return;
  }

  // 2. Load from localStorage if user has custom saved state
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.loanAmount === 'number' && Array.isArray(parsed.plans)) {
        appState = { ...appState, ...parsed };
        return;
      }
    }
  } catch (e) {
    console.warn('LocalStorage load failed', e);
  }

  // 3. Fallback to global default
  appState = { ...appState, ...DEFAULT_USER_SCENARIO };
  if (serverTs) {
    localStorage.setItem('simulador_applied_default_ts', serverTs);
  }
}

function getDeletedScenarios() {
  try {
    const raw = localStorage.getItem('simulador_deleted_scenarios');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function markScenarioDeleted(name) {
  const list = getDeletedScenarios();
  if (!list.includes(name)) {
    list.push(name);
    localStorage.setItem('simulador_deleted_scenarios', JSON.stringify(list));
  }
}

function unmarkScenarioDeleted(name) {
  const list = getDeletedScenarios().filter(n => n !== name);
  localStorage.setItem('simulador_deleted_scenarios', JSON.stringify(list));
}

function getSavedScenarios() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCENARIOS) || localStorage.getItem('simulador_scenarios');
    const customScenarios = raw ? JSON.parse(raw) : {};
    const all = { ...PRESET_SCENARIOS, ...customScenarios, [DEFAULT_USER_SCENARIO.name]: DEFAULT_USER_SCENARIO };
    const deleted = getDeletedScenarios();
    deleted.forEach(delName => {
      delete all[delName];
    });
    return all;
  } catch (e) {
    return { ...PRESET_SCENARIOS, [DEFAULT_USER_SCENARIO.name]: DEFAULT_USER_SCENARIO };
  }
}

function saveScenarioToStorage(name, scenarioData) {
  unmarkScenarioDeleted(name);
  const scenarios = getSavedScenarios();
  scenarios[name] = { ...scenarioData, name, savedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(scenarios));
  localStorage.setItem('simulador_scenarios', JSON.stringify(scenarios));
  if (window.cloudSync && typeof window.cloudSync.pushToCloud === 'function' && window.cloudSync.getPin()) {
    window.cloudSync.pushToCloud({ silent: true });
  }
}

function deleteScenarioFromStorage(name) {
  markScenarioDeleted(name);
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCENARIOS) || localStorage.getItem('simulador_scenarios');
    const custom = raw ? JSON.parse(raw) : {};
    delete custom[name];
    localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(custom));
    localStorage.setItem('simulador_scenarios', JSON.stringify(custom));
  } catch (e) {}

  if (window.cloudSync && typeof window.cloudSync.pushToCloud === 'function' && window.cloudSync.getPin()) {
    window.cloudSync.pushToCloud({ silent: true });
  }
}

// Payload Constructor for simuladoramortizacao.com.br
function buildApiPayload() {
  const amortizations = {};
  const fees = {};
  const monetaryCorrections = {};

  // O Real é sempre a fonte da verdade: mapear ciclos que já possuem amortizações reais confirmadas
  const realAmortCycles = new Set();
  const txs = window.realLedgerState?.transactions || [];
  const contractStart = window.realLedgerState?.contract?.startDate || appState.date || '2025-02-26';

  txs.filter(t => t.type === 'amortization' && t.status !== 'Cancelada').forEach(am => {
    const cycle = (typeof window.getInstallmentCycleForDate === 'function')
      ? window.getInstallmentCycleForDate(am.date, contractStart)
      : Math.max(1, (new Date(am.date + 'T00:00:00').getFullYear() - new Date(contractStart + 'T00:00:00').getFullYear()) * 12 + (new Date(am.date + 'T00:00:00').getMonth() - new Date(contractStart + 'T00:00:00').getMonth()) + (new Date(am.date + 'T00:00:00').getDate() > new Date(contractStart + 'T00:00:00').getDate() ? 1 : 0));
    realAmortCycles.add(cycle);
  });

  (appState.plans || []).forEach(p => {
    if (p.isReal && p.type === 'amortization') {
      realAmortCycles.add(Number(p.firstPayment));
    }
  });

  appState.plans.forEach(p => {
    if (p.type === 'fee') {
      const start = Number(p.firstPayment);
      const end = Number(p.lastPayment);
      const freq = Number(p.frequency) || 1;
      for (let i = start; i <= end; i += freq) {
        fees[i] = Number(p.value);
      }
    } else if (p.type === 'correction') {
      const start = Number(p.firstPayment);
      const end = Number(p.lastPayment);
      const freq = Number(p.frequency) || 1;
      for (let i = start; i <= end; i += freq) {
        monetaryCorrections[i] = Number(p.value);
      }
    } else if (p.type === 'amortization') {
      const isTerm = p.subType === 'term';
      const isPunctual = p.frequency === -1 || p.frequency === 0 || !p.frequency;
      if (isPunctual) {
        const idx = Number(p.firstPayment);
        const existing = amortizations[idx]?.value || 0;
        amortizations[idx] = {
          amortizationByTerm: isTerm,
          value: existing + Number(p.value)
        };
      } else {
        // Plano recorrente: não soma com ciclo que já possui amortização real confirmada
        const start = Number(p.firstPayment);
        const end = Number(p.lastPayment);
        const freq = Number(p.frequency);
        for (let idx = start; idx <= end; idx += freq) {
          if (realAmortCycles.has(idx)) {
            continue; // O Real é soberano: não adiciona projeção teórica onde já houve aporte real
          }
          const existing = amortizations[idx]?.value || 0;
          amortizations[idx] = {
            amortizationByTerm: isTerm,
            value: existing + Number(p.value)
          };
        }
      }
    }
  });

  return {
    date: appState.date,
    loanAmount: Number(appState.loanAmount),
    interestRateType: Number(appState.interestRateType),
    numberOfInstallments: Number(appState.numberOfInstallments),
    amortizationSystemType: Number(appState.amortizationSystemType),
    interestRate: Number(appState.interestRate),
    fees,
    monetaryCorrections,
    amortizations
  };
}

// Motor de Cálculo Financeiro Nativo Integrado (Delegado ao CalculationEngine)
function runLocalSimulation(payload) {
  const engine = (typeof CalculationEngine !== 'undefined' && CalculationEngine.simulate)
    ? CalculationEngine
    : (typeof require === 'function' ? require('./calculation-engine.js') : null);

  if (engine && engine.simulate) {
    return engine.simulate(payload);
  }
  throw new Error('Módulo CalculationEngine não carregado.');
}

// Orquestrador de Simulação 100% Nativo & Offline (Zero Dependência Externa)
async function fetchSimulationData() {
  const payload = buildApiPayload();
  const simButton = document.getElementById('btnSimulate');
  const originalBtnHtml = simButton ? simButton.innerHTML : '';

  if (simButton) {
    simButton.disabled = true;
    simButton.innerHTML = `<div class="loading-spinner"></div> Calculando...`;
  }

  try {
    // Execução instantânea local no navegador (0ms de latência, offline-first)
    const localData = runLocalSimulation(payload);
    appState.result = localData.data;
    showToast('Simulação calculada com sucesso!', 'success');
  } catch (err) {
    console.error('Erro ao calcular simulação local:', err);
    showToast('Erro ao realizar cálculo da simulação.', 'error');
  } finally {
    if (simButton) {
      simButton.disabled = false;
      simButton.innerHTML = originalBtnHtml;
    }
    saveCurrentStateToStorage();
    renderAll();
  }
}

// UI Updating & Rendering
function updateApiStatusBadge() {
  // Badge removido a pedido do usuário
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

// Form Bindings
function syncFormInputsFromState() {
  const loanInput = document.getElementById('loanAmount');
  const dateInput = document.getElementById('date');
  const sysSelect = document.getElementById('amortizationSystemType');
  const rateInput = document.getElementById('interestRate');
  const rateTypeSelect = document.getElementById('interestRateType');
  const installInput = document.getElementById('numberOfInstallments');

  if (loanInput) loanInput.value = fmt.currency(appState.loanAmount);
  if (dateInput) dateInput.value = appState.date;
  if (sysSelect) sysSelect.value = String(appState.amortizationSystemType);
  if (rateInput) rateInput.value = String(appState.interestRate);
  if (rateTypeSelect) rateTypeSelect.value = String(appState.interestRateType);
  if (installInput) installInput.value = String(appState.numberOfInstallments);
}

function attachFormListeners() {
  const loanInput = document.getElementById('loanAmount');
  if (loanInput) {
    loanInput.addEventListener('input', (e) => {
      const val = fmt.parseCurrency(e.target.value);
      appState.loanAmount = val;
      e.target.value = fmt.currency(val);
    });
  }

  const dateInput = document.getElementById('date');
  if (dateInput) {
    dateInput.addEventListener('change', (e) => {
      appState.date = e.target.value;
    });
  }

  const sysSelect = document.getElementById('amortizationSystemType');
  if (sysSelect) {
    sysSelect.addEventListener('change', (e) => {
      appState.amortizationSystemType = Number(e.target.value);
    });
  }

  const rateInput = document.getElementById('interestRate');
  if (rateInput) {
    rateInput.addEventListener('input', (e) => {
      appState.interestRate = parseFloat(e.target.value.replace(',', '.')) || 0;
    });
  }

  const rateTypeSelect = document.getElementById('interestRateType');
  if (rateTypeSelect) {
    rateTypeSelect.addEventListener('change', (e) => {
      appState.interestRateType = Number(e.target.value);
    });
  }

  const installInput = document.getElementById('numberOfInstallments');
  if (installInput) {
    installInput.addEventListener('input', (e) => {
      appState.numberOfInstallments = parseInt(e.target.value, 10) || 0;
    });
  }

  const simForm = document.getElementById('simulationForm');
  if (simForm) {
    simForm.addEventListener('submit', (e) => {
      e.preventDefault();
      fetchSimulationData();
    });
  }

  const modalAmortValInput = document.getElementById('modalAmortValue');
  if (modalAmortValInput) {
    modalAmortValInput.addEventListener('input', (e) => {
      const val = fmt.parseCurrency(e.target.value);
      e.target.value = fmt.currency(val);
    });
  }

  const modalFeeValInput = document.getElementById('modalFeeValue');
  if (modalFeeValInput) {
    modalFeeValInput.addEventListener('input', (e) => {
      const val = fmt.parseCurrency(e.target.value);
      e.target.value = fmt.currency(val);
    });
  }

  // Theme Toggle
  const themeToggle = document.getElementById('btnThemeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

// Plan Helpers
function getPlansForInstallment(instNum) {
  return appState.plans.filter(p => {
    if (p.type !== 'amortization') return false;
    const start = Number(p.firstPayment);
    if (p.frequency === -1 || p.frequency === 0 || !p.frequency) {
      return start === instNum;
    }
    const end = Number(p.lastPayment);
    const freq = Number(p.frequency);
    return instNum >= start && instNum <= end && ((instNum - start) % freq === 0);
  });
}

function getAmortizationContributorsForInstallment(instNum) {
  const contractStart = window.realLedgerState?.contract?.startDate || appState.date || '2025-02-26';
  const realCycles = new Set();
  const transactions = window.realLedgerState?.transactions || [];

  transactions
    .filter(transaction => transaction.type === 'amortization' && transaction.status !== 'Cancelada')
    .forEach(transaction => {
      const cycle = typeof window.getInstallmentCycleForDate === 'function'
        ? window.getInstallmentCycleForDate(transaction.date, contractStart)
        : Math.max(1,
          (new Date(transaction.date + 'T00:00:00').getFullYear() - new Date(contractStart + 'T00:00:00').getFullYear()) * 12 +
          (new Date(transaction.date + 'T00:00:00').getMonth() - new Date(contractStart + 'T00:00:00').getMonth()) +
          (new Date(transaction.date + 'T00:00:00').getDate() > new Date(contractStart + 'T00:00:00').getDate() ? 1 : 0));
      realCycles.add(Number(cycle));
    });

  appState.plans
    .filter(plan => plan.isReal && plan.type === 'amortization')
    .forEach(plan => realCycles.add(Number(plan.firstPayment)));

  return getPlansForInstallment(instNum)
    .filter(plan => Number(plan.frequency) <= 0 || !realCycles.has(Number(instNum)));
}

function getOverlappingPlansForPlan(plan, planIndex) {
  if (plan.type !== 'amortization') return [];
  const pStart = Number(plan.firstPayment);
  const pEnd = plan.frequency > 0 ? Number(plan.lastPayment) : pStart;
  const pFreq = plan.frequency > 0 ? Number(plan.frequency) : 1;

  const overlapping = [];
  appState.plans.forEach((other, oIdx) => {
    if (oIdx === planIndex || other.type !== 'amortization') return;
    const oStart = Number(other.firstPayment);
    const oEnd = other.frequency > 0 ? Number(other.lastPayment) : oStart;
    const oFreq = other.frequency > 0 ? Number(other.frequency) : 1;

    for (let k = pStart; k <= pEnd; k += pFreq) {
      if (k >= oStart && k <= oEnd && ((k - oStart) % oFreq === 0)) {
        overlapping.push({ parcel: k, otherPlan: other });
        break;
      }
    }
  });
  return overlapping;
}

// Plan Management Rendering
function formatMonthYearShort(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr.substring(0, 10)}T00:00:00`);
  if (isNaN(date.getTime())) return '';
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  return `${months[date.getMonth()]}/${String(date.getFullYear()).slice(-2)}`;
}

function getInstallmentMonthYear(installmentNumber) {
  const schedule = appState.result?.simulationWithAmortizationTable || appState.result?.simulationTable || [];
  const row = schedule.find(item => Number(item.installment) === Number(installmentNumber));
  if (row?.date) return formatMonthYearShort(row.date);

  if (!appState.date) return '';
  const startDate = new Date(`${appState.date}T00:00:00`);
  if (isNaN(startDate.getTime())) return '';
  const month = startDate.getMonth() + Number(installmentNumber);
  const dueDate = new Date(
    startDate.getFullYear(),
    month,
    Math.min(startDate.getDate(), new Date(startDate.getFullYear(), month + 1, 0).getDate())
  );
  return formatMonthYearShort(dueDate.toISOString().substring(0, 10));
}

function renderPlanCard(p, origIndex) {
  let badgeClass = 'plan-badge-term';
  let badgeLabel = 'PRAZO';
  let desc = '';
  let extraBadgesHtml = '';

  if (p.type === 'amortization') {
    const isRecurr = p.frequency > 0;
    badgeClass = isRecurr ? 'plan-badge-term' : 'plan-badge-installment';
    badgeLabel = isRecurr ? 'RECORRENTE' : 'PONTUAL';
    const targetLabel = p.subType === 'installment' ? 'reduzir o valor da parcela' : 'reduzir o prazo';
    const startDateLabel = getInstallmentMonthYear(p.firstPayment);
    const startDateSuffix = startDateLabel ? ` (${startDateLabel})` : '';
    if (isRecurr) {
      const frequencyText = p.frequency === 1 ? 'mensalmente' : `a cada ${p.frequency} parcelas`;
      desc = `Amortização recorrente de <span class="plan-val">${fmt.currency(p.value)}</span> para ${targetLabel} a partir da parcela <b>${p.firstPayment}</b>${startDateSuffix}, ${frequencyText} até a parcela <b>${p.lastPayment}</b>`;
    } else {
      desc = `Amortização única de <span class="plan-val">${fmt.currency(p.value)}</span> para ${targetLabel} na parcela <b>${p.firstPayment}</b>${startDateSuffix}`;
    }

    const overlaps = getOverlappingPlansForPlan(p, origIndex);
    if (overlaps.length > 0) {
      const sharedParcels = overlaps.map(o => `mês ${o.parcel}`).join(', ');
      extraBadgesHtml += `<span class="plan-badge plan-badge-accumulate" title="Soma com outra amortização no mesmo mês">⚡ Acumula no ${sharedParcels}</span>`;
    }
  } else if (p.type === 'fee') {
    badgeClass = 'plan-badge-fee';
    badgeLabel = 'TAXA / SEGURO';
    desc = `Taxa mensal de <span class="plan-val">${fmt.currency(p.value)}</span> da parcela <b>${p.firstPayment}</b> até <b>${p.lastPayment}</b>`;
  } else if (p.type === 'correction') {
    badgeClass = 'plan-badge-correction';
    badgeLabel = 'CORREÇÃO';
    const freqText = p.frequency > 1 ? `a cada ${p.frequency} meses` : 'mensal';
    desc = `Correção de <span class="plan-val">${fmt.percent(p.value)}</span> (${freqText}) da parcela <b>${p.firstPayment}</b> até <b>${p.lastPayment}</b>`;
  }

  return `
    <div class="plan-item" data-plan-id="${p.id || origIndex}">
      <div class="plan-desc">
        <span class="plan-badge ${badgeClass}">${badgeLabel}</span>
        ${extraBadgesHtml}
        <span>${desc}</span>
      </div>
      <div class="plan-item-actions">
        <button class="btn btn-icon btn-ghost" onclick="editPlan(${origIndex})" title="Editar plano">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
        <button class="btn btn-icon btn-danger-ghost" onclick="deletePlan(${origIndex})" title="Excluir plano">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>
    </div>
  `;
}

function renderPlansList() {
  const container = document.getElementById('plansListContainer');
  const countBadge = document.getElementById('plansCountBadge');
  if (!container) return;

  if (countBadge) countBadge.textContent = `${appState.plans.length} planos`;

  if (appState.plans.length === 0) {
    container.innerHTML = `
      <div class="empty-plans-state">
        <p>Nenhuma amortização extra, taxa ou correção adicionada.</p>
        <p style="font-size: 0.85rem; margin-top: 0.25rem;">Clique nos botões acima para adicionar e acelerar sua quitação!</p>
      </div>
    `;
    return;
  }

  // Mapear planos com seu índice original em appState.plans
  const mapped = appState.plans.map((p, idx) => ({ plan: p, origIndex: idx }));

  // Divisão entre Amortizações Extras e Taxas/Correções
  const amortPlans = mapped.filter(item => item.plan.type === 'amortization');
  const feeAndCorrPlans = mapped.filter(item => item.plan.type === 'fee' || item.plan.type === 'correction');

  // Amortizações: Passadas (<= parcela 20) vs Futuras (> parcela 20)
  const pastAmorts = amortPlans.filter(item => item.plan.firstPayment <= 20 && item.plan.lastPayment <= 20);
  const futureAmorts = amortPlans.filter(item => !(item.plan.firstPayment <= 20 && item.plan.lastPayment <= 20));

  // Taxas e Correções: Passadas (<= parcela 20) vs Futuras (> parcela 20)
  const pastFeesAndCorrs = feeAndCorrPlans.filter(item => item.plan.firstPayment <= 20 && item.plan.lastPayment <= 20);
  const futureFeesAndCorrs = feeAndCorrPlans.filter(item => !(item.plan.firstPayment <= 20 && item.plan.lastPayment <= 20));

  let html = '';

  // 1. COLLAPSE: TAXAS E CORREÇÕES MONETÁRIAS (PRIMEIRO)
  if (feeAndCorrPlans.length > 0) {
    html += `
      <details class="plans-group-collapse" open id="collapseFeesAndCorr">
        <summary class="plans-group-summary">
          <div class="plans-summary-left">
            <span class="plans-summary-icon">⚙️</span>
            <div>
              <div class="plans-summary-title">Taxas e Correções Monetárias (Seguros & TR)</div>
              <div class="plans-summary-sub">Encargos mensais de seguros (MIP/DFI) e taxas de correção (TR)</div>
            </div>
          </div>
          <div class="plans-summary-right">
            <span class="plans-summary-count">${feeAndCorrPlans.length} plano(s)</span>
            <svg class="plans-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </div>
        </summary>
        <div class="plans-group-body">
          <!-- Sub-collapse: Futuras / Projetadas (ABERTO por padrão) -->
          <details class="plans-sub-collapse" open>
            <summary class="plans-sub-summary">
              <span style="font-weight: 700; font-size: 0.85rem; color: var(--primary-600);">🔮 Taxas e Seguros Projetados (Futuros - a partir da #21)</span>
              <span class="plans-sub-count">${futureFeesAndCorrs.length} plano(s)</span>
            </summary>
            <div class="plans-sub-body">
              ${futureFeesAndCorrs.length > 0
                ? futureFeesAndCorrs.map(i => renderPlanCard(i.plan, i.origIndex)).join('')
                : '<p class="plans-empty-text">Nenhuma taxa futura cadastrada.</p>'}
            </div>
          </details>

          <!-- Sub-collapse: Passadas / Históricas (INICIALMENTE FECHADO - SEM 'open') -->
          <details class="plans-sub-collapse">
            <summary class="plans-sub-summary">
              <span style="font-weight: 700; font-size: 0.85rem; color: var(--text-muted);">📜 Taxas e Seguros Históricos (Passados - Parcelas #1 a #20)</span>
              <span class="plans-sub-count">${pastFeesAndCorrs.length} plano(s)</span>
            </summary>
            <div class="plans-sub-body">
              ${pastFeesAndCorrs.length > 0
                ? pastFeesAndCorrs.map(i => renderPlanCard(i.plan, i.origIndex)).join('')
                : '<p class="plans-empty-text">Nenhuma taxa passada cadastrada.</p>'}
            </div>
          </details>
        </div>
      </details>
    `;
  }

  // 2. COLLAPSE: AMORTIZAÇÕES EXTRAS PASSADAS (DEPOIS - COLLAPSADO / FECHADO INICIALMENTE)
  if (pastAmorts.length > 0) {
    html += `
      <details class="plans-group-collapse" id="collapsePastAmorts">
        <summary class="plans-group-summary">
          <div class="plans-summary-left">
            <span class="plans-summary-icon">📜</span>
            <div>
              <div class="plans-summary-title">Amortizações Extras Passadas (Histórico / Realizadas)</div>
              <div class="plans-summary-sub">Amortizações já executadas (parcelas #1 a #20) • Clique para expandir</div>
            </div>
          </div>
          <div class="plans-summary-right">
            <span class="plans-summary-count" style="background: var(--bg-card-subtle); color: var(--text-muted);">${pastAmorts.length} plano(s)</span>
            <svg class="plans-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </div>
        </summary>
        <div class="plans-group-body">
          ${pastAmorts.map(i => renderPlanCard(i.plan, i.origIndex)).join('')}
        </div>
      </details>
    `;
  }

  // 3. COLLAPSE: AMORTIZAÇÕES EXTRAS FUTURAS (POR FIM - ABERTO POR PADRÃO)
  if (futureAmorts.length > 0) {
    html += `
      <details class="plans-group-collapse" open id="collapseFutureAmorts">
        <summary class="plans-group-summary">
          <div class="plans-summary-left">
            <span class="plans-summary-icon">🎯</span>
            <div>
              <div class="plans-summary-title">Amortizações Extras Futuras (Planejadas)</div>
              <div class="plans-summary-sub">Aportes recorrentes e pontuais a partir da parcela #21</div>
            </div>
          </div>
          <div class="plans-summary-right">
            <span class="plans-summary-count">${futureAmorts.length} plano(s)</span>
            <svg class="plans-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </div>
        </summary>
        <div class="plans-group-body">
          ${futureAmorts.map(i => renderPlanCard(i.plan, i.origIndex)).join('')}
        </div>
      </details>
    `;
  }

  container.innerHTML = html;
  renderAmortizationTimeline();
}

function renderAmortizationTimeline(scheduleOverride) {
  const container = document.getElementById('amortizationTimeline');
  if (!container) return;

  const schedule = (scheduleOverride ||
    appState.result?.simulationWithAmortizationTable ||
    appState.result?.simulationTable ||
    [])
    .filter(row => row.date && Number(row.installment) > 0)
    .sort((a, b) => Number(a.installment) - Number(b.installment));
  const events = schedule.filter(row => Number(row.amortization) > 0);

  if (schedule.length === 0 || events.length === 0) {
    container.innerHTML = '<div class="amort-timeline-empty">Calcule uma simulação com amortizações para visualizar a linha do tempo.</div>';
    return;
  }

  const dateAtMidnight = date => new Date(`${String(date).substring(0, 10)}T00:00:00`);
  const startTime = dateAtMidnight(schedule[0].date).getTime();
  const endTime = dateAtMidnight(schedule[schedule.length - 1].date).getTime();
  const duration = Math.max(1, endTime - startTime);
  const timelineWidth = Math.max(760, (schedule.length - 1) * 32);
  const toPosition = date => {
    const time = dateAtMidnight(date).getTime();
    return Math.max(0, Math.min(100, ((time - startTime) / duration) * 100));
  };
  const today = new Date();
  const todayISO = today.toISOString().substring(0, 10);
  const todayPosition = toPosition(todayISO);
  const yearTicks = [];
  let previousYear = '';

  schedule.forEach(row => {
    const year = String(row.date).substring(0, 4);
    if (year !== previousYear) {
      yearTicks.push({ year, position: toPosition(row.date) });
      previousYear = year;
    }
  });

  const yearTickHtml = yearTicks.map(tick => `
    <span class="amort-timeline-year" style="left: ${tick.position}%;">${tick.year}</span>
  `).join('');
  const escapeTimelineText = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
  const eventDetails = events.map(row => ({
    row,
    contributors: getAmortizationContributorsForInstallment(Number(row.installment))
      .filter(plan => Number(plan.value) > 0)
  }));
  const renderEventTooltip = ({ row, contributors }) => {
    const eventDateISO = String(row.date).substring(0, 10);
    const date = escapeTimelineText(fmt.dateISOToBR(eventDateISO));
    const eventContributors = contributors.length > 0
      ? contributors
      : [{ name: 'Amortização aplicada', value: row.amortization, frequency: -1 }];
    const plannedTotal = eventContributors.reduce((total, plan) => total + Number(plan.value || 0), 0);
    const appliedTotal = Number(row.amortization) || 0;
    const contributionItems = eventContributors.map(plan => {
      const sourceType = plan.isReal ? 'REALIZADA' : Number(plan.frequency) > 0 ? 'RECORRENTE' : 'PONTUAL';
      const name = escapeTimelineText(plan.name || 'Aporte de amortização');
      return `
        <div class="amort-timeline-tooltip-contribution">
          <div>
            <span class="amort-timeline-tooltip-kind">${sourceType}</span>
            <span class="amort-timeline-tooltip-name">${name}</span>
          </div>
          <strong>${fmt.currency(plan.value)}</strong>
        </div>
      `;
    }).join('');
    const adjustmentNote = contributors.length > 0 && plannedTotal > appliedTotal + 0.01
      ? '<p class="amort-timeline-tooltip-note">O valor aplicado foi limitado ao saldo disponível.</p>'
      : '';

    return `
      <div class="amort-timeline-tooltip-heading">
        <span>${eventDateISO < todayISO ? 'AMORTIZAÇÃO REALIZADA' : 'AMORTIZAÇÃO PREVISTA'}</span>
        <strong>Parcela #${escapeTimelineText(row.installment)} <i>·</i> ${date}</strong>
      </div>
      <div class="amort-timeline-tooltip-list">
        <div class="amort-timeline-tooltip-list-title">
          ${eventContributors.length > 1 ? `Aportes acumulados (${eventContributors.length})` : 'Aporte desta parcela'}
        </div>
        ${contributionItems}
      </div>
      <div class="amort-timeline-tooltip-total">
        <span>${eventContributors.length > 1 ? 'Total acumulado' : 'Total amortizado'}</span>
        <strong>${fmt.currency(appliedTotal)}</strong>
      </div>
      ${adjustmentNote}
    `;
  };
  const eventHtml = eventDetails.map(({ row }, index) => {
    const monthYear = formatMonthYearShort(row.date);
    const label = `${monthYear} (#${row.installment}) • ${fmt.currency(row.amortization)}`;
    const stateClass = String(row.date).substring(0, 10) < todayISO ? 'past' : 'future';
    return `
      <button
        type="button"
        class="amort-timeline-point ${stateClass}"
        style="left: ${toPosition(row.date)}%;"
        data-event-index="${index}"
        aria-label="${escapeTimelineText(label)}"
        aria-describedby="amortTimelineTooltip"
      ></button>
    `;
  }).join('');

  container.innerHTML = `
    <div class="amort-timeline-scroll" tabindex="0" aria-label="Linha do tempo horizontal das amortizações">
      <div class="amort-timeline-track" style="width: ${timelineWidth}px;">
        <div class="amort-timeline-axis"></div>
        ${yearTickHtml}
        <div class="amort-timeline-today" style="left: ${todayPosition}%;">
          <span>HOJE<br>${fmt.dateISOToBR(todayISO)}</span>
        </div>
        ${eventHtml}
        <div class="amort-timeline-endpoints">
          <span>${formatMonthYearShort(schedule[0].date)}</span>
          <span>${formatMonthYearShort(schedule[schedule.length - 1].date)}</span>
        </div>
      </div>
    </div>
    <div
      class="amort-timeline-floating-card"
      id="amortTimelineTooltip"
      role="tooltip"
      aria-hidden="true"
      data-event-index="0"
      hidden
    >${renderEventTooltip(eventDetails[0])}</div>
  `;

  const tooltip = container.querySelector?.('#amortTimelineTooltip');
  if (!tooltip) return;

  const getEventPoint = event => event.target.closest?.('.amort-timeline-point');
  const positionTooltip = (point, event) => {
    const pointRect = point.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const x = Number.isFinite(event.clientX) ? event.clientX : pointRect.right;
    const y = Number.isFinite(event.clientY) ? event.clientY : pointRect.top;
    const viewportWidth = window.innerWidth || 1280;
    const viewportHeight = window.innerHeight || 800;
    const left = Math.max(8, Math.min(x + 16, viewportWidth - tooltipRect.width - 8));
    const top = Math.max(8, Math.min(y - tooltipRect.height - 14, viewportHeight - tooltipRect.height - 8));

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  };
  const showEventTooltip = event => {
    const point = getEventPoint(event);
    if (!point) return;
    const eventIndex = Number(point.dataset.eventIndex);
    const details = eventDetails[eventIndex];
    if (!details) return;

    if (tooltip.dataset.eventIndex !== String(eventIndex)) {
      tooltip.innerHTML = renderEventTooltip(details);
      tooltip.dataset.eventIndex = String(eventIndex);
    }
    tooltip.hidden = false;
    tooltip.setAttribute('aria-hidden', 'false');
    positionTooltip(point, event);
  };
  const moveEventTooltip = event => {
    const point = getEventPoint(event);
    if (point && !tooltip.hidden) positionTooltip(point, event);
  };
  const hideEventTooltip = event => {
    if (!getEventPoint(event)) return;
    const relatedPoint = event.relatedTarget?.closest?.('.amort-timeline-point');
    if (relatedPoint) return;
    tooltip.hidden = true;
    tooltip.setAttribute('aria-hidden', 'true');
  };

  container.onpointerover = showEventTooltip;
  container.onpointermove = moveEventTooltip;
  container.onpointerout = hideEventTooltip;
  container.onfocusin = showEventTooltip;
  container.onfocusout = hideEventTooltip;
}

window.renderPlansList = renderPlansList;

window.deletePlan = function(index) {
  appState.plans.splice(index, 1);
  saveCurrentStateToStorage();
  renderPlansList();
  fetchSimulationData();
};

window.editPlan = function(index) {
  const p = appState.plans[index];
  if (!p) return;
  editingPlanIndex = index;

  if (p.type === 'amortization') {
    openAmortizationModal(p);
  } else if (p.type === 'fee') {
    openFeeModal(p);
  } else if (p.type === 'correction') {
    openCorrectionModal(p);
  }
};

window.clearAllPlans = function() {
  if (confirm('Deseja realmente remover todos os planos de amortização e encargos?')) {
    appState.plans = [];
    saveCurrentStateToStorage();
    renderPlansList();
    fetchSimulationData();
  }
};

window.restoreDefaultScenario = async function() {
  if (confirm('Deseja restaurar o cenário padrão global do simulador?')) {
    try {
      const res = await fetch('./default-scenario.json?v=' + Date.now(), { cache: 'no-cache' });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.loanAmount === 'number') {
          Object.assign(DEFAULT_USER_SCENARIO, data);
          if (data.updatedAt) {
            localStorage.setItem('simulador_applied_default_ts', data.updatedAt);
          }
        }
      }
    } catch (e) {}

    if (typeof unmarkScenarioDeleted === 'function' && DEFAULT_USER_SCENARIO.name) {
      unmarkScenarioDeleted(DEFAULT_USER_SCENARIO.name);
    }
    appState.plans = JSON.parse(JSON.stringify(DEFAULT_USER_SCENARIO.plans));
    appState.loanAmount = DEFAULT_USER_SCENARIO.loanAmount;
    appState.interestRate = DEFAULT_USER_SCENARIO.interestRate;
    appState.interestRateType = DEFAULT_USER_SCENARIO.interestRateType ?? 0;
    appState.numberOfInstallments = DEFAULT_USER_SCENARIO.numberOfInstallments;
    appState.date = DEFAULT_USER_SCENARIO.date;
    appState.amortizationSystemType = DEFAULT_USER_SCENARIO.amortizationSystemType ?? 0;
    appState.name = DEFAULT_USER_SCENARIO.name || 'Cenário Padrão';
    saveCurrentStateToStorage();
    syncFormInputsFromState();
    renderPlansList();
    fetchSimulationData();
    showToast('Cenário padrão global restaurado!', 'success');
  }
};

// Results Rendering
function renderResults() {
  if (!appState.result) return;
  const standard = appState.result.summaryResult;
  const withAmort = appState.result.summaryWithAmortizationResult || standard;

  // Hero Achievement Banner
  const heroEl = document.getElementById('achievementHero');
  if (heroEl && standard && withAmort) {
    const savedMoney = Math.max(0, standard.totalAmountPayable - withAmort.totalAmountPayable);
    const reducedInstallments = Math.max(0, standard.numberOfInstallments - withAmort.numberOfInstallments);
    const finalDate = appState.result.simulationWithAmortizationTable?.[appState.result.simulationWithAmortizationTable.length - 1]?.date;
    const finalDateText = fmt.dateISOToMonthYear(finalDate);

    const progressPct = Math.min(100, Math.round((reducedInstallments / standard.numberOfInstallments) * 100));

    heroEl.innerHTML = `
      <div class="achievement-content">
        <div class="achievement-top">
          <div class="achievement-title-area">
            <div class="achievement-icon">🏆</div>
            <div>
              <div class="achievement-headline">Quitação em ${finalDateText}!</div>
              <div class="achievement-sub">Com sua estratégia de amortização antecipada, você reduziu anos de dívida!</div>
            </div>
          </div>
        </div>

        <div class="achievement-stats-row">
          <div class="stat-pill">
            <div class="stat-pill-label">Economia Total em Juros e Custos</div>
            <div class="stat-pill-val green">${fmt.currency(savedMoney)}</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-label">Parcelas Eliminadas</div>
            <div class="stat-pill-val">${reducedInstallments} parcelas (${fmt.number(reducedInstallments / 12, 1)} anos a menos)</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-label">Total Pago no Financiamento</div>
            <div class="stat-pill-val">${fmt.currency(withAmort.totalAmountPayable)}</div>
          </div>
          <div class="stat-pill">
            <div class="stat-pill-label">Prazo Final Real</div>
            <div class="stat-pill-val">${withAmort.numberOfInstallments} meses (${fmt.number(withAmort.numberOfInstallments / 12, 1)} anos)</div>
          </div>
        </div>

        <div class="progress-container">
          <div class="progress-labels">
            <span>Tempo Eliminado: ${progressPct}% do contrato cortado!</span>
            <span>${withAmort.numberOfInstallments} de ${standard.numberOfInstallments} parcelas originais</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${progressPct}%;"></div>
          </div>
        </div>
      </div>
    `;
    heroEl.style.display = 'block';
  }

  // Side-by-Side Comparison Cards
  const comparisonEl = document.getElementById('comparisonContainer');
  if (comparisonEl && standard && withAmort) {
    const interestSaved = Math.max(0, standard.totalInterestAmount - withAmort.totalInterestAmount);

    comparisonEl.innerHTML = `
      <!-- Sem Antecipação -->
      <div class="compare-card">
        <div class="compare-header standard">
          <div class="compare-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Sem Antecipação de Pagamento
          </div>
        </div>
        <div class="compare-body">
          <div class="compare-row"><span class="lbl">Valor Financiado:</span><span class="val">${fmt.currency(standard.loanAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Total de Juros:</span><span class="val">${fmt.currency(standard.totalInterestAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Total em Taxas / Seguros:</span><span class="val">${fmt.currency(standard.totalFees)}</span></div>
          <div class="compare-row"><span class="lbl">Correção Monetária:</span><span class="val">${fmt.currency(standard.totalCorrectionValue)}</span></div>
          <div class="compare-row"><span class="lbl">Amortização Extra:</span><span class="val">R$ 0,00</span></div>
          <div class="compare-row"><span class="lbl">Valor da 1ª Parcela:</span><span class="val">${fmt.currency(standard.firstInstallmentAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Valor da Última Parcela:</span><span class="val">${fmt.currency(standard.finalInstallmentAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Prazo Contratado:</span><span class="val">${standard.numberOfInstallments} parcelas (${Math.round(standard.numberOfInstallments / 12)} anos)</span></div>
          <div class="compare-row total"><span class="lbl">Total a Ser Pago:</span><span class="val">${fmt.currency(standard.totalAmountPayable)}</span></div>
        </div>
      </div>

      <!-- Com Antecipação -->
      <div class="compare-card featured">
        <div class="compare-header accelerated">
          <div class="compare-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            Com Antecipação & Amortizações
          </div>
          <span class="api-badge recommended">Recomendado</span>
        </div>
        <div class="compare-body">
          <div class="compare-row"><span class="lbl">Valor Financiado:</span><span class="val">${fmt.currency(withAmort.loanAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Total de Juros:</span><span class="val" style="color: var(--success-600); font-weight: 700;">${fmt.currency(withAmort.totalInterestAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Total em Taxas / Seguros:</span><span class="val">${fmt.currency(withAmort.totalFees)}</span></div>
          <div class="compare-row"><span class="lbl">Correção Monetária:</span><span class="val">${fmt.currency(withAmort.totalCorrectionValue)}</span></div>
          <div class="compare-row"><span class="lbl">Amortizações Extras:</span><span class="val">${fmt.currency(withAmort.totalAmortization)}</span></div>
          <div class="compare-row"><span class="lbl">Valor da 1ª Parcela:</span><span class="val">${fmt.currency(withAmort.firstInstallmentAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Valor da Última Parcela:</span><span class="val">${fmt.currency(withAmort.finalInstallmentAmount)}</span></div>
          <div class="compare-row"><span class="lbl">Prazo Real de Quitação:</span><span class="val" style="color: var(--success-600); font-weight: 700;">${withAmort.numberOfInstallments} parcelas (${fmt.number(withAmort.numberOfInstallments / 12, 1)} anos)</span></div>
          <div class="compare-row total"><span class="lbl">Total a Ser Pago:</span><span class="val">${fmt.currency(withAmort.totalAmountPayable)}</span></div>
        </div>
      </div>
    `;
  }

  // Render Charts
  renderSvgCharts();

  // Render Table
  renderDetailedTable();
}

// Lightweight Zero-Dependency SVG Charts
function renderSvgCharts() {
  if (!appState.result) return;
  const standardTable = appState.result.simulationTable || [];
  const amortTable = appState.result.simulationWithAmortizationTable || standardTable;

  // Chart 1: Curva do Saldo Devedor
  const balanceContainer = document.getElementById('balanceChartContainer');
  if (balanceContainer) {
    const width = 600;
    const height = 230;
    const padding = { top: 20, right: 30, bottom: 35, left: 65 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxInstallments = Math.max(standardTable.length, 1);
    const maxBalance = Math.max(appState.loanAmount, standardTable[0]?.outstandingBalance || 0);

    function getPoints(table) {
      return table.map(row => {
        const x = padding.left + (row.installment / maxInstallments) * chartW;
        const y = padding.top + chartH - (row.outstandingBalance / maxBalance) * chartH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
    }

    const pointsStd = getPoints(standardTable);
    const pointsAmort = getPoints(amortTable);

    // Generate Y-axis gridlines
    let yGridHtml = '';
    for (let i = 0; i <= 4; i++) {
      const val = (maxBalance * i) / 4;
      const y = padding.top + chartH - (i / 4) * chartH;
      yGridHtml += `
        <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="var(--border-color)" stroke-dasharray="3,3" />
        <text x="${padding.left - 8}" y="${y + 4}" fill="var(--text-muted)" font-size="10" text-anchor="end">${(val / 1000).toFixed(0)}k</text>
      `;
    }

    // Generate X-axis labels
    let xGridHtml = '';
    const xStep = Math.ceil(maxInstallments / 6);
    for (let k = 0; k <= maxInstallments; k += xStep) {
      const x = padding.left + (k / maxInstallments) * chartW;
      xGridHtml += `
        <text x="${x}" y="${height - 10}" fill="var(--text-muted)" font-size="10" text-anchor="middle">mês ${k}</text>
      `;
    }

    balanceContainer.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" class="balance-chart-svg">
        ${yGridHtml}
        ${xGridHtml}
        <!-- Standard curve -->
        <polyline points="${pointsStd}" fill="none" stroke="var(--chart-line-std, #94a3b8)" stroke-width="2.5" stroke-dasharray="5,4" />
        <!-- Accelerated curve -->
        <polyline points="${pointsAmort}" fill="none" stroke="var(--chart-line-amort, #10b981)" stroke-width="3.5" />
      </svg>
    `;
  }

  // Chart 2: Composição Financeira Donut Chart
  const costContainer = document.getElementById('costChartContainer');
  if (costContainer) {
    const withAmort = appState.result.summaryWithAmortizationResult || appState.result.summaryResult;
    const principal = withAmort.loanAmount;
    const interest = withAmort.totalInterestAmount;
    const fees = withAmort.totalFees;
    const corr = withAmort.totalCorrectionValue;
    const total = principal + interest + fees + corr;

    const pInterest = ((interest / total) * 100).toFixed(1);
    const pPrincipal = ((principal / total) * 100).toFixed(1);
    const pFees = (((fees + corr) / total) * 100).toFixed(1);

    costContainer.innerHTML = `
      <div class="donut-content-layout">
        <div class="donut-visual-box">
          <svg viewBox="0 0 160 160" class="donut-svg">
            <circle cx="80" cy="80" r="55" fill="transparent" stroke="var(--border-color)" stroke-width="22" />
            <!-- Principal -->
            <circle cx="80" cy="80" r="55" fill="transparent" stroke="var(--chart-donut-1, #2563eb)" stroke-width="22"
              stroke-dasharray="${(pPrincipal * 3.45).toFixed(1)} 345" stroke-dashoffset="0" transform="rotate(-90 80 80)" />
            <!-- Juros -->
            <circle cx="80" cy="80" r="55" fill="transparent" stroke="var(--chart-donut-2, #f59e0b)" stroke-width="22"
              stroke-dasharray="${(pInterest * 3.45).toFixed(1)} 345" stroke-dashoffset="-${(pPrincipal * 3.45).toFixed(1)}" transform="rotate(-90 80 80)" />
            <!-- Taxas/Correcao -->
            <circle cx="80" cy="80" r="55" fill="transparent" stroke="var(--chart-donut-3, #ec4899)" stroke-width="22"
              stroke-dasharray="${(pFees * 3.45).toFixed(1)} 345" stroke-dashoffset="-${((Number(pPrincipal) + Number(pInterest)) * 3.45).toFixed(1)}" transform="rotate(-90 80 80)" />
          </svg>
          <div class="donut-center-badge">
            <span class="donut-center-label">Custo Total</span>
            <span class="donut-center-val">${fmt.currencyCompact(total)}</span>
          </div>
        </div>

        <div class="donut-legend-box">
          <div class="donut-legend-row">
            <div class="donut-legend-tag">
              <span class="donut-dot" style="background: var(--chart-donut-1, #2563eb);"></span>
              <span class="donut-name">Imóvel Financiado</span>
            </div>
            <div class="donut-legend-values">
              <span class="donut-val"><b>${fmt.currency(principal)}</b></span>
              <span class="donut-pct">${pPrincipal}%</span>
            </div>
          </div>
          <div class="donut-legend-row">
            <div class="donut-legend-tag">
              <span class="donut-dot" style="background: var(--chart-donut-2, #f59e0b);"></span>
              <span class="donut-name">Juros ao Banco</span>
            </div>
            <div class="donut-legend-values">
              <span class="donut-val"><b>${fmt.currency(interest)}</b></span>
              <span class="donut-pct">${pInterest}%</span>
            </div>
          </div>
          <div class="donut-legend-row">
            <div class="donut-legend-tag">
              <span class="donut-dot" style="background: var(--chart-donut-3, #ec4899);"></span>
              <span class="donut-name">Taxas, Seguros & TR</span>
            </div>
            <div class="donut-legend-values">
              <span class="donut-val"><b>${fmt.currency(fees + corr)}</b></span>
              <span class="donut-pct">${pFees}%</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

// Detailed Table & Pagination
function renderDetailedTable() {
  if (!appState.result) return;
  const isWithAmort = appState.activeTableTab === 'withAmort';
  const sourceTable = isWithAmort
    ? (appState.result.simulationWithAmortizationTable || appState.result.simulationTable || [])
    : (appState.result.simulationTable || []);

  const tbody = document.getElementById('tableBody');
  const countEl = document.getElementById('tableTotalCount');
  const paginationControls = document.getElementById('paginationControls');
  if (!tbody) return;

  // Filter rows
  let filtered = sourceTable;
  if (appState.tableSearchTerm) {
    const term = appState.tableSearchTerm.trim().toLowerCase();
    filtered = sourceTable.filter(r => String(r.installment).includes(term) || fmt.dateISOToBR(r.date).includes(term));
  }

  if (countEl) countEl.textContent = `${filtered.length} parcelas registradas`;

  // Paginate
  const totalPages = Math.max(1, Math.ceil(filtered.length / appState.tablePageSize));
  if (appState.tablePage > totalPages) appState.tablePage = totalPages;
  const startIndex = (appState.tablePage - 1) * appState.tablePageSize;
  const pageRows = filtered.slice(startIndex, startIndex + appState.tablePageSize);

  let html = '';
  pageRows.forEach(row => {
    const hasExtra = row.amortization > 0;
    let extraCellHtml = '-';
    if (hasExtra) {
      const plans = getPlansForInstallment(row.installment);
      if (plans.length > 1) {
        const parts = plans.map(p => `${fmt.currency(p.value)} (${p.frequency > 0 ? 'recorrente' : 'pontual'})`).join(' + ');
        extraCellHtml = `
          <div style="font-weight: 700; color: var(--success-600);">${fmt.currency(row.amortization)}</div>
          <div style="font-size: 0.72rem; color: var(--success-700); font-weight: 600; margin-top: 2px;" title="${parts}">
            ⚡ ${parts}
          </div>
        `;
      } else {
        const p = plans[0];
        const tag = p ? (p.frequency > 0 ? 'recorrente' : 'pontual') : '';
        extraCellHtml = `
          <div style="font-weight: 700; color: var(--success-600);">${fmt.currency(row.amortization)}</div>
          ${tag ? `<div style="font-size: 0.7rem; color: var(--text-muted); font-weight: normal;">${tag}</div>` : ''}
        `;
      }
    }

    const isPaid = row.installment > 0 && row.installment <= 20;
    const statusBadge = isPaid
      ? '<span class="status-badge-paga">Paga</span>'
      : (row.installment > 20 ? '<span class="status-badge-proj">Projetada</span>' : '');

    html += `
      <tr class="${hasExtra ? 'has-extra-amort' : ''}">
        <td><div style="display: flex; align-items: center;"><b>${row.installment}</b>${statusBadge}</div></td>
        <td>${fmt.dateISOToBR(row.date)}</td>
        <td>${fmt.currency(row.installmentAmountWithFee)}</td>
        <td>${fmt.currency(row.monthlyAmortization)}</td>
        <td>${fmt.currency(row.interestAmount)}</td>
        <td>${fmt.currency(row.fee)}</td>
        <td>${fmt.currency(row.monetaryCorrectionValue)}</td>
        <td class="extra-val">${extraCellHtml}</td>
        <td><b>${fmt.currency(row.outstandingBalance)}</b></td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  // Pagination buttons
  if (paginationControls) {
    paginationControls.innerHTML = `
      <button class="btn btn-sm btn-secondary" ${appState.tablePage <= 1 ? 'disabled' : ''} onclick="changePage(1)">&laquo;</button>
      <button class="btn btn-sm btn-secondary" ${appState.tablePage <= 1 ? 'disabled' : ''} onclick="changePage(${appState.tablePage - 1})">&lsaquo;</button>
      <span style="font-weight: 600; padding: 0 0.5rem;">Página ${appState.tablePage} de ${totalPages}</span>
      <button class="btn btn-sm btn-secondary" ${appState.tablePage >= totalPages ? 'disabled' : ''} onclick="changePage(${appState.tablePage + 1})">&rsaquo;</button>
      <button class="btn btn-sm btn-secondary" ${appState.tablePage >= totalPages ? 'disabled' : ''} onclick="changePage(${totalPages})">&raquo;</button>
    `;
  }
}

window.changePage = function(p) {
  appState.tablePage = p;
  renderDetailedTable();
};

window.switchTableTab = function(tabName) {
  appState.activeTableTab = tabName;
  appState.tablePage = 1;
  const tabWith = document.getElementById('tabWithAmort');
  const tabWithout = document.getElementById('tabWithoutAmort');
  if (tabWith) tabWith.className = `tab-btn ${tabName === 'withAmort' ? 'active' : ''}`;
  if (tabWithout) tabWithout.className = `tab-btn ${tabName === 'withoutAmort' ? 'active' : ''}`;
  renderDetailedTable();
};

window.onTableSearchInput = function(e) {
  appState.tableSearchTerm = e.target.value;
  appState.tablePage = 1;
  renderDetailedTable();
};

// CSV Export
window.exportTableToCSV = function() {
  if (!appState.result) return;
  const isWithAmort = appState.activeTableTab === 'withAmort';
  const table = isWithAmort ? appState.result.simulationWithAmortizationTable : appState.result.simulationTable;
  if (!table || table.length === 0) return;

  const headers = ['Parcela', 'Data', 'Prestação (R$)', 'Amortização Ordinária (R$)', 'Juros (R$)', 'Taxa/Seguro (R$)', 'Correção (R$)', 'Amortização Extra (R$)', 'Saldo Devedor (R$)'];
  const rows = table.map(r => [
    r.installment,
    fmt.dateISOToBR(r.date),
    r.installmentAmountWithFee.toFixed(2),
    r.monthlyAmortization.toFixed(2),
    r.interestAmount.toFixed(2),
    r.fee.toFixed(2),
    r.monetaryCorrectionValue.toFixed(2),
    (r.amortization || 0).toFixed(2),
    r.outstandingBalance.toFixed(2)
  ]);

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `simulacao_amortizacao_${isWithAmort ? 'com_antecipacao' : 'padrao'}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('Planilha CSV gerada para download!', 'success');
};

// Print
window.printReport = function() {
  window.print();
};

// Modal Logic
let editingPlanIndex = null;

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
  editingPlanIndex = null;
}

window.closeModal = closeModal;

// Modal 1: Amortização Extra
window.openAmortizationModal = function(existingPlan = null) {
  editingPlanIndex = existingPlan ? appState.plans.indexOf(existingPlan) : null;
  const modal = document.getElementById('modalAmortization');
  if (!modal) return;

  const isTermRadio = document.getElementById('modalAmortTypeTerm');
  const isInstRadio = document.getElementById('modalAmortTypeInst');
  const valInput = document.getElementById('modalAmortValue');
  const startInput = document.getElementById('modalAmortFirstPayment');
  const isRecurringCheck = document.getElementById('modalAmortIsRecurring');
  const recurrBlock = document.getElementById('modalAmortRecurrBlock');
  const endInput = document.getElementById('modalAmortLastPayment');
  const freqInput = document.getElementById('modalAmortFreq');

  if (existingPlan) {
    if (existingPlan.subType === 'installment') {
      isInstRadio.checked = true;
      selectRadioCard('modalAmortTypeInst');
    } else {
      isTermRadio.checked = true;
      selectRadioCard('modalAmortTypeTerm');
    }
    valInput.value = fmt.currency(existingPlan.value);
    startInput.value = existingPlan.firstPayment;
    const isRecurr = existingPlan.frequency > 0;
    isRecurringCheck.checked = isRecurr;
    recurrBlock.style.display = isRecurr ? 'grid' : 'none';
    endInput.value = existingPlan.lastPayment || appState.numberOfInstallments;
    freqInput.value = existingPlan.frequency > 0 ? existingPlan.frequency : 1;
  } else {
    isTermRadio.checked = true;
    selectRadioCard('modalAmortTypeTerm');
    valInput.value = 'R$ 2.800,00';
    startInput.value = '1';
    isRecurringCheck.checked = false;
    recurrBlock.style.display = 'none';
    endInput.value = appState.numberOfInstallments;
    freqInput.value = '1';
  }

  modal.classList.add('active');
};

window.saveAmortizationModal = function() {
  const isTerm = document.getElementById('modalAmortTypeTerm').checked;
  const val = fmt.parseCurrency(document.getElementById('modalAmortValue').value);
  const firstPayment = parseInt(document.getElementById('modalAmortFirstPayment').value, 10) || 0;
  const isRecurring = document.getElementById('modalAmortIsRecurring').checked;
  const lastPayment = isRecurring ? (parseInt(document.getElementById('modalAmortLastPayment').value, 10) || appState.numberOfInstallments) : firstPayment;
  const frequency = isRecurring ? (parseInt(document.getElementById('modalAmortFreq').value, 10) || 1) : -1;

  if (val <= 0) {
    alert('Por favor informe um valor válido para amortização.');
    return;
  }

  const planObj = {
    id: `plan_${Date.now()}`,
    type: 'amortization',
    subType: isTerm ? 'term' : 'installment',
    name: 'Amortização Extra',
    value: val,
    firstPayment,
    lastPayment,
    frequency
  };

  if (editingPlanIndex !== null && editingPlanIndex >= 0) {
    appState.plans[editingPlanIndex] = planObj;
  } else {
    appState.plans.push(planObj);
  }

  closeModal('modalAmortization');
  saveCurrentStateToStorage();
  renderPlansList();
  fetchSimulationData();
};

// Modal 2: Taxa / Seguro
window.openFeeModal = function(existingPlan = null) {
  editingPlanIndex = existingPlan ? appState.plans.indexOf(existingPlan) : null;
  const modal = document.getElementById('modalFee');
  if (!modal) return;

  const valInput = document.getElementById('modalFeeValue');
  const startInput = document.getElementById('modalFeeFirstPayment');
  const endInput = document.getElementById('modalFeeLastPayment');

  if (existingPlan) {
    valInput.value = fmt.currency(existingPlan.value);
    startInput.value = existingPlan.firstPayment;
    endInput.value = existingPlan.lastPayment;
  } else {
    valInput.value = 'R$ 40,00';
    startInput.value = '0';
    endInput.value = appState.numberOfInstallments;
  }

  modal.classList.add('active');
};

window.saveFeeModal = function() {
  const val = fmt.parseCurrency(document.getElementById('modalFeeValue').value);
  const firstPayment = parseInt(document.getElementById('modalFeeFirstPayment').value, 10) || 0;
  const lastPayment = parseInt(document.getElementById('modalFeeLastPayment').value, 10) || appState.numberOfInstallments;

  const planObj = {
    id: `fee_${Date.now()}`,
    type: 'fee',
    name: 'Taxa / Seguro Mensal',
    value: val,
    firstPayment,
    lastPayment,
    frequency: 1
  };

  if (editingPlanIndex !== null && editingPlanIndex >= 0) {
    appState.plans[editingPlanIndex] = planObj;
  } else {
    appState.plans.push(planObj);
  }

  closeModal('modalFee');
  saveCurrentStateToStorage();
  renderPlansList();
  fetchSimulationData();
};

// Modal 3: Correção Monetária
window.openCorrectionModal = function(existingPlan = null) {
  editingPlanIndex = existingPlan ? appState.plans.indexOf(existingPlan) : null;
  const modal = document.getElementById('modalCorrection');
  if (!modal) return;

  const valInput = document.getElementById('modalCorrectionValue');
  const startInput = document.getElementById('modalCorrectionFirstPayment');
  const endInput = document.getElementById('modalCorrectionLastPayment');
  const freqInput = document.getElementById('modalCorrectionFreq');

  if (existingPlan) {
    valInput.value = String(existingPlan.value);
    startInput.value = existingPlan.firstPayment;
    endInput.value = existingPlan.lastPayment;
    freqInput.value = existingPlan.frequency || 1;
  } else {
    valInput.value = '0.17';
    startInput.value = '0';
    endInput.value = appState.numberOfInstallments;
    freqInput.value = '1';
  }

  modal.classList.add('active');
};

window.saveCorrectionModal = function() {
  const val = parseFloat(document.getElementById('modalCorrectionValue').value.replace(',', '.')) || 0;
  const firstPayment = parseInt(document.getElementById('modalCorrectionFirstPayment').value, 10) || 0;
  const lastPayment = parseInt(document.getElementById('modalCorrectionLastPayment').value, 10) || appState.numberOfInstallments;
  const frequency = parseInt(document.getElementById('modalCorrectionFreq').value, 10) || 1;

  const planObj = {
    id: `corr_${Date.now()}`,
    type: 'correction',
    name: 'Correção Monetária (TR/IPCA)',
    value: val,
    firstPayment,
    lastPayment,
    frequency
  };

  if (editingPlanIndex !== null && editingPlanIndex >= 0) {
    appState.plans[editingPlanIndex] = planObj;
  } else {
    appState.plans.push(planObj);
  }

  closeModal('modalCorrection');
  saveCurrentStateToStorage();
  renderPlansList();
  fetchSimulationData();
};

// Helper for Radio Cards
window.selectRadioCard = function(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.checked = true;
  const parent = input.closest('.radio-cards-row');
  if (parent) {
    parent.querySelectorAll('.radio-card-label').forEach(lbl => lbl.classList.remove('selected'));
    input.closest('.radio-card-label').classList.add('selected');
  }
};

// Modal 4: Cenários Salvos (Multi-Scenario Manager)
window.openScenariosModal = function() {
  const modal = document.getElementById('modalScenarios');
  if (!modal) return;
  renderScenariosList();
  modal.classList.add('active');
};

function renderScenariosList() {
  const container = document.getElementById('scenariosListContainer');
  if (!container) return;
  const scenarios = getSavedScenarios();
  const keys = Object.keys(scenarios);

  if (keys.length === 0) {
    container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Nenhum cenário salvo ainda.</p>`;
    return;
  }

  let html = '';
  keys.forEach(k => {
    const sc = scenarios[k];
    const isCurrent = appState.name === k;
    html += `
      <div class="scenario-item">
        <div>
          <div class="scenario-name">${sc.name || k} ${isCurrent ? '<span class="api-badge" style="font-size: 0.7rem;">Atual</span>' : ''}</div>
          <div class="scenario-meta">
            ${fmt.currency(sc.loanAmount)} • ${sc.amortizationSystemType === 0 ? 'SAC' : 'Price'} • ${sc.plans?.length || 0} planos
          </div>
        </div>
        <div style="display: flex; gap: 0.4rem; align-items: center;">
          <button class="btn btn-sm btn-primary" onclick="loadScenario('${encodeURIComponent(k)}')">Carregar</button>
          <button class="btn btn-sm btn-danger-ghost" onclick="deleteScenario('${encodeURIComponent(k)}')" title="Excluir este cenário" style="display: inline-flex; align-items: center; gap: 0.3rem; color: var(--danger-600); border-color: rgba(239, 68, 68, 0.25);">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            <span>Excluir</span>
          </button>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}
window.renderPlansList = renderPlansList;

window.saveNewScenarioPrompt = function() {
  const name = prompt('Informe um nome para o cenário:', appState.name || 'Meu Cenário');
  if (!name) return;
  saveScenarioToStorage(name, {
    name,
    loanAmount: appState.loanAmount,
    date: appState.date,
    amortizationSystemType: appState.amortizationSystemType,
    interestRate: appState.interestRate,
    interestRateType: appState.interestRateType,
    numberOfInstallments: appState.numberOfInstallments,
    plans: appState.plans
  });
  appState.name = name;
  saveCurrentStateToStorage();
  renderScenariosList();
  showToast(`Cenário "${name}" salvo!`, 'success');
};

window.loadScenario = function(encodedKey) {
  const key = decodeURIComponent(encodedKey);
  const scenarios = getSavedScenarios();
  const sc = scenarios[key];
  if (!sc) return;

  appState = {
    ...appState,
    ...sc,
    name: key
  };

  saveCurrentStateToStorage();
  syncFormInputsFromState();
  renderPlansList();
  closeModal('modalScenarios');
  fetchSimulationData();
  showToast(`Cenário "${key}" carregado!`, 'success');
};

window.deleteScenario = function(encodedKey) {
  const key = decodeURIComponent(encodedKey);
  if (confirm(`Deseja realmente excluir o cenário "${key}"?`)) {
    deleteScenarioFromStorage(key);
    // Se o cenário excluído for o ativo, carregar outro existente
    if (appState.name === key) {
      const remaining = Object.keys(getSavedScenarios());
      if (remaining.length > 0) {
        window.loadScenario(encodeURIComponent(remaining[0]));
      } else {
        appState.name = 'Cenário Personalizado';
      }
    }
    renderScenariosList();
    showToast(`Cenário "${key}" excluído com sucesso!`, 'info');
  }
};

window.exportBackupJson = function() {
  const scenarios = getSavedScenarios();
  const backupData = {
    scenarios: scenarios,
    realLedger: window.realLedgerState || null
  };
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute('href', dataStr);
  dlAnchor.setAttribute('download', `backup_cenarios_amortizacao_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  dlAnchor.remove();
  showToast('Backup completo (Cenários + Extrato Real) exportado!', 'success');
};

window.importBackupJson = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (typeof imported === 'object') {
        let scenariosToMerge = imported;
        if (imported.scenarios && typeof imported.scenarios === 'object') {
          scenariosToMerge = imported.scenarios;
        }
        if (typeof scenariosToMerge === 'object') {
          Object.keys(scenariosToMerge).forEach(unmarkScenarioDeleted);
        }
        const current = getSavedScenarios();
        const merged = { ...current, ...scenariosToMerge };
        localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(merged));
        localStorage.setItem('simulador_scenarios', JSON.stringify(merged));
        renderScenariosList();

        if (imported.realLedger && Array.isArray(imported.realLedger.transactions)) {
          window.realLedgerState = imported.realLedger;
          localStorage.setItem('amort_real_ledger_v2', JSON.stringify(imported.realLedger));
          if (window.renderRealLedger) window.renderRealLedger();
        }

        if (window.cloudSync && typeof window.cloudSync.pushToCloud === 'function' && window.cloudSync.getPin()) {
          window.cloudSync.pushToCloud({ silent: true });
        }

        showToast('Cenários e histórico importados com sucesso!', 'success');
      }
    } catch (err) {
      alert('Arquivo JSON inválido.');
    }
  };
  reader.readAsText(file);
};

window.downloadDefaultScenarioJson = function() {
  const toExport = {
    name: appState.name || 'Financiamento Padrão',
    version: '2.0',
    updatedAt: new Date().toISOString(),
    loanAmount: appState.loanAmount,
    date: appState.date,
    amortizationSystemType: appState.amortizationSystemType,
    interestRate: appState.interestRate,
    interestRateType: appState.interestRateType,
    numberOfInstallments: appState.numberOfInstallments,
    plans: appState.plans
  };
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(toExport, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute('href', dataStr);
  dlAnchor.setAttribute('download', 'default-scenario.json');
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  dlAnchor.remove();
  showToast('Arquivo default-scenario.json baixado!', 'success');
};

window.importAndSetAsGlobalDefault = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      let imported = JSON.parse(e.target.result);
      if (!imported.loanAmount && typeof imported === 'object') {
        const firstKey = Object.keys(imported)[0];
        if (firstKey && imported[firstKey]?.loanAmount) {
          imported = imported[firstKey];
        }
      }
      if (typeof imported.loanAmount !== 'number' || !Array.isArray(imported.plans)) {
        alert('O arquivo selecionado não contém uma estrutura válida de financiamento (requer loanAmount e lista de plans).');
        return;
      }

      imported.updatedAt = new Date().toISOString();

      // Update appState
      appState = {
        ...appState,
        ...imported,
        name: imported.name || 'Cenário Padrão'
      };

      // Update DEFAULT_USER_SCENARIO in memory
      Object.assign(DEFAULT_USER_SCENARIO, imported);

      // Save to localStorage
      saveCurrentStateToStorage();
      localStorage.setItem('simulador_applied_default_ts', imported.updatedAt);
      syncFormInputsFromState();
      renderPlansList();
      fetchSimulationData();
      closeModal('modalScenarios');

      // Trigger download of default-scenario.json with this data
      downloadDefaultScenarioJson();

      alert(
        '✅ Cenário importado com sucesso!\n\n' +
        'O arquivo "default-scenario.json" foi baixado para o seu computador.\n\n' +
        '📌 Para torná-lo o padrão de TODOS os visitantes no Cloudflare Pages:\n' +
        '1. Salve este arquivo "default-scenario.json" na pasta do projeto.\n' +
        '2. Envie para o GitHub executando:\n' +
        '   git add default-scenario.json\n' +
        '   git commit -m "chore: atualizar cenario padrao global"\n' +
        '   git push\n\n' +
        'O Cloudflare Pages atualizará automaticamente o padrão para todos os acessos do mundo!'
      );
    } catch (err) {
      alert('Erro ao importar JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
};

// Dark / Light Theme
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEYS.THEME, next);
  updateThemeIcon(next);
  if (appState.result) {
    renderSvgCharts();
  }
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('btnThemeToggle');
  if (!btn) return;
  if (theme === 'dark') {
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  } else {
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  }
}

// Main Tabs Switcher
window.switchMainTab = function(tabName) {
  appState.activeMainTab = tabName;
  localStorage.setItem('simulador_active_main_tab', tabName);
  updateMainTabsView();
};

function updateMainTabsView() {
  const tabName = appState.activeMainTab || 'realLedger';

  const tabButtons = {
    realLedger: document.getElementById('tabBtnRealLedger'),
    nextActions: document.getElementById('tabBtnNextActions'),
    overview: document.getElementById('tabBtnOverview'),
    inputs: document.getElementById('tabBtnInputs'),
    table: document.getElementById('tabBtnTable'),
    all: document.getElementById('tabBtnAll')
  };

  Object.entries(tabButtons).forEach(([key, btn]) => {
    if (btn) btn.classList.toggle('active', key === tabName);
  });

  const pReal = document.getElementById('panelRealLedger');
  const pNext = document.getElementById('panelNextActions');
  const sHero = document.getElementById('achievementHero') || document.getElementById('sectionHeroStats');
  const sComp = document.getElementById('comparisonContainer') || document.getElementById('sectionComparisonCards');
  const sCharts = document.getElementById('sectionCharts') || document.querySelector('.charts-grid');
  const sInputs = document.getElementById('sectionInputs');
  const sPlans = document.getElementById('sectionPlans');
  const sTable = document.getElementById('sectionTable');
  const sEdu = document.getElementById('sectionEducation') || document.getElementById('sectionEducational');

  function setVisible(el, isVisible) {
    if (el) el.style.display = isVisible ? '' : 'none';
  }

  if (tabName === 'realLedger') {
    setVisible(pReal, true);
    setVisible(pNext, false);
    setVisible(sHero, false);
    setVisible(sComp, false);
    setVisible(sCharts, false);
    setVisible(sInputs, false);
    setVisible(sPlans, false);
    setVisible(sTable, false);
    setVisible(sEdu, false);
    if (window.renderRealLedger) window.renderRealLedger();
  } else if (tabName === 'nextActions') {
    setVisible(pReal, false);
    setVisible(pNext, true);
    setVisible(sHero, false);
    setVisible(sComp, false);
    setVisible(sCharts, false);
    setVisible(sInputs, false);
    setVisible(sPlans, false);
    setVisible(sTable, false);
    setVisible(sEdu, false);
    renderNextActions();
  } else if (tabName === 'overview') {
    setVisible(pReal, false);
    setVisible(pNext, false);
    setVisible(sHero, true);
    setVisible(sComp, true);
    setVisible(sCharts, true);
    setVisible(sInputs, false);
    setVisible(sPlans, false);
    setVisible(sTable, false);
    setVisible(sEdu, false);
    renderResults();
  } else if (tabName === 'inputs') {
    setVisible(pReal, false);
    setVisible(pNext, false);
    setVisible(sHero, false);
    setVisible(sComp, false);
    setVisible(sCharts, false);
    setVisible(sInputs, true);
    setVisible(sPlans, true);
    setVisible(sTable, false);
    setVisible(sEdu, false);
  } else if (tabName === 'table') {
    setVisible(pReal, false);
    setVisible(pNext, false);
    setVisible(sHero, false);
    setVisible(sComp, false);
    setVisible(sCharts, false);
    setVisible(sInputs, false);
    setVisible(sPlans, false);
    setVisible(sTable, true);
    setVisible(sEdu, false);
    renderDetailedTable();
  } else if (tabName === 'all') {
    setVisible(pReal, true);
    setVisible(pNext, true);
    setVisible(sInputs, true);
    setVisible(sPlans, true);
    setVisible(sHero, true);
    setVisible(sComp, true);
    setVisible(sCharts, true);
    setVisible(sTable, true);
    setVisible(sEdu, true);
    if (window.renderRealLedger) window.renderRealLedger();
    renderNextActions();
    renderResults();
  }
}

window.setNextActionsHorizon = function(months) {
  appState.nextActionsHorizon = months;
  [3, 6, 12].forEach(m => {
    const btn = document.getElementById('btnHorizon' + m);
    if (btn) btn.classList.toggle('active', m === months);
  });
  renderNextActions();
};

function renderNextActions() {
  if (!appState.result) return;
  const amortTable = appState.result.simulationWithAmortizationTable || appState.result.simulationTable || [];
  const standardTable = appState.result.simulationTable || [];
  renderAmortizationTimeline(amortTable);
  if (amortTable.length === 0) return;

  const today = new Date();
  const currentYM = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const todayISO = today.toISOString().substring(0, 10);
  const todayFormatted = today.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  const dateEl = document.getElementById('nextActionsTodayDate');
  if (dateEl) dateEl.textContent = todayFormatted;

  // Find index for current month
  let currIdx = amortTable.findIndex(r => r.date && r.date.substring(0, 7) === currentYM);
  if (currIdx === -1) {
    currIdx = amortTable.findIndex(r => r.date && r.date >= todayISO);
    if (currIdx > 0) currIdx--;
  }
  if (currIdx < 0) currIdx = 0;

  const currRow = amortTable[currIdx] || amortTable[0];
  const nextRow = amortTable[currIdx + 1] || currRow;

  // Lançamentos reais e contrato
  const txs = window.realLedgerState?.transactions || [];
  const contract = window.realLedgerState?.contract || {};
  const contractStart = contract.startDate || appState.date || '2025-02-26';

  // Verificar se o ciclo da parcela atual já possui amortização extra real confirmada/paga
  const realAmortInCurr = txs.find(t => {
    if (t.type !== 'amortization' || t.status === 'Cancelada') return false;
    const cycle = (typeof window.getInstallmentCycleForDate === 'function')
      ? window.getInstallmentCycleForDate(t.date, contractStart)
      : Math.max(1, (new Date(t.date + 'T00:00:00').getFullYear() - new Date(contractStart + 'T00:00:00').getFullYear()) * 12 + (new Date(t.date + 'T00:00:00').getMonth() - new Date(contractStart + 'T00:00:00').getMonth()) + (new Date(t.date + 'T00:00:00').getDate() > new Date(contractStart + 'T00:00:00').getDate() ? 1 : 0));
    return cycle === currRow.installment;
  });
  const realInstInCurr = txs.find(t => t.type === 'installment' && t.installmentNumber === currRow.installment && t.status === 'Paga');

  // Status Card
  const statusCard = document.getElementById('nextActionsStatusCard');
  if (statusCard) {
    const remainingInstallments = Math.max(0, amortTable.length - 1 - currRow.installment);
    const originalRemaining = Math.max(0, (standardTable.length - 1) - currRow.installment);
    const monthsEliminated = Math.max(0, originalRemaining - remainingInstallments);
    const yearsEliminated = (monthsEliminated / 12).toFixed(1);

    const currentBalanceToday = window.realLedgerState?.metrics?.currentBalance || currRow.outstandingBalance;

    statusCard.innerHTML = `
      <div class="status-pill-item">
        <span class="status-pill-label">Saldo Devedor Hoje</span>
        <span class="status-pill-val">${fmt.currency(currentBalanceToday)}</span>
      </div>
      <div class="status-pill-sep"></div>
      <div class="status-pill-item">
        <span class="status-pill-label">Parcela Atual</span>
        <span class="status-pill-val" style="color: var(--text-main);">#${currRow.installment} <small style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal;">de ${standardTable.length - 1}</small></span>
      </div>
      <div class="status-pill-sep"></div>
      <div class="status-pill-item">
        <span class="status-pill-label">Restam Com Amortização</span>
        <span class="status-pill-val" style="color: var(--success-600);">${remainingInstallments} meses <small style="font-size: 0.75rem; font-weight: 600;">(-${yearsEliminated} anos)</small></span>
      </div>
    `;
  }

  // Horizon Calculations helper
  function getHorizon(months) {
    const slice = amortTable.slice(currIdx + 1, currIdx + 1 + months);
    const extra = slice.reduce((acc, r) => acc + (r.amortization || 0), 0);
    const bank = slice.reduce((acc, r) => acc + (r.installmentAmountWithFee || r.installmentValue || 0), 0);
    const lastRow = slice[slice.length - 1] || currRow;
    return {
      months,
      count: slice.length,
      extra,
      bank,
      total: extra + bank,
      endBalance: lastRow.outstandingBalance
    };
  }

  const hNext = {
    date: nextRow.date ? fmt.dateISOToBR(nextRow.date) : '-',
    installmentNum: nextRow.installment,
    bank: nextRow.installmentAmountWithFee || nextRow.installmentValue || 0,
    extra: nextRow.amortization || 0,
    total: (nextRow.installmentAmountWithFee || nextRow.installmentValue || 0) + (nextRow.amortization || 0)
  };

  const h3 = getHorizon(3);
  const h6 = getHorizon(6);
  const h12 = getHorizon(12);

  // Metrics Grid
  const metricsGrid = document.getElementById('nextActionsMetricsGrid');
  if (metricsGrid) {
    const plansNext = getPlansForInstallment(nextRow.installment);
    const nextTag = plansNext.length > 1
      ? `⚡ R$ ${plansNext.map(p => fmt.number(p.value, 0)).join(' + ')}`
      : (plansNext[0]?.frequency > 0 ? 'Recorrente mensal' : 'Aporte planejado');

    let card1Html = '';
    if (realAmortInCurr && !realInstInCurr) {
      const bankPending = currRow.installmentAmountWithFee || currRow.installmentValue || 0;
      card1Html = `
        <!-- Card 1: Próximo Vencimento Imediato (Amortização já realizada) -->
        <div class="metric-action-card highlight">
          <div class="metric-card-top">
            <span class="metric-card-title">Próximo Vencimento (#${currRow.installment})</span>
            <span class="metric-horizon-badge">${fmt.dateISOToBR(currRow.date)}</span>
          </div>
          <div class="metric-card-amount" style="color: var(--primary-600);">
            ${fmt.currency(bankPending)}
          </div>
          <div class="metric-card-details">
            <div class="metric-detail-row">
              <span>Parcela do Banco (#${currRow.installment}):</span>
              <b>${fmt.currency(bankPending)}</b>
            </div>
            <div class="metric-detail-row" style="color: var(--success-600);">
              <span>Amortização Extra (#${currRow.installment}):</span>
              <b>✅ ${fmt.currency(realAmortInCurr.operationAmount)} (Paga)</b>
            </div>
            <div style="font-size: 0.72rem; color: var(--success-600); font-weight: 600; margin-top: 4px; line-height: 1.35;">
              Aporte de R$ ${fmt.number(realAmortInCurr.operationAmount, 2)} realizado em ${fmt.dateISOToBR(realAmortInCurr.date)} (R$ ${fmt.number(realAmortInCurr.totalPaid || realAmortInCurr.operationAmount, 2)} desembolso total). Próxima amortização extra: R$ ${fmt.number(nextRow.amortization || 2800, 0)} (#${nextRow.installment} em ${fmt.dateISOToBR(nextRow.date)}).
            </div>
          </div>
        </div>
      `;
    } else {
      card1Html = `
        <!-- Card 1: Próximo Mês Imediato -->
        <div class="metric-action-card highlight">
          <div class="metric-card-top">
            <span class="metric-card-title">Próximo Vencimento (#${hNext.installmentNum})</span>
            <span class="metric-horizon-badge">${hNext.date}</span>
          </div>
          <div class="metric-card-amount" style="color: var(--primary-600);">
            ${fmt.currency(hNext.total)}
          </div>
          <div class="metric-card-details">
            <div class="metric-detail-row">
              <span>Amortização Extra:</span>
              <b>${fmt.currency(hNext.extra)}</b>
            </div>
            <div class="metric-detail-row">
              <span>Parcela do Banco:</span>
              <span>${fmt.currency(hNext.bank)}</span>
            </div>
            <div style="font-size: 0.72rem; color: var(--success-600); font-weight: 600; margin-top: 2px;">
              ${nextTag}
            </div>
          </div>
        </div>
      `;
    }

    metricsGrid.innerHTML = `
      ${card1Html}

      <!-- Card 2: Próximos 3 Meses -->
      <div class="metric-action-card">
        <div class="metric-card-top">
          <span class="metric-card-title">Próximos 3 Meses</span>
          <span class="metric-horizon-badge">3 meses</span>
        </div>
        <div class="metric-card-amount">
          ${fmt.currency(h3.extra)}
        </div>
        <div class="metric-card-details">
          <div class="metric-detail-row">
            <span>Total a Amortizar:</span>
            <b style="color: var(--success-600);">${fmt.currency(h3.extra)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Desembolso Total:</span>
            <b>${fmt.currency(h3.total)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Saldo ao final:</span>
            <span>${fmt.currency(h3.endBalance)}</span>
          </div>
        </div>
      </div>

      <!-- Card 3: Próximos 6 Meses -->
      <div class="metric-action-card">
        <div class="metric-card-top">
          <span class="metric-card-title">Próximos 6 Meses</span>
          <span class="metric-horizon-badge">6 meses</span>
        </div>
        <div class="metric-card-amount">
          ${fmt.currency(h6.extra)}
        </div>
        <div class="metric-card-details">
          <div class="metric-detail-row">
            <span>Total a Amortizar:</span>
            <b style="color: var(--success-600);">${fmt.currency(h6.extra)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Desembolso Total:</span>
            <b>${fmt.currency(h6.total)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Saldo ao final:</span>
            <span>${fmt.currency(h6.endBalance)}</span>
          </div>
        </div>
      </div>

      <!-- Card 4: Próximos 12 Meses -->
      <div class="metric-action-card">
        <div class="metric-card-top">
          <span class="metric-card-title">Próximos 12 Meses</span>
          <span class="metric-horizon-badge">1 ano</span>
        </div>
        <div class="metric-card-amount">
          ${fmt.currency(h12.extra)}
        </div>
        <div class="metric-card-details">
          <div class="metric-detail-row">
            <span>Total a Amortizar:</span>
            <b style="color: var(--success-600);">${fmt.currency(h12.extra)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Desembolso Total:</span>
            <b>${fmt.currency(h12.total)}</b>
          </div>
          <div class="metric-detail-row">
            <span>Saldo ao final:</span>
            <span>${fmt.currency(h12.endBalance)}</span>
          </div>
        </div>
      </div>
    `;
  }

  // Special Punctual Alert
  const alertEl = document.getElementById('nextActionsSpecialAlert');
  if (alertEl) {
    const next12Slice = amortTable.slice(currIdx + 1, currIdx + 1 + 12);
    const specialRow = next12Slice.find(r => {
      const plans = getPlansForInstallment(r.installment);
      return plans.some(p => p.frequency <= 0) || (r.amortization || 0) > (hNext.extra * 1.5);
    });

    if (specialRow) {
      const plans = getPlansForInstallment(specialRow.installment);
      const punctual = plans.find(p => p.frequency <= 0);
      const extraDesc = punctual ? ` (incluindo aporte pontual de ${fmt.currency(punctual.value)})` : '';
      const dateStr = fmt.dateISOToMonthYear(specialRow.date);

      alertEl.style.display = 'flex';
      alertEl.className = 'special-alert-banner';
      alertEl.innerHTML = `
        <div class="special-alert-icon">⚡</div>
        <div class="special-alert-content">
          <div class="special-alert-title">Aporte Especial Programado em ${dateStr} (Parcela #${specialRow.installment})</div>
          <div class="special-alert-desc">
            Você planejou uma amortização reforçada de <b>${fmt.currency(specialRow.amortization)}</b>${extraDesc}.
            Nesse mês, o seu saldo devedor cairá para <b>${fmt.currency(specialRow.outstandingBalance)}</b>, acelerando fortemente o fim do financiamento!
          </div>
        </div>
      `;
    } else {
      alertEl.style.display = 'none';
    }
  }

  // Monthly Timeline Table
  const tableWrapper = document.getElementById('nextActionsTableWrapper');
  if (tableWrapper) {
    const horizon = appState.nextActionsHorizon || 6;
    const upcomingRows = amortTable.slice(currIdx, currIdx + 1 + horizon);

    let rowsHtml = '';
    upcomingRows.forEach((r, idx) => {
      const isCurrent = idx === 0;
      const isNext = idx === 1;
      const plans = getPlansForInstallment(r.installment);
      const hasSpecial = plans.some(p => p.frequency <= 0);

      const realAmortInRow = txs.find(t => {
        if (t.type !== 'amortization' || t.status === 'Cancelada') return false;
        const cycle = (typeof window.getInstallmentCycleForDate === 'function')
          ? window.getInstallmentCycleForDate(t.date, contractStart)
          : 0;
        return cycle === r.installment;
      });

      let rowClass = '';
      let badgeHtml = '';
      if (isCurrent) {
        rowClass = 'row-current';
        badgeHtml = '<span class="badge-tag current">Mês Atual</span>' + (realAmortInRow ? ' <span class="badge-tag success" style="font-size:0.68rem; background:#dcfce7; color:#166534;">✅ Amortizado</span>' : '');
      } else if (isNext) {
        rowClass = 'row-next';
        badgeHtml = '<span class="badge-tag next">Próxima</span>';
      } else if (hasSpecial) {
        rowClass = 'row-special';
        badgeHtml = '<span class="badge-tag special">⚡ Aporte Especial</span>';
      } else {
        badgeHtml = `<span class="badge-tag regular">Mês +${idx}</span>`;
      }

      const bankVal = r.installmentAmountWithFee || r.installmentValue || 0;
      const extraVal = r.amortization || 0;
      const totalDisbursement = bankVal + extraVal;

      let extraDesc = '-';
      if (realAmortInRow) {
        extraDesc = `
          <div style="font-weight: 700; color: var(--success-600);">${fmt.currency(realAmortInRow.operationAmount)}</div>
          <div style="font-size: 0.7rem; color: #15803d; font-weight: 600;">✅ Paga em ${fmt.dateISOToBR(realAmortInRow.date)}</div>
        `;
      } else if (extraVal > 0) {
        if (plans.length > 1) {
          const parts = plans.map(p => `${fmt.currency(p.value)} (${p.frequency > 0 ? 'recorrente' : 'pontual'})`).join(' + ');
          extraDesc = `
            <div style="font-weight: 700; color: var(--success-600);">${fmt.currency(extraVal)}</div>
            <div style="font-size: 0.72rem; color: var(--success-600); font-weight: 600;" title="${parts}">⚡ ${parts}</div>
          `;
        } else {
          const p = plans[0];
          const tag = p ? (p.frequency > 0 ? 'recorrente' : 'pontual') : '';
          extraDesc = `
            <div style="font-weight: 700; color: var(--success-600);">${fmt.currency(extraVal)}</div>
            ${tag ? `<div style="font-size: 0.7rem; color: var(--text-muted);">${tag}</div>` : ''}
          `;
        }
      }

      let disbursementHtml = '';
      const isBankPaid = txs.some(t => t.type === 'installment' && t.installmentNumber === r.installment && t.status === 'Paga');
      if (realAmortInRow && !isBankPaid) {
        disbursementHtml = `
          <b style="color: var(--primary-600); font-size: 0.92rem;">${fmt.currency(bankVal)}</b>
          <div style="font-size: 0.68rem; color: var(--text-muted);">(a pagar no banco dia ${fmt.dateISOToBR(r.date)})</div>
        `;
      } else {
        disbursementHtml = `<b style="color: var(--primary-600); font-size: 0.92rem;">${fmt.currency(totalDisbursement)}</b>`;
      }

      rowsHtml += `
        <tr class="${rowClass}">
          <td>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              ${badgeHtml}
              <b>#${r.installment}</b>
            </div>
          </td>
          <td>
            <b>${fmt.dateISOToBR(r.date)}</b>
          </td>
          <td>${fmt.currency(bankVal)}</td>
          <td>${extraDesc}</td>
          <td>
            ${disbursementHtml}
          </td>
          <td>
            <b>${fmt.currency(r.outstandingBalance)}</b>
          </td>
          <td style="color: var(--text-muted); font-size: 0.8rem;">
            ${fmt.currency(r.interestAmount || r.interest || 0)}
          </td>
        </tr>
      `;
    });

    tableWrapper.innerHTML = `
      <table class="timeline-table">
        <thead>
          <tr>
            <th>Parcela</th>
            <th>Vencimento</th>
            <th>Parcela Banco</th>
            <th>Amortização Extra</th>
            <th>Desembolso Total</th>
            <th>Saldo Devedor Restante</th>
            <th>Juros do Mês</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    `;
  }
}

// Master Render
function renderAll() {
  renderPlansList();
  renderResults();
  renderNextActions();
  if (window.renderRealLedger) window.renderRealLedger();
  updateMainTabsView();
}

// Initialization on DOM Ready
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  await loadStateAndGlobalDefault();
  syncFormInputsFromState();
  attachFormListeners();
  renderPlansList();
  if (window.renderRealLedger) window.renderRealLedger();
  updateMainTabsView();

  // Initial Calculation with stored data
  fetchSimulationData();
});

if (typeof window !== 'undefined') {
  window.fmt = fmt;
  window.saveCurrentStateToStorage = saveCurrentStateToStorage;
  window.syncFormInputsFromState = syncFormInputsFromState;
  window.runLocalSimulation = runLocalSimulation;
  window.buildApiPayload = buildApiPayload;
  window.fetchSimulationData = fetchSimulationData;
  window.renderPlansList = renderPlansList;
  window.renderAll = renderAll;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    fmt,
    runLocalSimulation,
    buildApiPayload,
    fetchSimulationData,
    renderPlansList,
    renderAll,
    appState
  };
}
