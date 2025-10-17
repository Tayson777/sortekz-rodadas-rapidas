

import React from 'react';
import { HistoryRecord } from '../types';
import { escapeHtml, formatKz, padNumber } from '../services/utils';

interface ResultsProps {
    lastRecord: HistoryRecord | null;
    isNewRound: boolean;
}

const Results: React.FC<ResultsProps> = ({ lastRecord, isNewRound }) => {
    // Create a set of numbers that have winners for quick lookup
    const winningNumbersWithPayouts = new Set(
        (lastRecord?.payoutDetails || []) // FIX: Safely handle null lastRecord
            .filter(p => p.splits.length > 0)
            .map(p => p.num)
    );

    return (
        <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl text-slate-200">
            <strong className="block text-base">Último resultado</strong>
            <div className="mt-2">
                {!lastRecord ? (
                    <p className="text-sm text-slate-400">Nenhuma rodada ainda.</p>
                ) : (
                    <div className="space-y-3">
                        <div className="text-sm">Números sorteados:{' '}
                            <strong className="text-lg tracking-wider text-white">
                                {lastRecord.nums.map((num, index) => {
                                    const hasWinners = winningNumbersWithPayouts.has(num);
                                    const animationClass = isNewRound && hasWinners ? 'winning-number-pop' : '';
                                    return (
                                        <React.Fragment key={index}>
                                            <span className={animationClass}>{padNumber(num)}</span>
                                            {index < lastRecord.nums.length - 1 && ' — '}
                                        </React.Fragment>
                                    );
                                })}
                            </strong>
                        </div>
                        <div className="space-y-3 pt-2">
                            {lastRecord.payoutDetails.map((p, idx) => (
                                <div key={idx}>
                                    {p.splits.length === 0 ? (
                                        <div className="text-sm text-slate-400">
                                            {idx + 1}º — Número <strong>{padNumber(p.num)}</strong> — sem ganhadores.
                                        </div>
                                    ) : (
                                        <>
                                            <div className="text-base font-semibold">{idx + 1}º — Número <strong>{padNumber(p.num)}</strong> — {p.splits.length} Ganhador(es)</div>
                                            {p.splits.slice(0, 5).map((s, sIdx) => (
                                                 <div key={sIdx} className="text-sm pl-4 text-slate-300">
                                                    {escapeHtml(s.owner)} recebe <strong>{formatKz(s.amount)}</strong>
                                                </div>
                                            ))}
                                            {p.splits.length > 5 && <div className="text-sm pl-4 text-slate-400">... e {p.splits.length - 5} outros.</div>}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="text-xs pt-2 text-slate-400">
                           Total Apostado: {formatKz(lastRecord.collected)}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Results;