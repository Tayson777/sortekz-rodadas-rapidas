import React from 'react';

interface RulesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const RuleItem: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h4 className="font-bold text-blue-400">{title}</h4>
        <p className="text-sm text-slate-300 mt-1">{children}</p>
    </div>
);

const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div 
                className="w-[720px] max-w-full bg-slate-900 rounded-2xl p-6 text-left shadow-2xl shadow-black/80 border border-slate-700 max-h-[90vh] overflow-y-auto" 
                role="dialog" 
                aria-modal="true" 
                aria-label="Como Jogar"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="m-0 text-white text-2xl font-extrabold">Como Jogar SorteKZ</h2>
                    <button 
                        onClick={onClose}
                        className="text-2xl text-slate-400 hover:text-white transition-colors"
                        aria-label="Fechar"
                    >
                        &times;
                    </button>
                </div>
                
                <div className="space-y-4">
                    <RuleItem title="1. Insere o Teu Nome">
                        Antes de tudo, insere o teu nome ou número de telefone no campo no topo. Isto identifica as tuas escolhas.
                    </RuleItem>
                    <RuleItem title="2. Escolhe os Teus Números">
                        Clica nos números de 0 a 99 no painel. Cada número selecionado custa <strong>100 Kz</strong>. Podes desmarcar um número clicando nele novamente.
                    </RuleItem>
                    <RuleItem title="3. Confirma a Tua Aposta">
                        As tuas escolhas são apenas reservas até clicares em "Confirmar Apostas". A confirmação deduz o valor do teu saldo e valida a tua participação no sorteio.
                    </RuleItem>
                     <RuleItem title="O Contador de 10 Segundos">
                        A primeira seleção de um número por qualquer jogador inicia um contador de 10 segundos para a rodada. Quando o tempo acaba, o sorteio começa automaticamente.
                    </RuleItem>
                    <RuleItem title="Regras de Capacidade">
                        Cada número tem uma capacidade máxima de seleções, que aumenta com o número de jogadores únicos na rodada. Isto garante que o jogo seja justo e dinâmico. A capacidade atual é mostrada abaixo das ações.
                    </RuleItem>
                     <RuleItem title="Sorteio e Prémios">
                        Dez números são sorteados aleatoriamente. O fundo de prémios, correspondente a <strong>60% do valor total apostado</strong>, é dividido pelos 10 números sorteados com pesos diferentes:
                        <ul className="list-disc list-inside mt-2 pl-2 text-xs grid grid-cols-2 gap-x-4">
                            <li><strong>1º Prémio:</strong> 25% do fundo</li>
                            <li><strong>2º Prémio:</strong> 20% do fundo</li>
                            <li><strong>3º Prémio:</strong> 15% do fundo</li>
                            <li><strong>4º Prémio:</strong> 10% do fundo</li>
                            <li><strong>5º Prémio:</strong> 8% do fundo</li>
                            <li><strong>6º Prémio:</strong> 6% do fundo</li>
                            <li><strong>7º Prémio:</strong> 5% do fundo</li>
                            <li><strong>8º Prémio:</strong> 4% do fundo</li>
                            <li><strong>9º Prémio:</strong> 3.5% do fundo</li>
                            <li><strong>10º Prémio:</strong> 3.5% do fundo</li>
                        </ul>
                        O prémio de cada número é dividido igualmente entre todos os jogadores que o selecionaram. Se um número sorteado não tiver apostas, o prémio correspondente não é atribuído.
                    </RuleItem>
                </div>

                <div className="mt-6 text-center">
                    <button 
                        onClick={onClose} 
                        className="bg-blue-600 text-white font-bold px-5 py-2 rounded-lg text-sm hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
                    >
                        Entendi, fechar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RulesModal;