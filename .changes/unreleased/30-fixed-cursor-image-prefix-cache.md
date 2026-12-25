---
category: Fixed
---
- Cursor route rebuilds its conversation from DSH history on every request; history turn ids and selected-image uuids are now derived from message content so the rebuilt prefix matches what the server already hashed, and the route now declares the DSH image request budget, request-image resizing, and image token pricing so old screenshots are offloaded and compaction sees their real token cost.
