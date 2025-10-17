import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BoardSlot, HistoryRecord, PayoutDetail, Player, Round, Bet } from './types';
import { PRICE, ROUND_SECONDS, MAX_NUMBERS, RESULTS_SECONDS, MIN_SIMULATED_PLAYERS, MAX_SIMULATED_PLAYERS, MAX_BETS_PER_SIMULATED_PLAYER } from './constants';
import * as AudioService from './services/audioService';
import * as Utils from './services/utils';

import Header from './components/Header';
import Controls from './components/Controls';
import NumberGrid from './components/NumberGrid';
import Actions from './components/Actions';
import Results from './components/Results';
import StatsPanel from './components/StatsPanel';
import HistoryPanel from './components/HistoryPanel';
import DrawOverlay from './components/DrawOverlay';
import RulesModal from './components/RulesModal';
import WinnersPanel from './components/WinnersPanel';
import WalletPanel from './components/WalletPanel';
import TransactionModal from './components/TransactionModal';
import Login from './components/Login';

const generateRealPlayerBets = (): Bet[] => {
    const simulatedBets: Bet[] = [];
    const playerCount = Math.floor(Math.random() * (MAX_SIMULATED_PLAYERS - MIN_SIMULATED_PLAYERS + 1)) + MIN_SIMULATED_PLAYERS;

    for (let i = 0; i < playerCount; i++) {
        // Using a more generic name for simulated players
        const playerName = `User-${Utils.padNumber(i + 1)}${Utils.padNumber(Math.floor(Math.random() * 100))}`;
        const betCount = Math.ceil(Math.random() * MAX_BETS_PER_SIMULATED_PLAYER);
        const numbers = new Set<number>();
        
        while(numbers.size < betCount && numbers.size < MAX_NUMBERS) {
            numbers.add(Math.floor(Math.random() * MAX_NUMBERS));
        }

        if (numbers.size > 0) {
            simulatedBets.push({
                id: playerName,
                playerName: playerName,
                numbers: Array.from(numbers)
            });
        }
    }

    return simulatedBets;
};

const App: React.FC = () => {
    // Player State - nullable until login
    const [player, setPlayer] = useState<Player | null>(null);

    // Local Game State
    const [currentRound, setCurrentRound] = useState<Round | null>(null);
    const [bets, setBets] = useState<Bet[]>([]);
    const [history, setHistory] = useState<HistoryRecord[]>([]);

    // Local UI State
    const [mySelections, setMySelections] = useState<Set<number>>(new Set());
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [isDrawing, setIsDrawing] = useState<boolean>(false);
    const [finalNumbers, setFinalNumbers] = useState<number[]>([]);
    const [payoutsForDraw, setPayoutsForDraw] = useState<PayoutDetail[]>([]);
    const [soundOn, setSoundOn] = useState<boolean>(true);
    const [isRulesModalOpen, setIsRulesModalOpen] = useState<boolean>(false);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState<boolean>(false);
    const [transactionType, setTransactionType] = useState<'deposit' | 'withdraw'>('deposit');
    const [lastRecord, setLastRecord] = useState<HistoryRecord | null>(null);
    const prevLatestDateRef = useRef<string | null>(null);

    // --- Authentication ---
    const handleLogin = (name: string) => {
        setPlayer({
            id: `player-${name}-${Date.now()}`,
            name: name,
            balance: 1000,
        });
    };

    const handleLogout = () => {
        setPlayer(null);
        setMySelections(new Set());
    };

    // --- State Transition Functions (Local Logic) ---

    const tryToStartNewRound = useCallback(() => {
        const now = new Date();
        const endTime = new Date(now.getTime() + ROUND_SECONDS * 1000);

        const newRound: Round = {
            id: `round-${now.getTime()}`,
            status: 'betting',
            startTime: now,
            endTime: endTime,
            drawnNumbers: [],
            payoutDetails: [],
            prizePool: 0, // Represents total value bet
            totalCollected: 0,
        };
        
        setCurrentRound(newRound);
        setBets([]); // Clear player and bot bets
    }, []);

    const tryToStartDraw = useCallback(() => {
        if (!currentRound || currentRound.status !== 'betting' || !player) return;

        const { board: currentBoard } = Utils.buildBoardFromBets(bets, [], '');
        const MAX_BETTORS_PER_WINNING_NUMBER = 33;
        
        const eligibleNumbers = currentBoard
            .filter(slot => slot.owners.length <= MAX_BETTORS_PER_WINNING_NUMBER)
            .map(slot => slot.n);

        const drawnNumbers = Utils.generateDrawnNumbers(eligibleNumbers);
        const simulatedPlayerBets = generateRealPlayerBets();
        const simulatedTotalCost = simulatedPlayerBets.reduce((sum, bet) => sum + (bet.numbers?.length || 0) * PRICE, 0);
        
        const allBets = [...bets, ...simulatedPlayerBets];

        // Pre-calculate payouts for the DrawOverlay
        const tempRoundForCalc: Round = {
            ...currentRound,
            status: 'drawing',
            drawnNumbers,
            totalCollected: currentRound.totalCollected + simulatedTotalCost,
            prizePool: currentRound.prizePool + simulatedTotalCost,
            payoutDetails: []
        };
        const { payoutDetails } = Utils.calculatePayouts(tempRoundForCalc, allBets);
        
        setPayoutsForDraw(payoutDetails);
        setFinalNumbers(drawnNumbers);
        setBets(allBets); // Persist all bets for the round

        setCurrentRound(prev => {
            if (!prev) return null;
            return {
                ...prev,
                status: 'drawing',
                drawnNumbers,
                totalCollected: prev.totalCollected + simulatedTotalCost,
                prizePool: prev.prizePool + simulatedTotalCost,
            };
        });

        setIsDrawing(true);
    }, [currentRound, bets, player]);

    const onDrawComplete = useCallback(() => {
        if (!currentRound || currentRound.status !== 'drawing' || !player) return;
        setIsDrawing(false);

        // Payouts are now pre-calculated in `payoutsForDraw`
        const totalWinningsForPlayer = payoutsForDraw
            .flatMap(p => p.splits)
            .filter(s => s.owner === player.name)
            .reduce((sum, s) => sum + s.amount, 0);

        if (totalWinningsForPlayer > 0) {
            setPlayer(p => p ? { ...p, balance: p.balance + totalWinningsForPlayer } : null);
        }

        const now = new Date();
        const resultsEndTime = new Date(now.getTime() + RESULTS_SECONDS * 1000);
        
        const completedRound: Round = {
            ...currentRound,
            status: 'results',
            payoutDetails: payoutsForDraw, // Use pre-calculated details
            resultsEndTime: resultsEndTime,
        };

        setCurrentRound(completedRound);
        const newHistoryRecord = Utils.formatRoundToHistoryRecord(completedRound);
        setHistory(prev => [newHistoryRecord, ...prev].slice(0, 8));
        if (newHistoryRecord.nums.length > 0) {
            setLastRecord(newHistoryRecord);
        }
        setPayoutsForDraw([]); // Clean up
    }, [currentRound, player, payoutsForDraw]);


    // --- Game Loop Timer & State Machine ---
    useEffect(() => {
        if (!currentRound) {
            tryToStartNewRound();
            return;
        }

        const interval = setInterval(() => {
            const now = new Date();
            let newTimeLeft = 0;

            if (currentRound.status === 'betting' && currentRound.endTime) {
                newTimeLeft = Math.max(0, Math.round((currentRound.endTime.getTime() - now.getTime()) / 1000));
                if (newTimeLeft === 0) {
                    tryToStartDraw();
                }
            } else if (currentRound.status === 'results' && currentRound.resultsEndTime) {
                newTimeLeft = Math.max(0, Math.round((currentRound.resultsEndTime.getTime() - now.getTime()) / 1000));
                if (newTimeLeft === 0) {
                    tryToStartNewRound();
                }
            }
            setTimeLeft(newTimeLeft);
        }, 500);

        return () => clearInterval(interval);
    }, [currentRound, tryToStartDraw, tryToStartNewRound]);


    // --- Player Actions ---
    const handleNumberClick = (num: number) => {
        const newSelections = new Set(mySelections);
        if (newSelections.has(num)) {
            newSelections.delete(num);
        } else {
            newSelections.add(num);
            AudioService.playBeep({ freq: 700, dur: 0.06, vol: 0.06, soundOn });
        }
        setMySelections(newSelections);
    };

    const handleConfirm = async () => {
        if (!player || !currentRound || mySelections.size === 0) return;
        const cost = mySelections.size * PRICE;

        if (player.balance < cost) {
            alert('Saldo insuficiente!');
            return;
        }
        
        setPlayer(p => ({ ...p!, balance: p!.balance - cost }));

        const playerBet: Bet = { id: player.id, playerName: player.name, numbers: Array.from(mySelections) };
        setBets(prev => [...prev.filter(b => b.id !== player.id), playerBet]);
        
        // Update total collected with player's bet
        setCurrentRound(prev => prev ? {
            ...prev,
            totalCollected: prev.totalCollected + cost,
            prizePool: prev.prizePool + cost // prizePool now mirrors totalCollected
        } : null);
        
        setMySelections(new Set());
        alert('Aposta confirmada com sucesso!');
    };

    const handleClear = () => setMySelections(new Set());
    
    const handleOpenTransactionModal = (type: 'deposit' | 'withdraw') => {
        setTransactionType(type);
        setIsTransactionModalOpen(true);
    };

    const handleTransaction = async (amount: number) => {
        if (!player) return;
        if (transactionType === 'withdraw' && amount > player.balance) {
            alert('Saldo insuficiente para esta retirada.');
            return;
        }

        const amountToApply = transactionType === 'deposit' ? amount : -amount;
        setPlayer(p => ({...p!, balance: p!.balance + amountToApply }));
        alert(`Transação simulada de ${Utils.formatKz(amount)} realizada com sucesso!`);
        setIsTransactionModalOpen(false);
    };
    
    // --- UI Computations ---
    const { board, capacity } = Utils.buildBoardFromBets(bets, Array.from(mySelections), player?.name || '');
    const currentCost = mySelections.size * PRICE;
    const roundActive = !!currentRound && currentRound.status === 'betting';
    const isResultsView = !!currentRound && currentRound.status === 'results';

    const uniqueBettors = new Set(bets.map(b => b.playerName));
    if (player && (mySelections.size > 0 || bets.some(b => b.id === player.id))) {
        uniqueBettors.add(player.name);
    }
    const bettorCount = uniqueBettors.size;

    // New round detection for animations
    const latestDate = history.length > 0 ? history[0].date : null;
    const isNewRound = latestDate !== prevLatestDateRef.current;

    useEffect(() => {
        // Update the ref to the latest date after the render cycle
        if (latestDate) {
            prevLatestDateRef.current = latestDate;
        }
    }, [latestDate]);

    // Render Login screen if no player is set
    if (!player) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="max-w-7xl mx-auto p-2 sm:p-4 lg:p-6">
            <div className="bg-slate-800/50 rounded-xl p-4 sm:p-6 shadow-2xl shadow-black/60 border border-slate-700">
                <Header onShowRules={() => setIsRulesModalOpen(true)} />
                <main className="mt-4 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
                    <div className="flex flex-col gap-6">
                        <div className="bg-slate-900/50 p-3 sm:p-4 rounded-xl border border-slate-700">
                            <Controls
                                playerName={player.name}
                                onLogout={handleLogout}
                                soundOn={soundOn}
                                onMuteToggle={() => setSoundOn(s => !s)}
                                timeLeft={timeLeft}
                                roundActive={roundActive}
                                isResultsView={isResultsView}
                            />
                            <NumberGrid
                                board={board}
                                playerName={player.name}
                                capacity={capacity}
                                onNumberClick={handleNumberClick}
                                disabled={!roundActive}
                            />
                            <Actions
                                onConfirm={handleConfirm}
                                onClear={handleClear}
                                onForceDraw={() => { /* No-op */ }}
                                currentCost={currentCost}
                                disabled={!roundActive || mySelections.size === 0}
                            />
                        </div>
                        <Results lastRecord={lastRecord} isNewRound={isNewRound} />
                    </div>
                    <div className="flex flex-col gap-4">
                         <WalletPanel
                            balance={player.balance}
                            onDeposit={() => handleOpenTransactionModal('deposit')}
                            onWithdraw={() => handleOpenTransactionModal('withdraw')}
                        />
                        <StatsPanel
                            bettorCount={bettorCount}
                            totalValueBet={currentRound?.totalCollected || 0}
                            lastRecord={lastRecord}
                        />
                        <WinnersPanel history={history} isNewRound={isNewRound} />
                        <HistoryPanel history={history} />
                    </div>
                </main>
            </div>
            <DrawOverlay 
                isDrawing={isDrawing}
                finalNumbers={finalNumbers}
                onClose={() => setIsDrawing(false)}
                onAnimationComplete={onDrawComplete}
                soundOn={soundOn}
                payoutDetails={payoutsForDraw}
            />
            <RulesModal isOpen={isRulesModalOpen} onClose={() => setIsRulesModalOpen(false)} />
            <TransactionModal
                isOpen={isTransactionModalOpen}
                onClose={() => setIsTransactionModalOpen(false)}
                onSubmit={handleTransaction}
                type={transactionType}
                currentBalance={player.balance}
            />
        </div>
    );
};

export default App;