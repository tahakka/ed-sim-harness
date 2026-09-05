import { InteractionSpecSchema } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export async function validateG4Interaction(interactionData: unknown): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const parseResult = InteractionSpecSchema.safeParse(interactionData);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      findings.push({
        gateId: "G4",
        severity: "BLOCKER",
        title: "Interaction Schema Error",
        message: `${issue.path.join(".")}: ${issue.message}`,
        file: "interaction.yaml"
      });
    }
  } else {
    const spec = parseResult.data;

    if (spec.layer1_immediate_controls.length > 5) {
      findings.push({
        gateId: "G4",
        severity: "BLOCKER",
        title: "Too Many Immediate Controls",
        message: `Found ${spec.layer1_immediate_controls.length} immediate controls. Limit is 5.`,
        file: "interaction.yaml"
      });
    }

    if (spec.direct_manipulation.length === 0) {
      findings.push({
        gateId: "G4",
        severity: "WARNING",
        title: "No Direct Manipulation Defined",
        message: "Simulations should offer direct pointer/touch manipulation of physical entities where possible.",
        file: "interaction.yaml"
      });
    }

    const hasPlayPause = spec.keyboard_navigation.some((k) => k.action === "play_pause");
    if (!hasPlayPause) {
      findings.push({
        gateId: "G4",
        severity: "WARNING",
        title: "Missing Keyboard Accessibility",
        message: "Ensure Space is mapped to play_pause for accessible student keyboard control.",
        file: "interaction.yaml"
      });
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G4",
    name: "G4 Interaction Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
