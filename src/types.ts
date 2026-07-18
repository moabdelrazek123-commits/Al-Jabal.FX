export interface GeneratedResult {
  topic: string;
  title: string;
  brief: string;
  subtitle: string;
  cta: string;
  visual_prompt: string;
  caption: string;
  options?: string[];
  answer?: string;
  explanation?: string;
  category: string;
  aspect?: string;
  ts: number;
}

export interface AppState {
  category: string;
  mode: "list" | "custom";
  topic: string | null;
  custom: string;
  result: GeneratedResult | null;
  done: boolean;
  aspect: string;
  coverAssets: string;
  coverLayout: string;
}

export interface AspectInfo {
  key: string;
  label: string;
  dims: string;
  w: number;
  h: number;
  ratioText: string;
}

export interface CoverAssetInfo {
  key: string;
  icon: string;
  label: string;
  hint: string;
}

export interface CoverLayoutInfo {
  key: string;
  icon: string;
  label: string;
  hint: string;
}
