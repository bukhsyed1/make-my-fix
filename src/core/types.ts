import type { FitClass } from './constants';
import type { FitSettings } from './fit';

export type ParamValue = number | string | boolean;
export type Params = Record<string, ParamValue>;

export type Group =
  | 'Knobs & Dials'
  | 'Clips Pins & Brackets'
  | 'Feet Caps & Spacers'
  | 'Appliance Parts'
  | 'Home & Storage'
  | 'Bath, Window & Garden'
  | 'Bags & Straps'
  | 'Enclosures';

export const GROUPS: Group[] = [
  'Knobs & Dials',
  'Clips Pins & Brackets',
  'Feet Caps & Spacers',
  'Appliance Parts',
  'Home & Storage',
  'Bath, Window & Garden',
  'Bags & Straps',
  'Enclosures',
];

interface ParamBase {
  key: string;
  label: string;
  /** One-line measuring tip shown under the input. */
  tip?: string;
  /** Show this input only when the predicate is true (e.g. custom port mode). */
  showIf?: (p: Params) => boolean;
  /** Pro-only input (e.g. Pi custom ports). */
  pro?: boolean;
}

export interface NumberParam extends ParamBase {
  kind: 'number';
  /** Diagram letter A / B / C / D for user measurements. */
  letter?: 'A' | 'B' | 'C' | 'D';
  min: number;
  max: number;
  step: number;
  def: number;
  unit?: 'mm' | 'count' | 'deg';
}

export interface ChoiceParam extends ParamBase {
  kind: 'choice';
  options: { value: string; label: string }[];
  def: string;
}

export interface ToggleParam extends ParamBase {
  kind: 'toggle';
  def: boolean;
}

export type ParamDef = NumberParam | ChoiceParam | ToggleParam;

export type WarningKey = 'not-for-stove' | 'light-loads' | 'light-curtains' | 'hot-wet' | 'safety-general' | 'hot-garage' | 'not-life-safety' | 'low-pressure';

export interface Preset {
  label: string;
  values: Params;
  pro?: boolean;
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  message: string;
  /** Offer the nearest valid size: one-tap fix. */
  fix?: { label: string; values: Params };
}

export interface PrintProfile {
  material: string;
  materialNote?: string;
  layerHeight: number;
  walls: number;
  infill: string;
  supports: string;
  orientation: string;
}

export interface PartDef {
  id: string;
  number: number;
  name: string;
  group: Group;
  tier: 'free' | 'pro';
  /** One-line "use this when..." for the library grid. */
  useWhen: string;
  /** Identify-step paragraph. */
  identify: string;
  /** Search keywords - the broken thing, not geometry terms. */
  keywords: string[];
  params: ParamDef[];
  /** Extra choices shown only on the fit-test coupon step. */
  couponParams?: ParamDef[];
  presets?: Preset[];
  fitClass: FitClass;
  /** Which coupon generator / what the coupon contains, in plain words. */
  coupon: string;
  couponIsFullPart?: boolean;
  profile: PrintProfile;
  warnings: WarningKey[];
  /** Notes shown on Measure ("no calipers?" fallback, honesty notes...). */
  noCalipers?: string;
  notes?: (p: Params) => string[];
  validate?: (p: Params, fit: FitSettings) => ValidationIssue[];
  /** Key dimension for the file name, e.g. "6mm" or "8mm-stem". */
  fileKey: (p: Params) => string;
  related?: string[];
  /** Body names when the part exports more than one body (e.g. base / lid). */
  quantityNote?: string;
}

export interface MeshBody {
  name: string;
  positions: Float32Array;
  indices: Uint32Array;
}

export interface GeometryResult {
  bodies: MeshBody[];
  volume: number; // mm^3, all bodies
  surfaceArea: number;
  bbox: { min: [number, number, number]; max: [number, number, number] };
  triangles: number;
  ms: number;
}

export type GeometryMode = 'full' | 'coupon';

export interface GeometryRequest {
  seq: number;
  partId: string; // or 'calibration'
  params: Params;
  fit: FitSettings;
  mode: GeometryMode;
}
