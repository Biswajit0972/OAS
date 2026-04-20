import mongoose, { Promise } from 'mongoose';
function connect(uri) {
    let retry = 0;
    if (!uri)
        throw new Error("Database URI not found");
    return async (maxRetries, delay) => {
        do {
            try {
                const res = await mongoose.connect(uri);
                console.log("DataBase connected Successfully");
                return res.connection.readyState;
            }
            catch (e) {
                retry++;
                // @ts-ignore
                await new Promise(res => setTimeout(res, delay));
            }
        } while (retry < maxRetries);
        throw new Error("Database Connection failed");
    };
}
export default connect;
//# sourceMappingURL=db.js.map