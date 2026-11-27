import { createScoreboard } from '../../../game/quacks/scoreboard'

export default defineEventHandler(async (event) => {
  const user = requireAuth(event)
  const token = await createScoreboard(user.userId)
  return { token }
})
