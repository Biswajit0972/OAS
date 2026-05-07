import 'dotenv/config'
import http from 'node:http';
import mongoose from 'mongoose';
import connect from "./common/db/db.js";
import createApp from "./app/app.js";

async function main() {
    const  expressApp =  createApp();

    const server = http.createServer(expressApp);
    const PORT = process.env.PORT || 3000;
    const dbConnection = connect(process.env.mongo_URI!);
    await dbConnection(3, 1000);
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

    let isShuttingDown = false;

    const shutdown = async (signal: NodeJS.Signals) => {
        if (isShuttingDown) return;
        isShuttingDown = true;

        console.log(`\n${signal} received. Shutting down server...`);

        server.close(async (error) => {
            if (error) {
                console.error("Error while closing server:", error);
                process.exit(1);
            }

            try {
                await mongoose.disconnect();
                console.log("Server stopped");
                process.exit(0);
            } catch (e) {
                console.error("Error while closing database connection:", e);
                process.exit(1);
            }
        });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
