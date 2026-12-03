// Użycie: node hash.mjs   (hasło wpisuje się po pytaniu, min. 10 znaków)
import { createInterface } from 'node:readline/promises';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
const rl = createInterface({ input: process.stdin, output: process.stdout });
const p = await rl.question('Nowe hasło do panelu: '); rl.close();
if (p.length < 10) { console.error('Za krótkie (min. 10 znaków).'); process.exit(1); }
const s = randomBytes(16);
console.log('\nADMIN_PASSWORD_HASH=pbkdf2$100000$' + s.toString('base64') + '$' + pbkdf2Sync(p, s, 100000, 32, 'sha256').toString('base64'));
console.log('SESSION_SECRET=' + randomBytes(32).toString('base64'));
