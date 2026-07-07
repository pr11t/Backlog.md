---
id: BACK-521
title: Fix subtask ID sort order in web All Tasks view
status: Done
assignee:
  - '@Claude'
created_date: '2026-07-07 07:06'
updated_date: '2026-07-07 07:13'
labels:
  - web
  - bug
dependencies: []
modified_files:
  - src/web/components/TaskList.tsx
  - src/test/web-task-list-sort.test.tsx
priority: medium
ordinal: 116000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The All Tasks table view in the web UI sorts tasks using a local ID comparator (extractTaskNumericId/compareTaskIdsAscending in src/web/components/TaskList.tsx) that only extracts the trailing numeric group after the last dot. For a subtask ID like TASK-003.01, this yields 1, discarding the parent number 003, so it sorts as if it were adjacent to TASK-001 instead of after TASK-003. Example ordering bug: TASK-001, TASK-002, TASK-003.01, TASK-003.02, TASK-003 renders as TASK-001, TASK-003.01, TASK-002, TASK-003.02, TASK-003 instead of the expected hierarchical order. The project already has a correct hierarchical comparator (parseTaskId/compareTaskIds in src/utils/task-sorting.ts) used by the Board view; the web All Tasks view should reuse it instead of duplicating broken logic.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Default ID sort order in the web All Tasks table correctly orders TASK-001, TASK-002, TASK-003, TASK-003.01, TASK-003.02 hierarchically
- [x] #2 Ascending and descending ID sort in the All Tasks table use the shared compareTaskIds helper from src/utils/task-sorting.ts instead of a duplicated local comparator
- [x] #3 Existing tests pass and new test coverage is added for sorting a list containing dotted subtask IDs
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Root cause: TaskList.tsx duplicated a broken trailing-digit ID comparator (extractTaskNumericId/compareTaskIdsAscending) instead of reusing the existing hierarchical compareTaskIds helper from src/utils/task-sorting.ts (already used by the Board view). Removed the local comparator and switched both the default sort and the id-column sort/tiebreak to compareTaskIds(a.id, b.id). Added src/test/web-task-list-sort.test.tsx rendering TaskList with TASK-001/002/003/003.01/003.02 to lock in correct hierarchical ordering. Verified: bunx tsc --noEmit clean, bun run check . clean, bun test: 1413 pass / 0 fail.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Fixed the All Tasks web view sorting tasks with dotted subtask IDs (e.g. TASK-003.01) out of hierarchical order by reusing the shared compareTaskIds helper instead of a duplicated, buggy trailing-digit comparator. Added regression test coverage.
<!-- SECTION:FINAL_SUMMARY:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 bunx tsc --noEmit passes when TypeScript touched
- [x] #2 bun run check . passes when formatting/linting touched
- [x] #3 bun test (or scoped test) passes
<!-- DOD:END -->
