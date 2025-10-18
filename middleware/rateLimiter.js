import ratelimit from "../config/upstash.js";

const rateLimiter = async (req, res, next) => {
  try {
    // Use client IP (trust proxy must be enabled) and route to create buckets
    const ip = (req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.ip || "").trim() || "anon";
    const key = `rl:${ip}:${req.method}:${req.baseUrl || ''}${req.path || ''}`;
    const { success } = await ratelimit.limit(key);

    if (!success) {
      return res.status(429).json({
        message: "Too many requests, please try again later.",
      });
    }

    next();
  } catch (error) {
    console.log("Rate limit error", error);
    next(error);
  }
};

export default rateLimiter;
