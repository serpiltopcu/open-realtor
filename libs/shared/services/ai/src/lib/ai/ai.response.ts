export interface AiResponse {
  answer: string;
  sources: SourceResponse[];
}

export interface SourceResponse {
  id: number;
  distance: number;
  text: string;
}
