
import React from 'react';
import { HistoryRecord } from '../types';
import { escapeHtml } from '../services/utils';

interface HistoryPanelProps {
    history: HistoryRecord[];
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history }) => {
    return (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <strong className="block text-base text-slate-100">Histórico (últimas 8 rodadas)</strong>
            <div className="mt-2 max-h-[300px] overflow-y-auto pr-2">
                {history.length === 0 ? (
                    <p className="text-sm text-slate-400">Nenhuma rodada ainda.</p>
                ) : (
                    <div className="space-y-2">
                        {history.map((h, index) => (
                            <div key={index} className="pb-2 border-b border-slate-700 last:border-b-0">
                                <div className="text-xs text-slate-500">{h.date}</div>
                                <div className="text-sm text-slate-300" dangerouslySetInnerHTML={{ __html: escapeHtml(h.summary) }}/>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryPanel;