import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from 'recharts';
import {
  Package,
  TrendingDown,
  Activity,
  Layers,
  Warehouse,
  Calculator,
  Info,
} from 'lucide-react';
const ACCENTS = {
  eoq: {
    text: 'text-cyan-300',
    bg: 'bg-cyan-400',
    bgSoft: 'bg-cyan-400/10',
    border: 'border-cyan-400/40',
    hex: '#22d3ee',
  },
  rop: {
    text: 'text-amber-300',
    bg: 'bg-amber-400',
    bgSoft: 'bg-amber-400/10',
    border: 'border-amber-400/40',
    hex: '#fbbf24',
  },
  ropc: {
    text: 'text-lime-300',
    bg: 'bg-lime-400',
    bgSoft: 'bg-lime-400/10',
    border: 'border-lime-400/40',
    hex: '#a3e635',
  },
  maxmin: {
    text: 'text-violet-300',
    bg: 'bg-violet-400',
    bgSoft: 'bg-violet-400/10',
    border: 'border-violet-400/40',
    hex: '#a78bfa',
  },
  capacidad: {
    text: 'text-orange-300',
    bg: 'bg-orange-400',
    bgSoft: 'bg-orange-400/10',
    border: 'border-orange-400/40',
    hex: '#fb923c',
  },
  costo: {
    text: 'text-rose-300',
    bg: 'bg-rose-400',
    bgSoft: 'bg-rose-400/10',
    border: 'border-rose-400/40',
    hex: '#fb7185',
  },
};

const TABS = [
  { id: 'eoq', label: 'Lote Económico', icon: Package },
  { id: 'rop', label: 'ROP + Stock Seg.', icon: TrendingDown },
  { id: 'ropc', label: 'ROP Clásico', icon: Activity },
  { id: 'maxmin', label: 'Máx. y Mín.', icon: Layers },
  { id: 'capacidad', label: 'Capacidad Almacén', icon: Warehouse },
  { id: 'costo', label: 'Costo Total', icon: Calculator },
];

function Field({ label, value, onChange, unit, step = 'any' }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400 font-mono">
        {label}
      </span>
      <div className="mt-1 flex items-center bg-slate-950 border border-slate-700 focus-within:border-slate-400 rounded-md overflow-hidden transition-colors">
        <input
          type="number"
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-full bg-transparent px-3 py-2 text-slate-100 font-mono text-sm outline-none"
        />
        {unit && (
          <span className="px-3 text-[10px] text-slate-500 font-mono whitespace-nowrap border-l border-slate-800">
            {unit}
          </span>
        )}
      </div>
    </label>
  );
}

function Stat({ label, value, unit, highlight, accent }) {
  const a = accent || ACCENTS.eoq;
  return (
    <div
      className={`p-4 rounded-lg border ${
        highlight ? `${a.bgSoft} ${a.border}` : 'bg-slate-900 border-slate-800'
      }`}
    >
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-400 font-mono">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-2xl font-bold ${
          highlight ? a.text : 'text-slate-100'
        }`}
      >
        {Number.isFinite(value)
          ? value.toLocaleString('es-PE', { maximumFractionDigits: 2 })
          : '—'}
        {unit && <span className="text-xs ml-1 text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

function Stripe({ accent }) {
  return (
    <div
      className="h-[5px] w-full rounded-full mb-5"
      style={{
        backgroundImage: `repeating-linear-gradient(135deg, ${accent.hex} 0px, ${accent.hex} 10px, #0b1220 10px, #0b1220 20px)`,
      }}
    />
  );
}

function Section({ title, formula, accent, children }) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-1">
        <div className={`w-2 h-2 rounded-full ${accent.bg}`} />
        <h3 className="text-slate-100 font-black uppercase tracking-tight text-sm">
          {title}
        </h3>
      </div>
      <Stripe accent={accent} />
      {formula && (
        <div className="flex gap-2 items-start text-xs text-slate-300 bg-slate-900 border border-slate-800 rounded-md p-3 mb-4">
          <Info size={14} className={`shrink-0 mt-0.5 ${accent.text}`} />
          <span className="font-mono leading-relaxed">{formula}</span>
        </div>
      )}
      {children}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('eoq');
  const accent = ACCENTS[tab];

  // ---------- EOQ ----------
  const [D, setD] = useState(12000);
  const [S, setS] = useState(45);
  const [H, setH] = useState(3.2);

  const eoq = useMemo(() => {
    const Q = Math.sqrt((2 * D * S) / H);
    const N = D / Q;
    const T = 365 / N;
    const TC = (D / Q) * S + (Q / 2) * H;
    const curve = [];
    for (let i = 1; i <= 20; i++) {
      const q = (Q * i) / 10;
      curve.push({
        q: Math.round(q),
        costoPedido: Math.round((D / q) * S),
        costoMantener: Math.round((q / 2) * H),
        total: Math.round((D / q) * S + (q / 2) * H),
      });
    }
    return { Q, N, T, TC, curve };
  }, [D, S, H]);

  // ---------- ROP + SS ----------
  const [d1, setD1] = useState(40);
  const [sigma, setSigma] = useState(6);
  const [L, setL] = useState(5);
  const [Z, setZ] = useState(1.65);

  const rop = useMemo(() => {
    const SS = Z * sigma * Math.sqrt(L);
    const ROP = d1 * L + SS;
    const chart = [];
    const cycles = 3;
    const cycleLen = Math.max(5, Math.round((eoq.Q || 400) / d1));
    let level = (eoq.Q || 400) + SS;
    for (let c = 0; c < cycles; c++) {
      for (let day = 0; day < cycleLen; day++) {
        chart.push({
          dia: c * cycleLen + day,
          stock: Math.max(0, Math.round(level)),
        });
        level -= d1;
      }
      level += eoq.Q || 400;
    }
    return { SS, ROP, chart };
  }, [d1, sigma, L, Z, eoq.Q]);

  // ---------- ROP CLÁSICO ----------
  const [d2, setD2] = useState(40);
  const [L2, setL2] = useState(5);
  const [Q2, setQ2] = useState(400);

  const ropc = useMemo(() => {
    const ROP = d2 * L2;
    const chart = [];
    const cycles = 3;
    const cycleLen = Math.max(5, Math.round(Q2 / d2));
    let level = Q2;
    for (let c = 0; c < cycles; c++) {
      for (let day = 0; day < cycleLen; day++) {
        chart.push({
          dia: c * cycleLen + day,
          stock: Math.max(0, Math.round(level)),
        });
        level -= d2;
      }
      level += Q2;
    }
    return { ROP, chart };
  }, [d2, L2, Q2]);

  // ---------- MAX / MIN ----------
  const [consProm, setConsProm] = useState(40);
  const [consMax, setConsMax] = useState(55);
  const [consMin, setConsMin] = useState(25);
  const [ltProm, setLtProm] = useState(5);
  const [ltMax, setLtMax] = useState(8);
  const [ltMin, setLtMin] = useState(3);
  const [loteMM, setLoteMM] = useState(400);

  const maxmin = useMemo(() => {
    const stockMin = consMax * ltMax - consProm * ltProm;
    const puntoPedido = consProm * ltProm + stockMin;
    const stockMax = puntoPedido + loteMM - consMin * ltMin;
    return { stockMin, puntoPedido, stockMax };
  }, [consProm, consMax, consMin, ltProm, ltMax, ltMin, loteMM]);

  // ---------- CAPACIDAD ----------
  const [almLargo, setAlmLargo] = useState(40);
  const [almAncho, setAlmAncho] = useState(25);
  const [almAlto, setAlmAlto] = useState(9);
  const [palLargo, setPalLargo] = useState(1.2);
  const [palAncho, setPalAncho] = useState(1.0);
  const [palAlto, setPalAlto] = useState(1.5);
  const [anchoPasillo, setAnchoPasillo] = useState(3);
  const [profRack, setProfRack] = useState(1);
  const [nivelesMax, setNivelesMax] = useState(4);

  const capacidad = useMemo(() => {
    const anchoFila = profRack * palAncho;
    let N = 1;
    while ((N + 1) * anchoFila + N * anchoPasillo <= almAncho) N++;
    const numPasillos = N > 1 ? N - 1 : 0;
    const anchoUsado = N * anchoFila + numPasillos * anchoPasillo;
    const anchoSobrante = Math.max(0, almAncho - anchoUsado);
    const palletsPorFilaLargo = Math.floor(almLargo / palLargo);
    const palletsPorNivel = N * palletsPorFilaLargo;
    const nivelesPorAltura = Math.floor(almAlto / palAlto);
    const niveles = Math.max(1, Math.min(nivelesPorAltura, nivelesMax));
    const capacidadTotal = palletsPorNivel * niveles;

    const segments = [];
    for (let i = 0; i < N; i++) {
      segments.push({
        type: 'rack',
        width: anchoFila,
        pallets: palletsPorFilaLargo,
      });
      if (i < N - 1) segments.push({ type: 'pasillo', width: anchoPasillo });
    }
    if (anchoSobrante > 0.05)
      segments.push({ type: 'libre', width: anchoSobrante });

    return {
      N,
      numPasillos,
      anchoUsado,
      anchoSobrante,
      palletsPorFilaLargo,
      palletsPorNivel,
      niveles,
      capacidadTotal,
      segments,
    };
  }, [
    almLargo,
    almAncho,
    almAlto,
    palLargo,
    palAncho,
    palAlto,
    anchoPasillo,
    profRack,
    nivelesMax,
  ]);

  // ---------- COSTO TOTAL ----------
  const [Dc, setDc] = useState(12000);
  const [Cc, setCc] = useState(18);
  const [Sc, setSc] = useState(45);
  const [Hc, setHc] = useState(3.2);
  const [Qc, setQc] = useState(400);

  const costo = useMemo(() => {
    const costoCompra = Dc * Cc;
    const costoPedido = (Dc / Qc) * Sc;
    const costoMantener = (Qc / 2) * Hc;
    const total = costoCompra + costoPedido + costoMantener;
    return {
      costoCompra,
      costoPedido,
      costoMantener,
      total,
      bars: [
        { name: 'Compra', valor: Math.round(costoCompra) },
        { name: 'Pedido', valor: Math.round(costoPedido) },
        { name: 'Mantener', valor: Math.round(costoMantener) },
      ],
    };
  }, [Dc, Cc, Sc, Hc, Qc]);

  return (
    <div className="min-h-full w-full bg-slate-950 text-slate-100 font-sans">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="mb-6">
          <div className="text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase mb-1">
            Gestión de Almacenes e Inventarios
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-50 uppercase">
            Simulador Interactivo
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Ingresa los datos de cada módulo y observa los resultados, fórmulas
            y gráficos actualizarse al instante.
          </p>
          <Stripe accent={ACCENTS.eoq} />
        </header>

        <nav className="flex flex-wrap gap-2 mb-6">
          {TABS.map((t) => {
            const Icon = t.icon;
            const a = ACCENTS[t.id];
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-[11px] font-mono uppercase tracking-wide border transition-colors ${
                  active
                    ? `${a.bg} text-slate-950 border-transparent font-bold`
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </nav>

        {tab === 'eoq' && (
          <Section
            title="Lote Económico de Pedido (EOQ)"
            accent={accent}
            formula="Q* = √(2·D·S / H)   —   D: demanda anual · S: costo por pedido · H: costo de mantener 1 unidad al año"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <Field
                label="Demanda anual (D)"
                value={D}
                onChange={setD}
                unit="und/año"
              />
              <Field
                label="Costo por pedido (S)"
                value={S}
                onChange={setS}
                unit="S/"
              />
              <Field
                label="Costo mantener (H)"
                value={H}
                onChange={setH}
                unit="S//und/año"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <Stat
                label="Q* (lote óptimo)"
                value={eoq.Q}
                unit="und"
                highlight
                accent={accent}
              />
              <Stat label="N° pedidos/año" value={eoq.N} accent={accent} />
              <Stat
                label="Tiempo entre pedidos"
                value={eoq.T}
                unit="días"
                accent={accent}
              />
              <Stat
                label="Costo total anual"
                value={eoq.TC}
                unit="S/"
                accent={accent}
              />
            </div>
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={eoq.curve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="q"
                    stroke="#64748b"
                    fontSize={11}
                    label={{
                      value: 'Q (unidades)',
                      position: 'insideBottom',
                      offset: -3,
                      fill: '#64748b',
                      fontSize: 11,
                    }}
                  />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="costoPedido"
                    stroke="#38bdf8"
                    dot={false}
                    name="Costo pedido"
                  />
                  <Line
                    type="monotone"
                    dataKey="costoMantener"
                    stroke="#a78bfa"
                    dot={false}
                    name="Costo mantener"
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke={accent.hex}
                    strokeWidth={2}
                    dot={false}
                    name="Costo total"
                  />
                  <ReferenceLine
                    x={Math.round(eoq.Q)}
                    stroke="#f87171"
                    strokeDasharray="4 4"
                    label={{ value: 'Q*', fill: '#f87171', fontSize: 11 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {tab === 'rop' && (
          <Section
            title="Punto de Reorden con Stock de Seguridad"
            accent={accent}
            formula="SS = Z·σd·√L     ROP = d̄·L + SS   —   d̄: demanda diaria promedio · σd: desviación estándar · L: lead time (días) · Z: factor de nivel de servicio"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
              <Field
                label="Demanda diaria (d̄)"
                value={d1}
                onChange={setD1}
                unit="und/día"
              />
              <Field
                label="Desv. estándar (σd)"
                value={sigma}
                onChange={setSigma}
                unit="und"
              />
              <Field
                label="Lead time (L)"
                value={L}
                onChange={setL}
                unit="días"
              />
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400 font-mono">
                  Nivel de servicio (Z)
                </span>
                <select
                  value={Z}
                  onChange={(e) => setZ(parseFloat(e.target.value))}
                  className="mt-1 w-full bg-slate-950 border border-slate-700 focus:border-slate-400 rounded-md px-3 py-2 text-slate-100 font-mono text-sm outline-none"
                >
                  <option value={1.28}>90% (Z=1.28)</option>
                  <option value={1.65}>95% (Z=1.65)</option>
                  <option value={2.33}>99% (Z=2.33)</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <Stat
                label="Stock de Seguridad (SS)"
                value={rop.SS}
                unit="und"
                accent={accent}
              />
              <Stat
                label="Punto de Reorden (ROP)"
                value={rop.ROP}
                unit="und"
                highlight
                accent={accent}
              />
            </div>
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rop.chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="dia"
                    stroke="#64748b"
                    fontSize={11}
                    label={{
                      value: 'Días',
                      position: 'insideBottom',
                      offset: -3,
                      fill: '#64748b',
                      fontSize: 11,
                    }}
                  />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="stock"
                    stroke={accent.hex}
                    dot={false}
                    name="Nivel de inventario"
                    strokeWidth={2}
                  />
                  <ReferenceLine
                    y={rop.ROP}
                    stroke="#f87171"
                    strokeDasharray="4 4"
                    label={{ value: 'ROP', fill: '#f87171', fontSize: 11 }}
                  />
                  <ReferenceLine
                    y={rop.SS}
                    stroke="#94a3b8"
                    strokeDasharray="2 2"
                    label={{ value: 'SS', fill: '#94a3b8', fontSize: 11 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {tab === 'ropc' && (
          <Section
            title="Punto de Reorden Clásico"
            accent={accent}
            formula="ROP = d̄ · L   —   sin stock de seguridad ni desviación. d̄: demanda diaria promedio (constante) · L: lead time (días)"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <Field
                label="Demanda diaria (d̄)"
                value={d2}
                onChange={setD2}
                unit="und/día"
              />
              <Field
                label="Lead time (L)"
                value={L2}
                onChange={setL2}
                unit="días"
              />
              <Field
                label="Lote de pedido (Q)"
                value={Q2}
                onChange={setQ2}
                unit="und"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <Stat
                label="Punto de Reorden (ROP)"
                value={ropc.ROP}
                unit="und"
                highlight
                accent={accent}
              />
              <Stat
                label="Días hasta agotar el lote"
                value={Q2 / d2}
                unit="días"
                accent={accent}
              />
            </div>
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ropc.chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="dia"
                    stroke="#64748b"
                    fontSize={11}
                    label={{
                      value: 'Días',
                      position: 'insideBottom',
                      offset: -3,
                      fill: '#64748b',
                      fontSize: 11,
                    }}
                  />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="stock"
                    stroke={accent.hex}
                    dot={false}
                    name="Nivel de inventario"
                    strokeWidth={2}
                  />
                  <ReferenceLine
                    y={ropc.ROP}
                    stroke="#f87171"
                    strokeDasharray="4 4"
                    label={{ value: 'ROP', fill: '#f87171', fontSize: 11 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {tab === 'maxmin' && (
          <Section
            title="Stock Máximo y Mínimo"
            accent={accent}
            formula="Stock mín = (Consumo máx · LT máx) − (Consumo prom · LT prom)     Punto de pedido = Consumo prom·LT prom + Stock mín     Stock máx = Punto de pedido + Lote − (Consumo mín · LT mín)"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <Field
                label="Consumo promedio"
                value={consProm}
                onChange={setConsProm}
                unit="und/día"
              />
              <Field
                label="Consumo máximo"
                value={consMax}
                onChange={setConsMax}
                unit="und/día"
              />
              <Field
                label="Consumo mínimo"
                value={consMin}
                onChange={setConsMin}
                unit="und/día"
              />
              <Field
                label="Lead time promedio"
                value={ltProm}
                onChange={setLtProm}
                unit="días"
              />
              <Field
                label="Lead time máximo"
                value={ltMax}
                onChange={setLtMax}
                unit="días"
              />
              <Field
                label="Lead time mínimo"
                value={ltMin}
                onChange={setLtMin}
                unit="días"
              />
              <Field
                label="Lote de pedido (Q)"
                value={loteMM}
                onChange={setLoteMM}
                unit="und"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Stat
                label="Stock Mínimo"
                value={maxmin.stockMin}
                unit="und"
                accent={accent}
              />
              <Stat
                label="Punto de Pedido"
                value={maxmin.puntoPedido}
                unit="und"
                highlight
                accent={accent}
              />
              <Stat
                label="Stock Máximo"
                value={maxmin.stockMax}
                unit="und"
                accent={accent}
              />
            </div>
          </Section>
        )}

        {tab === 'capacidad' && (
          <Section
            title="Capacidad de Almacenamiento"
            accent={accent}
            formula="N° filas: máx. N tal que N·(prof.rack·ancho pallet) + (N−1)·ancho pasillo ≤ ancho almacén     Pallets/nivel = N filas × (largo almacén ÷ largo pallet)     Capacidad total = Pallets/nivel × niveles"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <Field
                label="Largo almacén"
                value={almLargo}
                onChange={setAlmLargo}
                unit="m"
              />
              <Field
                label="Ancho almacén"
                value={almAncho}
                onChange={setAlmAncho}
                unit="m"
              />
              <Field
                label="Alto almacén"
                value={almAlto}
                onChange={setAlmAlto}
                unit="m"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <Field
                label="Largo pallet"
                value={palLargo}
                onChange={setPalLargo}
                unit="m"
                step="0.1"
              />
              <Field
                label="Ancho pallet"
                value={palAncho}
                onChange={setPalAncho}
                unit="m"
                step="0.1"
              />
              <Field
                label="Alto pallet + carga"
                value={palAlto}
                onChange={setPalAlto}
                unit="m"
                step="0.1"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <Field
                label="Ancho de pasillo"
                value={anchoPasillo}
                onChange={setAnchoPasillo}
                unit="m"
                step="0.1"
              />
              <Field
                label="Prof. rack (pallets de fondo)"
                value={profRack}
                onChange={setProfRack}
                unit="pallets"
                step="1"
              />
              <Field
                label="Niveles máx. de racks"
                value={nivelesMax}
                onChange={setNivelesMax}
                unit="niveles"
                step="1"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <Stat
                label="Filas de racks"
                value={capacidad.N}
                unit="filas"
                accent={accent}
              />
              <Stat
                label="N° de pasillos"
                value={capacidad.numPasillos}
                unit="pasillos"
                highlight
                accent={accent}
              />
              <Stat
                label="Pallets por fila (largo)"
                value={capacidad.palletsPorFilaLargo}
                unit="pallets"
                accent={accent}
              />
              <Stat
                label="Pallets por nivel"
                value={capacidad.palletsPorNivel}
                unit="pallets"
                accent={accent}
              />
              <Stat
                label="Niveles de apilamiento"
                value={capacidad.niveles}
                unit="niveles"
                accent={accent}
              />
              <Stat
                label="Capacidad total"
                value={capacidad.capacidadTotal}
                unit="pallets"
                highlight
                accent={accent}
              />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-[10px] uppercase tracking-[0.12em] text-slate-400 font-mono">
                  Vista en planta (ancho del almacén)
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  {almAncho} m ancho × {almLargo} m largo
                </div>
              </div>
              <div className="flex w-full h-40 rounded-md overflow-hidden border border-slate-800">
                {capacidad.segments.map((seg, i) => {
                  if (seg.type === 'rack') {
                    return (
                      <div
                        key={i}
                        style={{ flexGrow: seg.width, flexBasis: 0 }}
                        className={`${accent.bg} relative flex flex-col items-center justify-center gap-1 border-r border-slate-950/30`}
                      >
                        <Warehouse size={16} className="text-slate-950/70" />
                        <span className="text-[9px] font-mono font-bold text-slate-950/80 text-center px-1">
                          {seg.pallets} pallets
                        </span>
                      </div>
                    );
                  }
                  if (seg.type === 'pasillo') {
                    return (
                      <div
                        key={i}
                        style={{
                          flexGrow: seg.width,
                          flexBasis: 0,
                          backgroundImage:
                            'repeating-linear-gradient(0deg, #fbbf24 0px, #fbbf24 6px, #0b1220 6px, #0b1220 14px)',
                        }}
                        className="flex items-center justify-center"
                      >
                        <span className="text-[8px] font-mono text-slate-950 bg-amber-300/90 px-1 rounded rotate-90 whitespace-nowrap">
                          {seg.width.toFixed(1)}m
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={i}
                      style={{ flexGrow: seg.width, flexBasis: 0 }}
                      className="bg-slate-800/60 flex items-center justify-center"
                    >
                      <span className="text-[8px] font-mono text-slate-500 rotate-90 whitespace-nowrap">
                        libre
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-[10px] font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <span
                    className={`w-2 h-2 rounded-sm ${accent.bg} inline-block`}
                  />
                  fila de racks
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-sm inline-block"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, #fbbf24 0px, #fbbf24 2px, #0b1220 2px, #0b1220 4px)',
                    }}
                  />
                  pasillo
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm bg-slate-800 inline-block" />
                  espacio libre / muro
                </span>
              </div>
            </div>
          </Section>
        )}

        {tab === 'costo' && (
          <Section
            title="Costo Total de Inventario (CTI)"
            accent={accent}
            formula="CTI = D·C + (D/Q)·S + (Q/2)·H   —   D: demanda · C: costo unitario · S: costo por pedido · H: costo de mantener · Q: tamaño de lote usado"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
              <Field
                label="Demanda anual (D)"
                value={Dc}
                onChange={setDc}
                unit="und"
              />
              <Field
                label="Costo unitario (C)"
                value={Cc}
                onChange={setCc}
                unit="S/"
              />
              <Field
                label="Costo pedido (S)"
                value={Sc}
                onChange={setSc}
                unit="S/"
              />
              <Field
                label="Costo mantener (H)"
                value={Hc}
                onChange={setHc}
                unit="S//und"
              />
              <Field
                label="Lote usado (Q)"
                value={Qc}
                onChange={setQc}
                unit="und"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
              <Stat
                label="Costo de compra"
                value={costo.costoCompra}
                unit="S/"
                accent={accent}
              />
              <Stat
                label="Costo de pedido"
                value={costo.costoPedido}
                unit="S/"
                accent={accent}
              />
              <Stat
                label="Costo de mantener"
                value={costo.costoMantener}
                unit="S/"
                accent={accent}
              />
              <Stat
                label="Costo Total (CTI)"
                value={costo.total}
                unit="S/"
                highlight
                accent={accent}
              />
            </div>
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costo.bars}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="valor"
                    fill={accent.hex}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        <footer className="mt-4 pt-4 border-t border-slate-800 text-[10px] text-slate-600 font-mono uppercase tracking-wider">
          Simulador · Gestión de Almacenes e Inventarios · valores recalculados
          en tiempo real
        </footer>
      </div>
    </div>
  );
}

