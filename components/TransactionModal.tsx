
import React, { useState, useEffect } from 'react';
import { formatKz } from '../services/utils';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (amount: number) => void;
    type: 'deposit' | 'withdraw';
    currentBalance: number;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSubmit, type, currentBalance }) => {
    const [amount, setAmount] = useState('');

    useEffect(() => {
        if (!isOpen) {
            setAmount(''); // Reset amount when modal closes
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const title = type === 'deposit' ? 'Fazer um Depósito' : 'Fazer uma Retirada';
    const buttonText = type === 'deposit' ? 'Confirmar Depósito' : 'Confirmar Retirada';
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            alert('Por favor, insira um valor válido.');
            return;
        }
        if (type === 'withdraw' && numAmount > currentBalance) {
            alert('O valor da retirada não pode ser maior que o seu saldo atual.');
            return;
        }
        onSubmit(numAmount);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div 
                className="w-[480px] max-w-full bg-slate-900 rounded-2xl p-6 text-left shadow-2xl shadow-black/80 border border-slate-700" 
                role="dialog" 
                aria-modal="true" 
                aria-label={title}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="m-0 text-white text-xl font-extrabold">{title}</h2>
                    <button 
                        onClick={onClose}
                        className="text-2xl text-slate-400 hover:text-white transition-colors"
                        aria-label="Fechar"
                    >
                        &times;
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-sm text-center text-yellow-300 bg-yellow-900/20 p-2 rounded-md">
                        <strong>Atenção:</strong> Todas as transações são simuladas para fins de teste.
                    </p>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <label htmlFor="amount" className="font-medium text-slate-300">
                                Valor (Kz)
                            </label>
                            <span className="text-slate-400">Saldo atual: {formatKz(currentBalance)}</span>
                        </div>
                        <input
                            id="amount"
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-slate-600 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                            required
                            autoFocus
                            min="0.01"
                            step="any"
                        />
                    </div>
                    
                    <button
                        type="submit"
                        className="!mt-6 w-full px-4 py-3 rounded-lg border-0 bg-blue-600 text-white font-bold cursor-pointer hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!amount || parseFloat(amount) <= 0}
                    >
                        {buttonText}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TransactionModal;
