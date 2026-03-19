import { Hono } from 'hono'
import { prisma } from "./db";

const app = new Hono()

app.get('/', (c) => {
  return c.text('PucktrackerV2 is running on Bun.')
})

app.get('/teams', async (c) => {
  const teams = await prisma.team.findMany()

  return c.json(teams)
})

export default app
