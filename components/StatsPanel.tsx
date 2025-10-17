

import React from 'react';
import { HistoryRecord } from '../types';
import { formatKz } from '../services/utils';

interface StatsPanelProps {
    totalValueBet: number;
    bettorCount: number;
    lastRecord: HistoryRecord | null;
}

const StatItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between text-sm text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-slate-100">{value}</span>
    </div>
);

const baseGhostBtn = "flex-1 bg-transparent border border-slate-600 text-slate-300 px-3 py-2 rounded-lg text-xs hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500";

const StatsPanel: React.FC<StatsPanelProps> = ({ totalValueBet, bettorCount, lastRecord }) => {
    
    const handleExport = () => {
        if (!lastRecord) return alert('Nenhuma rodada ainda.');
        const blob = new Blob([JSON.stringify(lastRecord, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sortekz_result.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleCopy = () => {
        if (!lastRecord) return alert('Nenhuma rodada ainda.');
        navigator.clipboard.writeText(lastRecord.summary).then(() => alert('Resumo copiado!'));
    };

    return (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <div className="space-y-1.5">
                <StatItem label="Número de apostadores" value={String(bettorCount)} />
                <StatItem label="Total de valor apostado" value={formatKz(totalValueBet)} />
            </div>
            <hr className="border-0 border-t border-slate-700 my-3" />
            <div className="text-xs text-slate-400">Cada 100 Kz pode valer mais de 500 Kz em prémios!</div>
            <div className="mt-3 flex gap-2">
                <button onClick={handleExport} className={baseGhostBtn}>Exportar último (JSON)</button>
                <button onClick={handleCopy} className={baseGhostBtn}>Copiar resumo</button>
            </div>
        </div>
    );
};

export default StatsPanel;