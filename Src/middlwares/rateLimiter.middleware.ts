import rateLimit from "express-rate-limit";

export const RateLimiter = rateLimit({
    windowMs: 60_000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        err_message: "Too many requests, please try again later",
    },
});
