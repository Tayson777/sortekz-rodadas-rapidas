import React from 'react';

interface ControlsProps {
    playerName: string;
    onLogout: () => void;
    soundOn: boolean;
    onMuteToggle: () => void;
    timeLeft: number;
    roundActive: boolean;
    isResultsView: boolean;
}

const Controls: React.FC<ControlsProps> = ({ playerName, onLogout, soundOn, onMuteToggle, timeLeft, roundActive, isResultsView }) => {
    
    const getTimerLabel = () => {
        if (isResultsView) return 'Próxima Rodada em';
        if (roundActive) return 'Contador';
        return 'Aguarde';
    };

    const getTimerValue = () => {
        if (roundActive || isResultsView) return `${timeLeft}s`;
        return '—';
    };
    
    return (
        <div className="flex gap-3 items-center mb-4 flex-wrap">
            <div className="flex-1 flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-lg border border-slate-700 min-w-[200px]">
                <span className="text-sm text-slate-400">Jogador:</span>
                <strong className="text-slate-100 truncate">{playerName}</strong>
                <button 
                    onClick={onLogout}
                    className="ml-auto text-xs text-slate-400 hover:text-white transition-colors flex-shrink-0"
                    title="Sair"
                >
                    (Sair)
                </button>
            </div>
            <button
                onClick={onMuteToggle}
                className="bg-transparent border border-slate-600 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-700 transition-colors"
            >
                {soundOn ? '🔊 Som: On' : '🔇 Som: Off'}
            </button>
            <div className="ml-auto text-right flex-shrink-0">
                <div className="text-xs text-slate-400">{getTimerLabel()}</div>
                <div className="font-bold font-mono text-lg">{getTimerValue()}</div>
            </div>
        </div>
    );
};

export default Controls;