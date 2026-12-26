import { vitestPreset } from '@rayza/config/vitest';
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { ...vitestPreset } });
