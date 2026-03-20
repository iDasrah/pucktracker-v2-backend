import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { prisma } from "./db";
import { Prisma, Position } from "../generated/prisma/client";
import {NhlGame, NhlGamesResponse, NhlTeam} from "./types";
import {toGames} from "./utils";


const app = new Hono();

app.use('/*', cors());

app.get('/', (c) => {
    return c.text('PucktrackerV2 is running on Bun.');
})

app.get('/teams', async (c) => {
    const teams = await prisma.team.findMany();

    return c.json(teams);
})

app.get('/teams/:code', async (c) => {
    const { code: teamCode } = c.req.param();

    const team = await prisma.team.findUnique({
        where: {
            code: teamCode
        }
    });

    if (!team) {
        return c.status(404);
    }

    return c.json(team);
})

app.get('/teams/:code/players', async (c) => {
    const { code: teamCode } = c.req.param();
    const positions = c.req.queries('position');

    const where: Prisma.PlayerWhereInput = {};
    if (positions) {
        where.OR = positions.map(position => ({
            position: { equals: position.toUpperCase() as Position }
        }));
    }

    const players = await prisma.player.findMany({
        where: {
            teamCode,
            ...where
        }
    });

    return c.json(players);
})

app.get('/players/:id', async (c) => {
    const { id: playerId } = c.req.param();

    const player = await prisma.player.findUnique({
       where: {
           id: Number(playerId)
       }
    });

    if (!player) {
        return c.status(404);
    }

    return c.json(player);
})

app.get('/today', async (c) => {
    const today = new Date().toISOString().split("T")[0];

    const url = `https://api-web.nhle.com/v1/schedule/${today}`;
    const res = await fetch(url);
    const data = (await res.json()) as NhlGamesResponse;



    const currentGameWeek = data.gameWeek[0];
    const games = currentGameWeek.games.map(toGames);

    return c.json(games);
});

app.get('/games/:id', async (c) => {
    const { id: gameId } = c.req.param();

    const url = `https://api-web.nhle.com/v1/gamecenter/${gameId}/landing`;
    const res = await fetch(url);
    const data = (await res.json()) as NhlGame;

    const game = toGames(data);

    return c.json(game);
});

app.get('/players/:id/stats', async (c) => {
    const { id: playerId } = c.req.param();

    const stats = await prisma.playerStats.findUnique({
        where: {
            playerId: Number(playerId)
        }
    });

    if (!stats) {
        return c.status(404);
    }

    return c.json(stats);
});


export default app
