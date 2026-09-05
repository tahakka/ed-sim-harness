import { z } from "zod";

export const VectorScaleSchema = z.object({
  physical_quantity: z.string(), // e.g. "velocity", "force"
  unit: z.string(),              // e.g. "m/s", "N"
  pixels_per_unit: z.number(),   // e.g. 15 pixels per 1 m/s
  color_token: z.string(),
  show_arrow_head: z.boolean().default(true)
});

export const VisualSpecSchema = z.object({
  viewport_budget: z.object({
    min_phenomenon_area_percent: z.number().min(70).default(70),
    max_persistent_panels: z.number().max(1).default(1),
    aspect_ratio_behavior: z.enum(["responsive_fill", "fixed_16_9", "fixed_4_3"]).default("responsive_fill")
  }),
  color_system: z.object({
    primary_token: z.string().default("#2563eb"),
    surface_token: z.string().default("#ffffff"),
    canvas_background: z.string().default("#f8fafc"),
    high_contrast_support: z.boolean().default(true),
    colorblind_safe_palette: z.boolean().default(true)
  }),
  visual_vectors: z.array(VectorScaleSchema).default([]),
  coordinate_system: z.object({
    origin: z.enum(["bottom_left", "center", "top_left"]).default("bottom_left"),
    x_axis: z.object({ label: z.string(), unit: z.string(), positive_direction: z.enum(["right", "left"]).default("right") }),
    y_axis: z.object({ label: z.string(), unit: z.string(), positive_direction: z.enum(["up", "down"]).default("up") }),
    z_axis: z.object({ label: z.string(), unit: z.string() }).optional()
  })
});

export type VisualSpec = z.infer<typeof VisualSpecSchema>;
