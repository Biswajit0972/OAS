import 'dotenv/config'
import http from 'node:http';
import connect from "./common/db/db.js";
import createApp from "./app/app.js";

async function main() {
    const  expressApp =  createApp();

    const server = http.createServer(expressApp);
    const PORT = process.env.PORT || 3000;
    const dbConnection = connect(process.env.mongo_URI!);
    await dbConnection(3, 1000);
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});