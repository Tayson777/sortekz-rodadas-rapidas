import { BoardSlot, Bet, Round, HistoryRecord, PayoutDetail } from '../types';
import { MAX_NUMBERS } from '../constants';

export const formatKz = (n: number): string => {
    return new Intl.NumberFormat('pt-AO', {
        style: 'currency',
        currency: 'AOA',
        minimumFractionDigits: 0
    }).format(Math.round(n || 0));
};

export const escapeHtml = (s: string): string => {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

export const padNumber = (n: number): string => {
    return String(n).padStart(2, '0');
};

export const createInitialBoard = (): BoardSlot[] => {
    return Array.from({ length: MAX_NUMBERS }, (_, i) => ({ n: i, owners: [] }));
};

// --- New Firebase-centric utils ---

export const generateDrawnNumbers = (eligibleNumbers?: number[]): number[] => {
    const sourceArray = (eligibleNumbers && eligibleNumbers.length > 0) 
        ? eligibleNumbers 
        : Array.from({ length: MAX_NUMBERS }, (_, i) => i);
    
    // Handle edge case where the source array is empty (e.g., all numbers are over the limit)
    if (sourceArray.length === 0) {
        // Fallback: draw from all numbers 0-99. This is an unlikely scenario.
        const fallbackSource = Array.from({ length: MAX_NUMBERS }, (_, i) => i);
         return Array.from({ length: 10 }, () => fallbackSource[Math.floor(Math.random() * fallbackSource.length)]);
    }

    const drawn: number[] = [];
    for (let i = 0; i < 10; i++) {
        const randomIndex = Math.floor(Math.random() * sourceArray.length);
        drawn.push(sourceArray[randomIndex]);
    }
    return drawn;
}

export const buildBoardFromBets = (bets: Bet[], myPendingSelections: number[], myPlayerName: string) => {
    const board = createInitialBoard();
    const uniqueOwners = new Set<string>();

    // Populate board with confirmed bets from all players
    bets.forEach(bet => {
        uniqueOwners.add(bet.playerName);
        (bet.numbers || []).forEach(num => { // Guard against missing `numbers` array
            if (board[num]) {
                board[num].owners.push({ ownerName: bet.playerName, confirmed: true });
            }
        });
    });

    // Add the current player's unconfirmed selections
    myPendingSelections.forEach(num => {
        if (board[num]) {
            uniqueOwners.add(myPlayerName); // Add myself to owners if I'm selecting
            board[num].owners.push({ ownerName: myPlayerName, confirmed: false });
        }
    });

    // Dynamic capacity rule: increases with the number of unique players
    const capacity = Math.max(2, Math.floor(uniqueOwners.size / 2) + 1);
    const totalReserved = board.reduce((acc, slot) => acc + slot.owners.length, 0);

    return { board, capacity, totalReserved };
};


export const calculatePayouts = (round: Round, allBets: Bet[]): { payoutDetails: PayoutDetail[], totalWinnings: { [key: string]: number }, missed: number } => {
    const payoutDetails: PayoutDetail[] = [];
    const totalWinnings: { [key: string]: number } = {};
    const prizePool = (round.totalCollected || 0) * 0.60;
    
    // Prize distribution percentages for 10 drawn numbers
    const prizeDistribution = [0.25, 0.20, 0.15, 0.10, 0.08, 0.06, 0.05, 0.04, 0.035, 0.035];

    (round.drawnNumbers || []).forEach((drawnNum, index) => {
        const prizeForThisNumber = prizePool * (prizeDistribution[index] || 0);
        
        const winners = allBets.filter(bet => (bet.numbers || []).includes(drawnNum));
        const winnerCount = winners.length;
        
        const splits: { owner: string; amount: number; share: number }[] = [];

        if (winnerCount > 0) {
            const amountPerWinner = prizeForThisNumber / winnerCount;
            
            winners.forEach(winner => {
                splits.push({
                    owner: winner.playerName,
                    amount: amountPerWinner,
                    share: 1 / winnerCount,
                });
                totalWinnings[winner.playerName] = (totalWinnings[winner.playerName] || 0) + amountPerWinner;
            });
        }

        payoutDetails.push({ num: drawnNum, prize: prizeForThisNumber, splits });
    });

    return { payoutDetails, totalWinnings, missed: 0 };
};


export const formatRoundToHistoryRecord = (round: Round): HistoryRecord => {
    const date = round.startTime
        ? round.startTime.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short'})
        : 'Data indisponível';

    let summary = 'Rodada em andamento...';
    if (round.status === 'results' && (round.drawnNumbers || []).length > 0) {
        const totalWinners = round.payoutDetails.reduce((acc, pd) => acc + pd.splits.length, 0);
        summary = `Sorteados: ${round.drawnNumbers.join(', ')}. Ganhadores: ${totalWinners}. Total apostado: ${formatKz(round.totalCollected)}.`;
    } else if (round.status === 'betting') {
         summary = `Apostas abertas. Total apostado: ${formatKz(round.totalCollected)}.`;
    }

    return {
        date,
        nums: round.drawnNumbers || [],
        payoutDetails: round.payoutDetails || [],
        pool: round.totalCollected || 0, // Repurpose 'pool' to mean total value bet
        collected: round.totalCollected || 0,
        summary,
    };
};