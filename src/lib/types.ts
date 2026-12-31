export type ClassItem = {
  id: number;
  title: string;
  description: string;
  theme: string;
  trainees: number;
  materials: number;
  status: "active" | "inactive";
  progressDone: number;
  progressMid: number;
  progressTodo: number;
  instructor: string;
  featured: boolean;
};

export type ClassInput = {
  title: string;
  description: string;
  theme: string;
  trainees: number;
  materials: number;
  instructor: string;
};
