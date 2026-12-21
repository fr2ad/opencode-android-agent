import { Plugin } from "@opencode/plugin"
import { observe, types } from "./metrics.mjs"

export default Plugin.define({
  id: "android-review-metrics",
  setup(ctx) {
    const controller = new AbortController()
    const receive = observe(ctx)
    const stream = ctx.event.subscribe({ types, signal: controller.signal })
    const task = (async () => {
      for await (const event of stream) {
        try {
          await receive(event)
        } catch (error) {
          console.warn("Android review metrics unavailable", error instanceof Error ? error.message : "unknown error")
        }
      }
    })().catch(() => {
      if (!controller.signal.aborted) console.warn("Android review metrics stream stopped")
    })
    return async () => {
      controller.abort()
      await task
    }
  },
})
