import React, { useState, useMemo, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { initialEmployees, initialFixedExpenses } from './data';
import { Copy, Check, FileText } from 'lucide-react';

interface EditState {
  isExcluded: boolean;
  newAmount: number;
}

function calcAntiguedad(startDateStr: string) {
  const [day, month, year] = startDateStr.split('/');
  const start = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const today = new Date();
  
  if (isNaN(start.getTime())) return { decimal: '0.00000', years: 0, days: 0 };

  const diffTime = Math.max(0, today.getTime() - start.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const decimalYears = diffDays / 365;
  const years = Math.floor(decimalYears);
  const days = diffDays % 365;

  return {
    decimal: decimalYears.toFixed(5),
    years,
    days
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'ajustes' | 'resumen' | 'legal'>('ajustes');
  const [empEdits, setEmpEdits] = useState<Record<string, EditState>>(() => {
    const init: Record<string, EditState> = {};
    initialEmployees.forEach(e => {
        init[e.id] = { isExcluded: false, newAmount: e.netMonthly };
    });
    return init;
  });

  const [expEdits, setExpEdits] = useState<Record<string, EditState>>(() => {
    const init: Record<string, EditState> = {};
    initialFixedExpenses.forEach(e => {
        init[e.id] = { isExcluded: false, newAmount: e.amount };
    });
    return init;
  });

  const [copied, setCopied] = useState(false);

  const toggleEmpExclusion = (id: string) => {
    setEmpEdits(prev => ({
      ...prev,
      [id]: { ...prev[id], isExcluded: !prev[id].isExcluded }
    }));
  };

  const updateEmpAmount = (id: string, val: string) => {
    const num = parseFloat(val);
    setEmpEdits(prev => ({
      ...prev,
      [id]: { ...prev[id], newAmount: isNaN(num) ? 0 : num }
    }));
  };

  const toggleExpExclusion = (id: string) => {
    setExpEdits(prev => ({
      ...prev,
      [id]: { ...prev[id], isExcluded: !prev[id].isExcluded }
    }));
  };

  const updateExpAmount = (id: string, val: string) => {
    const num = parseFloat(val);
    setExpEdits(prev => ({
      ...prev,
      [id]: { ...prev[id], newAmount: isNaN(num) ? 0 : num }
    }));
  };

  const currentPayroll = useMemo(() => initialEmployees.reduce((sum, emp) => sum + emp.netMonthly, 0), []);
  const currentExpenses = useMemo(() => initialFixedExpenses.reduce((sum, exp) => sum + exp.amount, 0), []);
  const totalCurrentMonthly = currentPayroll + currentExpenses;

  const adjustedPayroll = useMemo(() => 
    initialEmployees.reduce((sum, emp) => {
        const edit = empEdits[emp.id];
        if (edit.isExcluded) return sum;
        return sum + edit.newAmount;
    }, 0)
  , [empEdits]);

  const adjustedExpenses = useMemo(() => 
    initialFixedExpenses.reduce((sum, exp) => {
        const edit = expEdits[exp.id];
        if (edit.isExcluded) return sum;
        return sum + edit.newAmount;
    }, 0)
  , [expEdits]);

  const totalAdjustedMonthly = adjustedPayroll + adjustedExpenses;
  
  const ahorroNomina = currentPayroll - adjustedPayroll;
  const ahorroGastos = currentExpenses - adjustedExpenses;
  const ahorroTotalMensual = ahorroNomina + ahorroGastos;
  const requerimiento6Meses = totalAdjustedMonthly * 6;

  const reqNomina6m = adjustedPayroll * 6;
  const reqGastos6m = adjustedExpenses * 6;
  
  const pctNomina = requerimiento6Meses > 0 ? (reqNomina6m / requerimiento6Meses) * 100 : 0;
  const pctGastos = requerimiento6Meses > 0 ? (reqGastos6m / requerimiento6Meses) * 100 : 0;

  const numEmpAjustes = initialEmployees.filter(e => empEdits[e.id].isExcluded || empEdits[e.id].newAmount !== e.netMonthly).length;
  const numExpAjustes = initialFixedExpenses.filter(e => expEdits[e.id].isExcluded || expEdits[e.id].newAmount !== e.amount).length;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(val);

  const chartData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => ({
      name: `MES ${i + 1}`,
      Original: totalCurrentMonthly,
      Ajustado: totalAdjustedMonthly,
    }));
  }, [totalCurrentMonthly, totalAdjustedMonthly]);

  const generateReportText = () => {
    let report = `RESUMEN DE AJUSTES FINANCIEROS Y OPERATIVOS\n`;
    report += `==============================================\n\n`;

    const empEliminados = initialEmployees.filter(e => empEdits[e.id].isExcluded);
    const empReducidos = initialEmployees.filter(e => (!empEdits[e.id].isExcluded && Math.abs(empEdits[e.id].newAmount - e.netMonthly) > 1));

    report += `--- A. AJUSTES EN NÓMINA ---\n`;
    if (empEliminados.length > 0) {
        report += `Personal Descartado:\n`;
        empEliminados.forEach(e => {
            report += `  • ${e.name} (${e.role}) - Rescate: ${formatCurrency(e.netMonthly)}\n`;
        });
    }
    if (empReducidos.length > 0) {
        report += `Personal con Ajuste Salarial:\n`;
        empReducidos.forEach(e => {
            const edit = empEdits[e.id];
            report += `  • ${e.name}: de ${formatCurrency(e.netMonthly)} a ${formatCurrency(edit.newAmount)} (Reducción: ${formatCurrency(e.netMonthly - edit.newAmount)})\n`;
        });
    }
    if (empEliminados.length === 0 && empReducidos.length === 0) {
        report += `  Sin ajustes.\n`;
    }
    report += `\n>> Ahorro Total en Nómina: ${formatCurrency(ahorroNomina)} mensual.\n\n`;

    const expEliminados = initialFixedExpenses.filter(e => expEdits[e.id].isExcluded);
    const expReducidos = initialFixedExpenses.filter(e => (!expEdits[e.id].isExcluded && Math.abs(expEdits[e.id].newAmount - e.amount) > 1));

    report += `--- B. AJUSTES EN GASTOS FIJOS ---\n`;
    if (expEliminados.length > 0) {
        report += `Gastos Eliminados:\n`;
        expEliminados.forEach(e => {
            report += `  • ${e.name} - Rescate: ${formatCurrency(e.amount)}\n`;
        });
    }
    if (expReducidos.length > 0) {
        report += `Gastos Ajustados/Reducidos:\n`;
        expReducidos.forEach(e => {
            const edit = expEdits[e.id];
            report += `  • ${e.name}: de ${formatCurrency(e.amount)} a ${formatCurrency(edit.newAmount)} (Reducción: ${formatCurrency(e.amount - edit.newAmount)})\n`;
        });
    }
    if (expEliminados.length === 0 && expReducidos.length === 0) {
        report += `  Sin ajustes.\n`;
    }
    report += `\n>> Ahorro Total en Gastos Fijos: ${formatCurrency(ahorroGastos)} mensual.\n\n`;

    report += `--- C. PROYECCIÓN FINANCIERA GLOBAL ---\n`;
    report += `Costo Actual Mensual (Nómina + Gastos): ${formatCurrency(totalCurrentMonthly)}\n`;
    report += `Nuevo Costo Operativo Mensual:          ${formatCurrency(totalAdjustedMonthly)}\n`;
    report += `Ahorro Total Mensual Logrado:           ${formatCurrency(ahorroTotalMensual)}\n`;
    report += `\n==============================================\n`;
    report += `PRESUPUESTO REQUERIDO 6 MESES:          ${formatCurrency(requerimiento6Meses)}\n`;
    report += `==============================================\n`;

    return report;
  };

  const copyToClipboard = () => {
    const text = generateReportText();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 text-slate-900 font-sans p-4 overflow-hidden select-none">
      {/* Header Section */}
      <header className="flex items-center justify-between border-b border-slate-300 pb-3 mb-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Simulador de Flujo Financiero Integral</h1>
          <p className="text-xs text-slate-500 uppercase font-semibold mt-1">AJUSTE DE OPERACIONES Y PROYECCIÓN A 6 MESES</p>
        </div>
        <div className="flex gap-4 items-stretch h-full">
          <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm flex flex-col justify-between min-w-[240px]">
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wide">Costo Base Mensual</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(totalCurrentMonthly)}</p>
            </div>
            <div className="border-t border-slate-100 mt-3 pt-2 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Nómina</p>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">{formatCurrency(currentPayroll)} <span className="font-normal opacity-70">({totalCurrentMonthly ? (currentPayroll/totalCurrentMonthly*100).toFixed(0) : 0}%)</span></p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Gastos</p>
                <p className="text-[11px] font-bold text-slate-600 mt-0.5">{formatCurrency(currentExpenses)} <span className="font-normal opacity-70">({totalCurrentMonthly ? (currentExpenses/totalCurrentMonthly*100).toFixed(0) : 0}%)</span></p>
              </div>
            </div>
          </div>
          
          <div className="bg-[#4F46E5] border border-indigo-700 p-3 rounded-lg shadow-sm flex flex-col justify-between min-w-[240px]">
            <div>
              <p className="text-[10px] text-indigo-200 uppercase font-bold tracking-wide">Nuevo Costo Mensual</p>
              <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalAdjustedMonthly)}</p>
            </div>
            <div className="border-t border-indigo-500 mt-3 pt-2 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] text-indigo-300 uppercase font-bold tracking-wider">Nómina</p>
                <p className="text-[11px] font-bold text-indigo-50 mt-0.5">{formatCurrency(adjustedPayroll)} <span className="font-normal opacity-70">({totalAdjustedMonthly ? (adjustedPayroll/totalAdjustedMonthly*100).toFixed(0) : 0}%)</span></p>
              </div>
              <div>
                <p className="text-[9px] text-indigo-300 uppercase font-bold tracking-wider">Gastos</p>
                <p className="text-[11px] font-bold text-indigo-50 mt-0.5">{formatCurrency(adjustedExpenses)} <span className="font-normal opacity-70">({totalAdjustedMonthly ? (adjustedExpenses/totalAdjustedMonthly*100).toFixed(0) : 0}%)</span></p>
              </div>
            </div>
          </div>

          <button 
            onClick={copyToClipboard} 
            className="flex flex-col items-center justify-center px-6 bg-slate-900 border border-slate-800 text-white rounded-lg hover:bg-slate-800 transition shadow-sm"
          >
            {copied ? <Check size={24} className="mb-2 text-emerald-400" /> : <Copy size={24} className="mb-2 text-slate-300" />}
            <span className="text-[11px] font-bold uppercase tracking-widest">{copied ? 'Copiado' : 'Exportar Texto'}</span>
          </button>
        </div>
      </header>

      <div className="flex border-b border-slate-300 mb-6 shrink-0 mt-2 gap-1 px-4">
        <button 
          className={`flex-1 py-3 font-bold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'ajustes' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'}`}
          onClick={() => setActiveTab('ajustes')}
        >
          1. Control de Ajustes
        </button>
        <button 
          className={`flex-1 py-3 font-bold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'resumen' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'}`}
          onClick={() => setActiveTab('resumen')}
        >
          2. Proyección y Metricas
        </button>
        <button 
          className={`flex-1 py-3 font-bold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'legal' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'}`}
          onClick={() => setActiveTab('legal')}
        >
          3. Antigüedad
        </button>
      </div>

      {/* Main Content: Tab Views */}
      <div className="flex-grow overflow-hidden flex flex-col min-h-0">
        
        {activeTab === 'ajustes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-grow overflow-hidden px-1">
            {/* Employee List Section */}
            <section className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden shadow-sm h-full">
              <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
                <h2 className="text-sm font-bold uppercase text-slate-700 tracking-wide">Gestión de Nómina ({initialEmployees.length} pax)</h2>
                {numEmpAjustes > 0 && <span className="text-[11px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">{numEmpAjustes} Ajustes</span>}
              </div>
              <div className="overflow-y-auto text-sm flex-grow p-2">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 border-b border-slate-100">
                    <tr className="text-slate-500 italic text-xs">
                      <th className="p-4 font-normal">Nombre / Puesto</th>
                      <th className="p-4 font-normal w-16 text-center" title="Activo/Excluir">Ok</th>
                      <th className="p-4 text-right font-normal">Asignación Mensual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {initialEmployees.sort((a,b) => b.netMonthly - a.netMonthly).map(emp => {
                      const edit = empEdits[emp.id];
                      return (
                        <tr key={emp.id} className={`transition-colors hover:bg-slate-50/50 group`}>
                          <td className={`p-4 transition-opacity ${edit.isExcluded ? 'opacity-40' : ''}`}>
                            <p className="font-bold text-slate-900 text-xs">{emp.name}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 tracking-tight">{emp.role}</p>
                          </td>
                          <td className="p-4 text-center align-middle">
                            <button
                              onClick={() => toggleEmpExclusion(emp.id)}
                              className={`w-6 h-6 mx-auto transition-colors flex items-center justify-center rounded-md border-2 ${
                                edit.isExcluded ? 'bg-slate-100 border-slate-300 hover:bg-slate-200' : 'bg-indigo-500 border-indigo-500 hover:bg-indigo-600'
                              }`}
                            >
                              {!edit.isExcluded && <Check size={16} className="text-white" strokeWidth={3.5} />}
                            </button>
                          </td>
                          <td className="p-4 text-right align-middle">
                            <div className="flex flex-col items-end">
                              <div className="flex items-center">
                                <span className={`text-slate-400 font-mono text-sm mr-2 ${edit.isExcluded && 'opacity-50'}`}>$</span>
                                <input 
                                  type="number" 
                                  value={edit.newAmount}
                                  onChange={(e) => updateEmpAmount(emp.id, e.target.value)}
                                  disabled={edit.isExcluded}
                                  className={`w-28 text-right font-mono text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/30 border rounded-md px-3 py-1.5 transition-all ${
                                    edit.isExcluded ? 'opacity-50 line-through text-slate-400 border-slate-200 bg-slate-50 shadow-none' : 
                                    edit.newAmount !== emp.netMonthly ? 'text-indigo-700 font-bold border-indigo-300 bg-indigo-50/30 shadow-inner' : 'text-slate-700 border-slate-300 hover:border-slate-400 shadow-sm'
                                  }`}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Expenses Simulation */}
            <section className="bg-white border border-slate-200 rounded-xl flex flex-col shadow-sm h-full overflow-hidden">
              <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
                 <h2 className="text-sm font-bold uppercase text-slate-700 tracking-wide">Gastos Fijos & Servicios</h2>
                 {numExpAjustes > 0 && <span className="text-[11px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">{numExpAjustes} Ajustes</span>}
              </div>
              <div className="overflow-y-auto p-4 flex-grow">
                 <div className="grid grid-cols-1 gap-3.5">
                  {initialFixedExpenses.map(exp => {
                    const edit = expEdits[exp.id];
                    return (
                      <div 
                        key={exp.id} 
                        className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${
                          edit.isExcluded ? 'bg-slate-50 border-slate-200' : 
                          edit.newAmount !== exp.amount ? 'bg-indigo-50/30 border-indigo-200 shadow-sm focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/20' : 'bg-white border-slate-200 shadow-sm hover:border-slate-300 focus-within:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-4 overflow-hidden flex-grow mr-4">
                          <button
                            onClick={() => toggleExpExclusion(exp.id)}
                            className={`w-6 h-6 shrink-0 transition-colors flex items-center justify-center rounded-md border-2 hover:scale-105 ${
                              edit.isExcluded ? 'bg-white border-slate-300 hover:bg-slate-100' : 'bg-indigo-500 border-indigo-500 hover:bg-indigo-600'
                            }`}
                          >
                            {!edit.isExcluded && <Check size={16} className="text-white" strokeWidth={3.5} />}
                          </button>
                          <span className={`text-sm truncate font-bold ${edit.isExcluded ? 'text-slate-400 font-normal' : 'text-slate-800'}`}>{exp.name}</span>
                        </div>
                        
                        <div className="flex flex-col items-end shrink-0">
                          <div className="flex items-center">
                            <span className={`text-slate-400 font-mono text-sm mr-2 ${edit.isExcluded && 'opacity-50'}`}>$</span>
                            <input 
                              type="number"
                              value={edit.newAmount}
                              onChange={(e) => updateExpAmount(exp.id, e.target.value)}
                              disabled={edit.isExcluded}
                              className={`w-28 text-right font-mono text-sm bg-white outline-none border rounded-md px-3 py-1.5 shadow-sm transition-all focus:ring-2 focus:ring-indigo-500/30 ${
                                edit.isExcluded ? 'opacity-50 line-through text-slate-400 border-slate-200 bg-slate-50 shadow-none' : 
                                edit.newAmount !== exp.amount ? 'text-indigo-700 font-bold border-indigo-300 bg-indigo-50/30 shadow-inner' : 'text-slate-700 border-slate-300'
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Right Column: Visualization & Projection Tab */}
        {activeTab === 'resumen' && (
          <div className="flex flex-col gap-6 overflow-y-auto h-full px-1 pb-4">
            {/* Summary Details Table */}
            <section className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm shrink-0">
              <h2 className="text-base font-bold uppercase text-slate-700 mb-4 border-b border-slate-100 pb-2">Desglose de Presupuesto Requerido (6 Meses)</h2>
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm mb-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr className="text-xs uppercase font-bold text-slate-500">
                        <th className="p-4 font-bold">Concepto (6 Meses)</th>
                        <th className="p-4 text-right font-bold w-1/4">Presupuesto Actual</th>
                        <th className="p-4 text-right font-bold text-indigo-700 w-1/4">Escenario Ajustado</th>
                        <th className="p-4 text-right font-bold text-emerald-600 w-1/4">Ahorro Generado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-bold text-slate-700">Nómina</td>
                        <td className="p-4 text-right font-mono text-slate-500">{formatCurrency(currentPayroll * 6)}</td>
                        <td className="p-4 text-right font-mono font-bold text-indigo-700">{formatCurrency(reqNomina6m)} <span className="text-[10px] text-indigo-400 block font-sans font-medium">{pctNomina.toFixed(1)}% del total</span></td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600">-{formatCurrency(ahorroNomina * 6)}</td>
                      </tr>
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-bold text-slate-700">Gastos Fijos</td>
                        <td className="p-4 text-right font-mono text-slate-500">{formatCurrency(currentExpenses * 6)}</td>
                        <td className="p-4 text-right font-mono font-bold text-indigo-700">{formatCurrency(reqGastos6m)} <span className="text-[10px] text-indigo-400 block font-sans font-medium">{pctGastos.toFixed(1)}% del total</span></td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600">-{formatCurrency(ahorroGastos * 6)}</td>
                      </tr>
                      <tr className="bg-slate-800 border-t-2 border-slate-900 text-white">
                        <td className="p-4 font-bold uppercase text-xs text-slate-300">Total Requerido</td>
                        <td className="p-4 text-right font-mono text-slate-400 font-bold">{formatCurrency((totalCurrentMonthly) * 6)}</td>
                        <td className="p-4 text-right font-mono font-bold text-white text-lg">{formatCurrency(requerimiento6Meses)}</td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-400 text-lg">-{formatCurrency((ahorroTotalMensual) * 6)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <h2 className="text-base font-bold uppercase text-slate-700 mb-4 border-b border-slate-100 pb-2">Impacto de Ajustes (Mensual)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-4 border rounded-xl border-emerald-100 bg-emerald-50/50">
                  <p className="text-xs uppercase text-emerald-600 font-bold mb-2">Ahorro en Nómina (Mensual)</p>
                  <p className="text-2xl font-mono font-bold text-emerald-700 tracking-tight">{formatCurrency(ahorroNomina)}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-2 opacity-80">Mejora por ajustes de personal</p>
                </div>
                <div className="p-4 border rounded-xl border-emerald-100 bg-emerald-50/50">
                  <p className="text-xs uppercase text-emerald-600 font-bold mb-2">Ahorro en Gastos (Mensual)</p>
                  <p className="text-2xl font-mono font-bold text-emerald-700 tracking-tight">{formatCurrency(ahorroGastos)}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-2 opacity-80">Mejora en operativos fijos</p>
                </div>
                <div className="p-4 border rounded-xl border-emerald-100 bg-emerald-50/50">
                  <p className="text-xs uppercase text-emerald-600 font-bold mb-2">Ahorro Total (Mensual)</p>
                  <p className="text-2xl font-mono font-bold text-emerald-700 tracking-tight">{formatCurrency(ahorroTotalMensual)}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-2 opacity-80">Reducción total del Burn Rate</p>
                </div>
              </div>
            </section>

            {/* Projection Graph Card */}
            <section className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex-grow min-h-[400px] flex flex-col">
              <div className="flex items-center justify-between mb-6 shrink-0">
                <h2 className="text-base font-bold uppercase text-slate-700">Proyección Mensualizada Comparativa</h2>
                <div className="flex gap-6 text-xs font-bold uppercase bg-slate-50 px-3 py-1.5 rounded-md border border-slate-100">
                  <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 bg-slate-300 rounded-sm"></div> Costo Base</div>
                  <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 bg-indigo-600 rounded-sm"></div> Costo Ajustado</div>
                </div>
              </div>
              
              <div className="flex-grow w-full min-h-0 relative -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 0 }} barGap={6}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569', fontFamily: 'monospace', fontWeight: 600 }} axisLine={{stroke: '#CBD5E1'}} tickLine={false} dy={16} />
                    <YAxis 
                      tickFormatter={(val) => `$${val/1000}k`} 
                      tick={{ fontSize: 12, fill: '#475569', fontFamily: 'monospace' }} 
                      axisLine={false} 
                      tickLine={false} 
                      dx={-10}
                    />
                    <Tooltip 
                      cursor={{fill: '#F8FAFC', opacity: 0.8}} 
                      formatter={(value: number, name: string) => [formatCurrency(value), name]}
                      contentStyle={{ fontSize: '14px', borderRadius: '12px', border: '1px solid #E2E8F0', padding: '16px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }} 
                    />
                    <Bar dataKey="Original" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={60} />
                    <Bar dataKey="Ajustado" fill="#4F46E5" radius={[4, 4, 0, 0]} maxBarSize={60} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        )}
        {/* Legal/Antigüedad Tab */}
        {activeTab === 'legal' && (
          <div className="flex flex-col gap-6 overflow-y-auto h-full px-1 pb-4">
            <section className="bg-white border border-slate-200 rounded-xl flex flex-col shadow-sm h-full overflow-hidden">
              <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
                <h2 className="text-sm font-bold uppercase text-slate-700 tracking-wide">Antigüedad</h2>
              </div>
              <div className="overflow-y-auto text-sm flex-grow">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 shadow-sm z-10 backdrop-blur-sm bg-slate-50/95">
                    <tr className="text-xs uppercase font-bold text-slate-500">
                      <th className="p-4">Empleado</th>
                      <th className="p-4">Fecha Ingreso</th>
                      <th className="p-4 text-right">Antigüedad (Desc.)</th>
                      <th className="p-4 text-right">Años</th>
                      <th className="p-4 text-right">Días</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {initialEmployees.filter(emp => emp.startDate).map(emp => {
                      const antiguedad = calcAntiguedad(emp.startDate!);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-bold text-slate-700 text-xs">{emp.name}</td>
                          <td className="px-4 py-3 text-slate-600 font-mono text-xs">{emp.startDate}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-600 text-xs">{antiguedad.decimal}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-600 text-xs">{antiguedad.years}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-600 text-xs">{antiguedad.days}</td>
                        </tr>
                      );
                    })}
                    {initialEmployees.filter(emp => !emp.startDate).map(emp => (
                      <tr key={emp.id} className="hover:bg-slate-50 transition-colors opacity-60">
                        <td className="px-4 py-3 font-bold text-slate-700 text-xs">{emp.name}</td>
                        <td className="px-4 py-3 text-slate-400 font-mono text-xs italic" colSpan={4}>Información de antigüedad no disponible</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Footer Bar */}
      <footer className="mt-4 py-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-mono shrink-0">
        <p>DATOS FUENTE: ASIMILADOS ITZEGENTE & GRUPO RODRAN</p>
        <p className="bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold tracking-wider">CONFIDENCIAL - USO INTERNO</p>
      </footer>
    </div>
  );
}

