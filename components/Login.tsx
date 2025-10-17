import React, { useState } from 'react';

interface LoginProps {
    onLogin: (name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onLogin(name.trim());
        }
    };

    return (
        <div className="fixed inset-0 bg-gradient-to-b from-slate-900 to-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-slate-800/50 rounded-xl p-6 sm:p-8 shadow-2xl shadow-black/60 border border-slate-700">
                <h1 className="text-3xl font-bold text-blue-500 tracking-wide text-center">SorteKZ</h1>
                <p className="text-slate-400 mt-2 text-center text-sm">Bem-vindo! Insira seu nome para começar a jogar.</p>
                
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="playerName" className="block text-sm font-medium text-slate-300">
                            Seu nome ou identificador
                        </label>
                        <input
                            id="playerName"
                            type="text"
                            placeholder="Nome para identificação"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-2 w-full px-4 py-3 rounded-lg border border-slate-600 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                            required
                            autoFocus
                        />
                    </div>
                    
                    <button
                        type="submit"
                        className="!mt-6 w-full px-4 py-3 rounded-lg border-0 bg-blue-600 text-white font-bold cursor-pointer hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!name.trim()}
                    >
                        Entrar e Jogar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;