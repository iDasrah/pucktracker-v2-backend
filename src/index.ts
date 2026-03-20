import { Hono } from 'hono'
import { prisma } from "./db";
import { Prisma, Position } from "../generated/prisma/client";


const app = new Hono();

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

export default app
