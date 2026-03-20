export type NhlGamesResponse = {
    gameWeek: NhlGameWeek[]
}

export type NhlGameWeek = {
    numberOfGames: number;
    games: NhlGame[];
}

export type NhlGame = {
    id: number;
    startTimeUTC: Date;
    awayTeam: NhlTeam;
    homeTeam: NhlTeam;
}

export type NhlTeam = {
    abbrev: string;
    commonName: { default: string };
    placeName: { default: string };
    logo: string;
}