import { z } from "zod";
import {
  ALLOCATION_MECHANISMS,
  COORDINATION_EVENTS,
  COORDINATION_PRESSURES,
  INFRASTRUCTURE_CONSTRAINTS,
  INFRASTRUCTURE_FRICTIONS,
  SCENARIO_PRESETS,
  TEMPORAL_DRIFTS,
  WORKLOAD_CLASSES,
} from "./catalog";

export const coordinationInputSchema = z.object({
  scenario: z.enum(SCENARIO_PRESETS),
  pressure: z.enum(COORDINATION_PRESSURES),
  workload: z.enum(WORKLOAD_CLASSES),
  drift: z.enum(TEMPORAL_DRIFTS),
  constraints: z.array(z.enum(INFRASTRUCTURE_CONSTRAINTS)),
  frictions: z.array(z.enum(INFRASTRUCTURE_FRICTIONS)),
  event: z.enum(COORDINATION_EVENTS).nullable(),
  allocationMechanism: z.enum(ALLOCATION_MECHANISMS),
  walkthroughStage: z.number().int().min(0).max(6).nullable(),
  iteration: z.number().int().min(0),
});
