import {NhlGame, NhlTeam} from "./types";

const toTeam = (team: NhlTeam) => ({
    teamCode: team.abbrev,
    fullName: `${team.placeName.default} ${team.commonName.default}`,
    logo: team.logo
});

export const toGames = (game: NhlGame) => ({
    id: game.id,
    startTimeUTC: game.startTimeUTC,
    awayTeam: toTeam(game.awayTeam),
    homeTeam: toTeam(game.homeTeam)
});