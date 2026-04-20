import fs from "node:fs/promises";

import * as jose from 'jose'

async function generateKeys() {
    const {privateKey, publicKey} = await jose.generateKeyPair("RS256", {
        extractable: true
    });
    const privatePem = await jose.exportPKCS8(privateKey)
    const publicPem = await jose.exportSPKI(publicKey)


    await fs.writeFile('./cert/private.pem', privatePem)
    await fs.writeFile('./cert/public.pub', publicPem)

}

