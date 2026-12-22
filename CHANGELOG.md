# Changelog

## 0.4.0

- Replace retired Google previews with `gemini-nano-banana-3` (the Google default) and `gemini-3-pro-image`.
- Resolve the existing `nano-banana` and `nano-banana-pro` aliases to canonical model IDs before transport. Explicit retired IDs are rejected instead of silently changing models.
- Keep Gemini inpainting prompt-based; the SDK still rejects pixel masks on the Google adapter.

## 0.3.1

- Fixed OpenAI inpaint requests so `semanticMask` is included as an edit instruction.
- Added stricter mask validation for image/mask format mismatches.
- Added adapter coverage for OpenAI mask inpaint and Gemini semantic inpaint request translation.

## 0.3.0

- Added configurable `retryAttempts`.
- Added total-operation `deadlineMs` alongside per-attempt `timeoutMs`.
- Added retry progress events with cumulative `elapsedMs`.
- Documented timeout budget math for long-running image jobs.

## 0.2.0

- Added stable `ImageErrorCode` metadata for library errors.
- Added `getModelsSupporting()` for UI capability discovery.
- Added mask validation/preparation helpers for inpaint workflows.
- Added best-effort progress callbacks for long-running image operations.
- Expanded hosted docs for BYOK, long-running jobs, masks, usage, model discovery, environment variables, and edit/inpaint options.

## 0.1.0

- Initial project scaffold from `PRD.txt`.
