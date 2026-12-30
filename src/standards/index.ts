import type { StandardData, StandardId } from '../types';
import en from './en81-20.json';
import iso from './iso-4190.json';
import asme from './asme-a17.1.json';
import is14665 from './is-14665.json';
export const STANDARDS: Record<StandardId, StandardData> = {
  'en81-20': en as StandardData, 'iso-4190': iso as StandardData,
  'asme-a17.1': asme as StandardData, 'is-14665': is14665 as StandardData,
};
