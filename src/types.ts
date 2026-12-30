export type StandardId = 'en81-20' | 'iso-4190' | 'asme-a17.1' | 'is-14665';
export type ElevatorType = 'passenger' | 'hospital' | 'freight' | 'car' | 'panoramic' | 'dumbwaiter';
export type DriveType = 'traction-mrl' | 'traction-mr' | 'hydraulic';
export type DoorType = 'center' | 'side-2' | 'telescopic';

export interface ProjectInput {
  projectName: string; client: string; location: string; drawnBy: string;
  revision: string; date: string; units: 'mm' | 'inch'; language: 'en' | 'am';
  standardId: StandardId; elevatorType: ElevatorType; drive: DriveType;
  ratedLoadKg: number; speedMs: number; stops: number; floorHeightMm: number;
  shaftW: number; shaftD: number; pitDepthMm: number; overheadMm: number;
  carsPerShaft: number; cwtPosition: 'rear' | 'side';
  carW: number; carD: number; carH: number; interiorFinish: string;
  doorType: DoorType; doorW: number; doorH: number; doorPanels: number;
  machineRoomW: number; machineRoomD: number; guideRail: string; bufferType: string;
  wheelchair: boolean; fireService: boolean; throughCar: boolean;
  wallThicknessMm: number; overrideFailed: boolean;
}

export interface StandardData {
  id: string; name: string; edition: string; version: string; units: string;
  carAreaTable: { ratedLoadKg: number; persons: number; maxCarAreaM2: number; clause: string; verify: boolean }[];
  typicalCars: { ratedLoadKg: number; carW: number; carD: number; shaftW: number; shaftD: number; doorW: number; clause: string; verify: boolean }[];
  clearances: { carToShaftSideMm: number; carRearToCwtMm: number; doorSideMm: number; clause: string; verify: boolean };
  pit: { baseMm: number; perSpeedMm: number; clause: string; verify: boolean };
  overhead: { refugeMm: number; topClearanceMm: number; clause: string; verify: boolean };
  buffer: { strokePerSpeedMm: number; minStrokeMm: number; clause: string; verify: boolean };
  accessibility: { minDoorW: number; minCarW: number; minCarD: number; clause: string; verify: boolean };
  notes: string[];
}

export interface Results {
  persons: number; carAreaM2: number; maxCarAreaM2: number;
  minShaftW: number; minShaftD: number; minPitMm: number; minOverheadMm: number;
  travelMm: number; totalShaftHeightMm: number; bufferStrokeMm: number;
  cwtW: number; cwtD: number; railSize: string;
  pitReactionKn: number; machineBeamReactionKn: number; hookLoadKn: number;
  doorPanelW: number; machineRoomAreaM2: number;
}

export interface Validation {
  id: string; status: 'PASS' | 'WARNING' | 'FAIL'; clause: string;
  message: string; fix: string; verify?: boolean;
}

export const DISCLAIMER = 'Preliminary drawing, to be verified by a qualified engineer';

export const defaultInput: ProjectInput = {
  projectName: 'Sample Tower', client: 'Client', location: 'Addis Ababa', drawnBy: '',
  revision: 'P01', date: new Date().toISOString().slice(0, 10), units: 'mm', language: 'en',
  standardId: 'en81-20', elevatorType: 'passenger', drive: 'traction-mrl',
  ratedLoadKg: 630, speedMs: 1.0, stops: 6, floorHeightMm: 3200,
  shaftW: 1600, shaftD: 1700, pitDepthMm: 1500, overheadMm: 4000,
  carsPerShaft: 1, cwtPosition: 'rear',
  carW: 1100, carD: 1400, carH: 2200, interiorFinish: 'Stainless steel',
  doorType: 'center', doorW: 800, doorH: 2100, doorPanels: 2,
  machineRoomW: 2500, machineRoomD: 2500, guideRail: 'T89/B (VERIFY)', bufferType: 'Oil / spring (VERIFY)',
  wheelchair: false, fireService: false, throughCar: false,
  wallThicknessMm: 200, overrideFailed: false,
};
