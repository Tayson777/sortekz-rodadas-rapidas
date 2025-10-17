import React from 'react';

interface HeaderProps {
    onShowRules: () => void;
}

const Header: React.FC<HeaderProps> = ({ onShowRules }) => {
    return (
        <header className="flex justify-between items-start sm:items-center flex-col sm:flex-row">
            <div>
                <h1 className="text-3xl font-bold text-blue-500 tracking-wide">SorteKZ</h1>
                <p className="text-slate-400 mt-1 max-w-2xl text-sm">
                    Escolhe números (0–99). Preço por número: <strong>100 Kz</strong>. Rodada inicia na primeira seleção e dura <strong>10 segundos</strong>. Regras de capacidade adaptam-se ao número de participantes.
                </p>
            </div>
            <div className="text-right mt-3 sm:mt-0 flex-shrink-0 flex flex-col items-end gap-2">
                 <button 
                    onClick={onShowRules}
                    className="bg-transparent border border-slate-600 text-slate-300 px-3 py-1.5 rounded-lg text-xs hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500"
                >
                    Como Jogar?
                </button>
                <div className="text-xs text-slate-500">Versão: Teste</div>
            </div>
        </header>
    );
};

export default Header;