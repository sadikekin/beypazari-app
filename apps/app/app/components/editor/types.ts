import { z } from 'zod';

export const LayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['image', 'rectangle', 'circle', 'text']),
  visible: z.boolean(),
  opacity: z.number(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  rotation: z.number(),
  scaleX: z.number(),
  scaleY: z.number(),
  src: z.string().optional(),
  fill: z.string().optional(),
  text: z.string().optional(),
  fontSize: z.number().optional(),
  fontFamily: z.string().optional(),
  fontWeight: z.string().optional(),
  fontStyle: z.string().optional(),
  textDecoration: z.string().optional(),
  zIndex: z.number(),
});

// Extract types from schemas
export type Layer = z.infer<typeof LayerSchema>;

export type EditorState = {
  layers: Layer[];
  selectedLayerId: string | null;
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  isTransparent: boolean;
  tool: 'draw';
  history: EditorState[];
  historyIndex: number;
};

// Keep the old type for backward compatibility
export type ImageEditorState = EditorState;

