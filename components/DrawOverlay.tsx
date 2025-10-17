

import React, { useState, useEffect, useRef } from 'react';
import { padNumber, formatKz } from '../services/utils';
import * as AudioService from '../services/audioService';
import { PayoutDetail } from '../types';

interface DrawOverlayProps {
    isDrawing: boolean;
    finalNumbers: number[];
    onClose: () => void;
    onAnimationComplete: () => void;
    soundOn: boolean;
    payoutDetails: PayoutDetail[];
}

const DrawOverlay: React.FC<DrawOverlayProps> = ({ isDrawing, finalNumbers, onClose, onAnimationComplete, soundOn, payoutDetails }) => {
    const [slots, setSlots] = useState<string[]>(Array(10).fill('--'));
    const [isFinal, setIsFinal] = useState<boolean[]>(Array(10).fill(false));
    const [showSummary, setShowSummary] = useState(false);
    const animationFrameRef = useRef<number | null>(null);
    const tickIntervalRef = useRef<number | null>(null);

    const stopAnimation = () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        if (tickIntervalRef.current) {
            clearInterval(tickIntervalRef.current);
            tickIntervalRef.current = null;
        }
    };
    
    useEffect(() => {
        if (isDrawing) {
            setSlots(Array(10).fill('--'));
            setIsFinal(Array(10).fill(false));
            setShowSummary(false); // Reset summary view
            let start: number | null = null;
            const duration = 2000;
            
            AudioService.playBeep({ freq: 900, dur: 0.06, vol: 0.08, soundOn });
            tickIntervalRef.current = window.setInterval(() => {
                AudioService.playBeep({ freq: 600, dur: 0.04, vol: 0.04, soundOn });
            }, 120);

            const animate = (timestamp: number) => {
                if (!start) start = timestamp;
                const elapsed = timestamp - start;
                
                const newSlots = slots.map((_, idx) => {
                    const slotDelay = idx * 200;
                    if (elapsed < slotDelay) return '--';
                    if (elapsed < duration + slotDelay) {
                        return padNumber(Math.floor(Math.random() * 100));
                    }
                    return padNumber(finalNumbers[idx]);
                });

                const newIsFinal = isFinal.map((_, idx) => {
                    return elapsed >= duration + (idx * 200);
                });
                
                setSlots(newSlots);
                setIsFinal(newIsFinal);

                if (elapsed < duration + (9 * 200) + 200) {
                    animationFrameRef.current = requestAnimationFrame(animate);
                } else {
                    stopAnimation();
                    setShowSummary(true);
                    setTimeout(() => {
                        onClose();
                        onAnimationComplete();
                    }, 6000); // Increased delay to show summary
                }
            };

            animationFrameRef.current = requestAnimationFrame(animate);

        } else {
            stopAnimation();
        }
        
        return () => stopAnimation();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isDrawing, finalNumbers, soundOn]);
    
    if (!isDrawing) return null;

    const totalPaid = payoutDetails.reduce((sum, p) => sum + p.prize, 0);
    const baseSlotClass = "w-16 h-16 sm:w-20 sm:h-20 m-1 rounded-lg bg-slate-800 flex items-center justify-center text-2xl sm:text-3xl font-black text-white shadow-lg transition-all duration-300";

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
            <div className="w-[720px] max-w-[95%] bg-slate-900 rounded-2xl p-5 text-center shadow-2xl shadow-black/80 border border-slate-700" role="dialog" aria-modal="true" aria-label="Sorteio">
                <h2 className="m-0 mb-4 text-white text-3xl font-extrabold">🎉 Números da Sorte 🎉</h2>
                <div className="grid grid-cols-5 gap-1 sm:gap-2 justify-center">
                    {slots.map((num, i) => (
                        <div key={i} className={`${baseSlotClass} ${isFinal[i] ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 transform scale-110' : ''}`}>
                            {num}
                        </div>
                    ))}
                </div>
                
                {showSummary && (
                    <div className="mt-6 animate-fade-in">
                        <h3 className="text-xl font-bold text-blue-400">Resultados da Rodada</h3>
                        <div className="grid grid-cols-5 gap-2 mt-2 text-slate-300">
                            {payoutDetails.map(detail => (
                                <div key={detail.num} className="bg-slate-800/50 p-2 rounded-md text-xs sm:text-sm">
                                    <div className="font-bold">Nº {padNumber(detail.num)}</div>
                                    <div className="text-lg font-bold">{detail.splits.length}</div>
                                    <div>Ganhador(es)</div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 text-lg font-bold">
                            Total de Prémios: <span className="text-yellow-400">{formatKz(totalPaid)}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DrawOverlay;