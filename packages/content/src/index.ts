export * from './id';
export * from './level';
export { en } from './messages/en';
import { awakeningLab } from './awakening-lab';
export { awakeningLab };
export const regions = { 'awakening-lab': awakeningLab } as const;
export * from './companion';
export * from './messages/bolt.en';

export * from './adventure';
export { discoveryMessages } from './messages/discoveries.en';
