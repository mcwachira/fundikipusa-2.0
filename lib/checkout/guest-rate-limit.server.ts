import "server-only"

import { headers } from "next/headers"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const redis = Redis.fromEnv()

const ipLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "fundi:checkout:guest:ip",
})

const phoneLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "fundi:checkout:guest:phone",
})

export async function allowGuestCheckout(phone: string): Promise<boolean> {
    const requestHeaders = await headers()

    const forwardedFor = requestHeaders.get("x-forwarded-for")
    const realIp = requestHeaders.get("x-real-ip")

    const ip =
        forwardedFor?.split(",")[0]?.trim() ||
        realIp?.trim() ||
        (process.env.NODE_ENV !== "production" ? "local-development" : null)

    // Do not silently skip IP-based protection in production.
    if (!ip) return false

    const normalizedPhone = phone.replace(/\s/g, "")

    const [ipResult, phoneResult] = await Promise.all([
        ipLimiter.limit(ip),
        phoneLimiter.limit(normalizedPhone),
    ])

    return ipResult.success && phoneResult.success
}