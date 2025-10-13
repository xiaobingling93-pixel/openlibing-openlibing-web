import fs from 'fs';
import path from 'path';

const now = new Date();
const jsonData = {
    version: now.valueOf(),
    buildDate: now.toLocaleString()
};

fs.writeFileSync(
    path.join(process.cwd(), 'public/version.json'),
    JSON.stringify(jsonData, null, 2),
    { encoding: 'utf8' }
);
