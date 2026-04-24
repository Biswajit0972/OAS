import * as jose from 'jose'
import path from 'path';
import {fileURLToPath} from 'url';
import {readFileSync} from "node:fs";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function readKeys():Promise<{privateKey:CryptoKey, publicKey:CryptoKey}> {
    const privatePem = readFileSync(
        path.join(__dirname, '..', '..', '..', 'cert', 'private.pem'),
        'utf-8'
    )

    const publicPem = readFileSync(
        path.join(__dirname, '..', '..', '..', 'cert', 'public.pub'),
        'utf-8'
    )

   // Convert PEM → CryptoKey (JOSE usable)
    const privateKey = await jose.importPKCS8(privatePem, 'RS256')
    const publicKey = await jose.importSPKI(publicPem, 'RS256')

    return {privateKey, publicKey}
}
