import cors from "cors";

// For endpoints other apps call from the browser. Bearer tokens only, no cookies.
export const publicCors = cors({
    origin: "*",
    methods: ["GET"],
    allowedHeaders: ["Authorization"],
});
