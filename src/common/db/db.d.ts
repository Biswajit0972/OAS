import { type ConnectionStates } from 'mongoose';
type Fn = (maxRetries: number, delay: number) => Promise<ConnectionStates | never>;
declare function connect(uri: string): Fn;
export default connect;
//# sourceMappingURL=db.d.ts.map