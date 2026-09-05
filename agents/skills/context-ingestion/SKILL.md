---
name: context-ingestion
description: Ingests raw course materials (Markdown, PDF, DOCX, TXT, CSV) into structured course packs with provenance tracking.
---

# Context Ingestion Skill

Use this skill when processing teacher materials, curriculum standards, or textbook excerpts for inclusion in a simulation.

## Protocol
1. Place raw files into `course-packs/<pack-name>/raw/` or run:
   ```bash
   simharness context add <file>
   ```
2. Run normalization to extract:
   - Learning objectives
   - Formulas and equations
   - Documented misconceptions
   - Variable ranges
3. Record metadata, format, provenance, and authority ranking in `context.yaml`.
