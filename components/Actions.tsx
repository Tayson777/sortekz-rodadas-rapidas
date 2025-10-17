import React from 'react';
import { formatKz } from '../services/utils';

interface ActionsProps {
    onConfirm: () => void;
    onClear: () => void;
    onForceDraw: () => void;
    currentCost: number;
    disabled: boolean;
}

const baseGhostBtn = "bg-transparent border border-slate-600 text-slate-300 px-3 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent";

const Actions: React.FC<ActionsProps> = ({ onConfirm, onClear, onForceDraw, currentCost, disabled }) => {
    return (
        <div className="flex gap-2 items-center mt-4 flex-wrap">
            <button 
                onClick={onConfirm}
                className="px-4 py-2 rounded-lg border-0 bg-blue-600 text-white font-bold cursor-pointer hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                disabled={disabled}
            >
                Confirmar Apostas
            </button>
            <button onClick={onClear} className={baseGhostBtn} disabled={disabled}>Limpar Seleção</button>
            <div className="ml-auto text-sm text-slate-400">
                Custo atual: <strong className="text-slate-100">{formatKz(currentCost)}</strong>
            </div>
        </div>
    );
};

export default Actions;