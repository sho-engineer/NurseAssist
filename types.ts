
export interface CarePlan {
  diseaseName: string;
  treatmentPlan: string;
  currentMedications?: string;
  medicalHistory?: string;
  observationItems: {
    item: string;
    rationale: string;
  }[];
  nursingPoints: string[];
  communicationAdvice: string;
  deteriorationSigns: string[];
  drugInteractions: {
    drugName: string;
    warning: string;
    level: 'danger' | 'caution';
  }[];
  pathophysiology: {
    topic: string;
    description: string;
  }[];
  relatedChartMermaid: string;
}

export interface AppState {
  loading: boolean;
  error: string | null;
  carePlan: CarePlan | null;
}
