import { z } from "zod";

export const ImmediateControlSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(["slider", "button", "toggle", "stepper", "select"]),
  binds_to: z.string(),
  order: z.number().min(1).max(5)
});

export const ContextualControlSchema = z.object({
  id: z.string(),
  target_entity: z.string(),
  label: z.string(),
  type: z.enum(["slider", "handle", "action_button", "numeric_input"]),
  binds_to: z.string()
});

export const DrawerItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum(["graph", "secondary_variable", "tool", "preset"]),
  component: z.string(),
  binds_to: z.array(z.string()).default([])
});

export const DirectManipulationTargetSchema = z.object({
  entity_id: z.string(),
  interaction_type: z.enum(["drag_2d", "rotate", "pinch_scale", "spatial_grab_6dof", "pull_vector"]),
  affects_variable: z.string(),
  cursor: z.string().default("grab"),
  haptic_feedback: z.boolean().default(false)
});

export const KeyboardShortcutSchema = z.object({
  key: z.string(),
  action: z.string(),
  description: z.string()
});

export const InteractionSpecSchema = z.object({
  layer1_immediate_controls: z.array(ImmediateControlSchema).max(5, "Maximum 5 persistent immediate controls allowed"),
  layer2_contextual_controls: z.array(ContextualControlSchema).default([]),
  layer3_drawer_items: z.array(DrawerItemSchema).default([]),
  direct_manipulation: z.array(DirectManipulationTargetSchema).default([]),
  keyboard_navigation: z.array(KeyboardShortcutSchema).default([
    { key: "Space", action: "play_pause", description: "Toggle simulation running state" },
    { key: "R", action: "reset", description: "Reset simulation to initial state" },
    { key: "D", action: "toggle_drawer", description: "Open or close experiment drawer" }
  ])
});

export type InteractionSpec = z.infer<typeof InteractionSpecSchema>;
