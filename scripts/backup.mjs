import { scheduledBackup } from '../src/db.mjs';

console.log('ESSC database snapshot saved at ' + await scheduledBackup({ force: true }));

