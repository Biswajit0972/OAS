import mongoose, {type ConnectionStates} from 'mongoose';

type Fn = (maxRetries: number, delay: number) => Promise<ConnectionStates | never>

function connect(uri: string):Fn {
    let retry = 0;
    if (!uri) throw new Error("Database URI not found");

    return async (maxRetries: number, delay: number) => {
        do {
            try {
                const res = await mongoose.connect(uri);
                console.log("DataBase connected Successfully")
                return res.connection.readyState;
            } catch (e) {
                retry++;
                // @ts-ignore
                await new Promise<void>(res => setTimeout(res, delay));
            }
        } while (retry < maxRetries);
        throw new Error("Database Connection failed");
    }
}

export default connect;