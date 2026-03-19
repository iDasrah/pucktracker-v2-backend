import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaLibSql({
    url: process.env.DATABASE_URL ?? "",
});

const prisma = new PrismaClient({ adapter });

type NhlTeamsResponse = {
    standings: NhlTeam[]
}

type NhlTeam = {
    teamAbbrev: { default: string },
    teamName: { default: string },
    teamLogo: string
}

type NhlPlayersResponse = {
    forwards: NhlPlayer[],
    defensemen: NhlPlayer[],
    goalies: NhlPlayer[]
}

type NhlPlayer = {
    id: number;
    headshot: string;
    firstName: { default: string }
    lastName: { default: string }
}

type NhlPlayerInfoResponse = {
    featuredStats?: {
        regularSeason?: {
            subSeason?: NhlStats,
            career?: NhlStats
        }
    },
    last5Games?: NhlStats[]
}

type NhlStats = {
    assists?: number;
    goals?: number;
    points?: number;
}

async function fillAllTeams() {
    const url = 'https://api-web.nhle.com/v1/standings/now'
    const res = await fetch(url)
    const data = (await res.json()) as NhlTeamsResponse

    const teams = data.standings.map(team => ({
        code: team.teamAbbrev.default,
        fullName: team.teamName.default,
        logo: team.teamLogo
    }))

    await prisma.team.createMany({
        data: teams
    })
}

async function fillAllPlayers() {
    const teams = await prisma.team.findMany();

    await Promise.all(teams.map(async team => {
        const url = `https://api-web.nhle.com/v1/roster/${team.code}/current`
        const res = await fetch(url)
        const data = (await res.json()) as NhlPlayersResponse

        const toPlayer = (player: NhlPlayer) => ({
            id: player.id,
            fullName: `${player.firstName.default} ${player.lastName.default}`,
            photo: player.headshot,
            teamCode: team.code
        })

        const forwards = data.forwards.map(toPlayer)
        const defensemen = data.defensemen.map(toPlayer)
        const goalies = data.goalies.map(toPlayer)

        await Promise.all([
            prisma.player.createMany({
                data: forwards.map(forward => ({...forward, position: "FORWARD"}))
            }),
            prisma.player.createMany({
                data: defensemen.map(defenseman => ({...defenseman, position: "DEFENSEMAN"}))
            }),
            prisma.player.createMany({
                data: goalies.map(goalie => ({...goalie, position: "GOALIE"}))
            }),
        ])
    }))
}

async function fillPlayerStats() {
    const players = await prisma.player.findMany()

    await Promise.all(players.map(async player => {
        try {
            const url = `https://api-web.nhle.com/v1/player/${player.id}/landing`
            const res = await fetch(url)
            const data = (await res.json()) as NhlPlayerInfoResponse

            const regSeason = data.featuredStats?.regularSeason;
            const careerStats = regSeason?.career;
            const seasonStats = regSeason?.subSeason;
            
            const last5Games = data.last5Games || [];
            const last5GamesStats = last5Games.reduce((acc, curr) => ({
                points: (curr.points ?? 0) + (acc.points ?? 0),
                assists: (curr.assists ?? 0) + (acc.assists ?? 0),
                goals: (curr.goals ?? 0) + (acc.goals ?? 0)
            }), { points: 0, assists: 0, goals: 0 });

            await prisma.playerStats.create({
                data: {
                    careerAssists: careerStats?.assists ?? 0,
                    careerGoals: careerStats?.goals ?? 0,
                    careerPoints: careerStats?.points ?? 0,
                    seasonAssists: seasonStats?.assists ?? 0,
                    seasonGoals: seasonStats?.goals ?? 0,
                    seasonPoints: seasonStats?.points ?? 0,
                    last5GamesAssists: last5GamesStats.assists ?? 0,
                    last5GamesGoals: last5GamesStats.goals ?? 0,
                    last5GamesPoints: last5GamesStats.points ?? 0,
                    playerId: player.id
                }
            })
        } catch (error) {
            console.error(`Erreur pour le joueur ${player.id}:`, error);
        }
    }))
}

async function main() {
    console.log("Nettoyage de la base...");
    await prisma.playerStats.deleteMany()
    await prisma.player.deleteMany()
    await prisma.team.deleteMany()

    console.log("Remplissage des équipes...");
    await fillAllTeams()
    
    console.log("Remplissage des joueurs...");
    await fillAllPlayers()
    
    console.log("Remplissage des statistiques...");
    await fillPlayerStats()

    await prisma.$disconnect()
}

main().then(() => {
    console.log("Seed terminé !");
});
