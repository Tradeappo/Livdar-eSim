// All converter-family specs. Each file is owned by one writer; add a new file
// for a new group of pairs instead of growing a shared one.
import { SAMPLE_SPECS } from './sample.js';
import { VOLUME_SPECS } from './volume.js';
import { OTHER_SPECS } from './other.js';
import { EXTRA_SPECS } from './extra.js';
import { BATCH2_SPECS } from './batch2.js';
import { HUB_SPECS } from './hubs.js';
import { UNIVERSAL_SPECS } from './universal.js';
import { BIZCALC_HUB_SPECS } from './bizcalc.js';
import { BATCH27_SPECS } from './batch27.js';

export const CONVERT_SPECS = [...SAMPLE_SPECS, ...VOLUME_SPECS, ...OTHER_SPECS, ...EXTRA_SPECS, ...BATCH2_SPECS, ...HUB_SPECS, ...UNIVERSAL_SPECS, ...BIZCALC_HUB_SPECS, ...BATCH27_SPECS];
