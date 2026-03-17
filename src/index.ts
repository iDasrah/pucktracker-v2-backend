import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('PucktrackerV2 is running.')
})

export default app
