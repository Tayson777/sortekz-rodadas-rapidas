

import React from 'react';
import { HistoryRecord } from '../types';
import { formatKz, escapeHtml, padNumber } from '../services/utils';

interface WinnersPanelProps {
    history: HistoryRecord[];
    isNewRound: boolean;
}

interface Win {
    owner: string;
    amount: number;
    num: number;
    date: string;
}

const WinnersPanel: React.FC<WinnersPanelProps> = ({ history, isNewRound }) => {
    const latestDate = history.length > 0 ? history[0].date : null;

    // Flatten the history data to get a simple list of all wins.
    const allWins: Win[] = history.flatMap(record =>
        record.payoutDetails.flatMap(detail =>
            detail.splits.map(split => ({
                owner: split.owner,
                amount: split.amount,
                num: detail.num,
                date: record.date,
            }))
        )
    );

    // Isolate the new wins to calculate their staggered animation delay
    const newWinsForThisRound = allWins.filter(w => isNewRound && w.date === latestDate);

    return (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <strong className="block text-base text-slate-100">Ganhadores Recentes</strong>
            <div className="mt-2 max-h-[300px] overflow-y-auto pr-2">
                {allWins.length === 0 ? (
                    <p className="text-sm text-slate-400">Ainda sem ganhadores.</p>
                ) : (
                    <div className="space-y-2">
                        {allWins.map((win) => {
                            const isNewEntry = isNewRound && win.date === latestDate;
                            const rowAnimationClass = isNewEntry ? 'new-winner-animation' : '';
                            
                            // Using a more stable key
                            const uniqueKey = `${win.date}-${win.owner}-${win.num}-${win.amount}`;

                            let animationStyle: React.CSSProperties = {};
                            if (isNewEntry) {
                                // Find the index of this win within the list of *new* wins
                                const newIndex = newWinsForThisRound.findIndex(newWin => 
                                    newWin.owner === win.owner && 
                                    newWin.amount === win.amount && 
                                    newWin.num === win.num &&
                                    newWin.date === win.date
                                );

                                if (newIndex !== -1) {
                                    animationStyle = { animationDelay: `${newIndex * 200}ms` };
                                }
                            }

                            return (
                                <div 
                                    key={uniqueKey} 
                                    className={`pb-2 border-b border-slate-700 last:border-b-0 ${rowAnimationClass}`}
                                    style={animationStyle}
                                >
                                    <p className="text-sm text-slate-300">
                                        {escapeHtml(win.owner)} ganhou{' '}
                                        <strong>{formatKz(win.amount)}</strong> com o nº{' '}
                                        <strong className={isNewEntry ? 'winning-number-pop' : ''}>
                                            {padNumber(win.num)}
                                        </strong>
                                    </p>
                                    <div className="text-xs text-slate-500">{win.date}</div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WinnersPanel;