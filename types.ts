
export interface Owner {
    ownerName: string;
    confirmed: boolean;
}

export interface BoardSlot {
    n: number;
    owners: Owner[];
}

export interface PayoutSplit {
    owner: string;
    amount: number;
    share: number;
}

export interface PayoutDetail {
    num: number;
    splits: PayoutSplit[];
    prize: number;
}

export interface HistoryRecord {
    date: string;
    nums: number[];
    payoutDetails: PayoutDetail[];
    pool: number;
    collected: number;
    summary: string;
}

export interface Player {
    id: string;
    name: string;
    balance: number;
}

export interface Round {
    id: string;
    status: 'betting' | 'drawing' | 'results';
    startTime: Date;
    endTime: Date;
    resultsEndTime?: Date;
    drawnNumbers: number[];
    payoutDetails: PayoutDetail[];
    prizePool: number;
    totalCollected: number;
}

export interface Bet {
    id: string; // Player's name
    playerName: string;
    numbers: number[];
}