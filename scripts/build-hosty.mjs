// The Hosty source tree is read-only. Import the configuration using Node 24
// so Vite 5 doesn't write a temporary ESM module beside vite.config.ts.
import { build } from 'vite';
import config from '../vite.config.ts';
await build({ ...config, configFile: false });
