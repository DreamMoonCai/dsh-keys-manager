---
category: Changed
---
- Build-time @oh-my-pi/pi-ai, pi-catalog, and pi-utils pins move from 19.4.7 to 19.4.8, with matching pnpm-workspace.yaml minimumReleaseAgeExclude rows. Generated catalogs, capability indexes, oauth policy provenance, and the factory-droid USER_AGENT follow the new pin. Catalog row counts are unchanged (factory-droid seed still 84). The extra-capabilities table gains newly listed models and drops one removed id. 19.4.8's Antigravity reconcile now imports images/shared, so the Antigravity pi-utils shim re-exports base64ImageDataFailureReason and parseImageMetadata from the mime subpath and reuses the factory-droid USER_AGENT literal. 19.4.8 advertises no new breaking changes over 19.4.7 (optional additions such as gatewayRoute and continueShortcuts, plus fixes).
