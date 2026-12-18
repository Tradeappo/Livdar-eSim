// Lists every untranslated string on the localized engine tool pages.
// Run: npm run i18n:audit   (exit code 1 if anything is missing)
import { auditAll, loadPlaces } from '../../lib/tools-engine/i18n/audit.js';
const gaps = auditAll({ places: await loadPlaces() });
for (const g of gaps) console.log(`${g.lang}\t${g.slug}\t${g.where}\t${g.en}`);
console.log(`${gaps.length} untranslated string(s)`);
process.exit(gaps.length ? 1 : 0);
