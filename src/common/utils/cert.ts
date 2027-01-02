import { readFileSync } from 'node:fs'
import path from 'node:path'
import * as jose from 'jose'

function readPem(envName: string, fileName: string): string {
    const value = process.env[envName]

    if (value) {
        // env var is base64-encoded PEM
        return Buffer.from(value, 'base64').toString('utf-8').trim()
    }

    // local fallback
    return readFileSync(
        path.join(import.meta.dirname, '..', '..', '..', 'cert', fileName),
        'utf-8'
    )
}

export default async function readKeys(): Promise<{ privateKey: CryptoKey, publicKey: CryptoKey }> {
    const privatePem = readPem('JWT_PRIVATE_KEY', 'private.pem')
    const publicPem = readPem('JWT_PUBLIC_KEY', 'public.pub')

    // Convert PEM → CryptoKey (JOSE usable)
    const privateKey = await jose.importPKCS8(privatePem, 'RS256')
    const publicKey = await jose.importSPKI(publicPem, 'RS256')

    return { privateKey, publicKey }
}