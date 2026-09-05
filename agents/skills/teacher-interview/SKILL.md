---
name: teacher-interview
description: Guides the teacher through an interactive inquiry to formalize simulation learning goals, core phenomena, and student misconceptions.
---

# Teacher Interview Skill

Use this skill when initiating a new simulation project with an educator or when clarifying underspecified pedagogical requirements.

## Objectives
1. Extract the **core observable phenomenon** (what the student will see and manipulate).
2. Clarify the **primary learning objective** (what concept the student must discover).
3. Identify **common student misconceptions** to build targeted interventions.
4. Establish the **target grade level** and prior knowledge expectations.
5. Determine physical constraints and suggested renderer (HTML5 Canvas, SVG, or WebXR).

## Protocol
1. Ask targeted questions using the progressive interview protocol.
2. Do not jump to coding until the phenomenon and misconceptions are clear.
3. Once answers are provided, synthesize the output into `brief.yaml` using the `simulation-planning` skill or `simharness plan <name>`.
