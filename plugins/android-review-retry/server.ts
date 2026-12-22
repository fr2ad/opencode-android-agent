import { Plugin } from "@opencode/plugin"
import { retryDecision } from "./retry.mjs"

export default Plugin.define({
  id: "android-review-retry",
  async setup(ctx) {
    const registration = await ctx.session.hook("retry", (event) => {
      const decision = retryDecision(event)
      if (decision !== event.decision) event.decision = decision
    })
    return () => registration.dispose()
  },
})
