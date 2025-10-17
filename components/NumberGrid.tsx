import React from 'react';
import { BoardSlot } from '../types';

interface NumberGridProps {
    board: BoardSlot[];
    playerName: string;
    capacity: number;
    onNumberClick: (num: number) => void;
    disabled: boolean;
}

const NumberGrid: React.FC<NumberGridProps> = ({ board, playerName, capacity, onNumberClick, disabled }) => {
    return (
        <div className={`grid grid-cols-10 gap-1 sm:gap-1.5 p-3 rounded-lg bg-slate-800/50 transition-opacity ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {board.map(slot => {
                const myPicks = slot.owners.filter(o => o.ownerName === playerName);
                const isMyPendingPick = myPicks.some(p => !p.confirmed);
                const isMyConfirmedPick = myPicks.some(p => p.confirmed);
                
                const otherPicksCount = slot.owners.filter(o => o.ownerName !== playerName).length;
                const isFull = slot.owners.length >= capacity;
                
                let buttonClasses = "py-2.5 rounded-md border-0 font-bold cursor-pointer transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500";
                
                if (isMyPendingPick) {
                    // My selection, not yet confirmed
                    buttonClasses += " bg-blue-600 text-white hover:bg-blue-500 animate-pulse-selected";
                } else if (isMyConfirmedPick) {
                    // My confirmed bet, show differently
                    buttonClasses += " bg-green-600 text-white opacity-90";
                } else if (isFull) {
                    // Full with other players' bets
                    buttonClasses += " bg-slate-700 text-slate-400 cursor-not-allowed opacity-80";
                } else {
                     // Available or taken by others but not full
                    buttonClasses += " bg-slate-700/50 text-slate-200 hover:bg-slate-700 transform hover:-translate-y-0.5";
                }

                if (disabled && !isMyPendingPick) {
                    buttonClasses += " cursor-not-allowed";
                }

                return (
                    <button
                        key={slot.n}
                        className={buttonClasses}
                        disabled={disabled || (isFull && !isMyPendingPick)}
                        onClick={() => onNumberClick(slot.n)}
                    >
                        <div className="text-sm">{slot.n}</div>
                        {(slot.owners.length > 0) && (
                            <div className="text-xs mt-1 text-blue-300/80">{slot.owners.length}/{capacity}</div>
                        )}
                    </button>
                );
            })}
        </div>
    );
};

export default React.memo(NumberGrid);