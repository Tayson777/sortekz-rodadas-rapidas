
import React from 'react';
import { formatKz } from '../services/utils';

interface WalletPanelProps {
    balance: number;
    onDeposit: () => void;
    onWithdraw: () => void;
}

const baseGhostBtn = "flex-1 bg-transparent border border-slate-600 text-slate-300 px-3 py-2 rounded-lg text-xs hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500";

const WalletPanel: React.FC<WalletPanelProps> = ({ balance, onDeposit, onWithdraw }) => {
    return (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <div className="flex justify-between items-center text-sm text-slate-400">
                <span>Seu Saldo</span>
                <span className="font-bold text-xl text-white">{formatKz(balance)}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
                Use os botões abaixo para gerir seus fundos (simulado).
            </p>
            <hr className="border-0 border-t border-slate-700 my-3" />
            <div className="mt-3 flex gap-2">
                <button onClick={onDeposit} className={baseGhostBtn}>Depositar</button>
                <button onClick={onWithdraw} className={baseGhostBtn}>Retirar</button>
            </div>
        </div>
    );
};

export default WalletPanel;
