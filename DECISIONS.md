# DECISIONS.md

## Active Decisions

### DEC-0001 — Clean-room project mode is mandatory
Date: 2026-05-20  
Decision: All work must follow clean-room rules. The DOS archives may inform high-level concepts only.  
Reason: License status is unknown and the project must remain original and legally safer.  
Status: Active

### DEC-0002 — Engine and blockchain world are separate layers
Date: 2026-05-20  
Decision: The game engine/client layer and blockchain world protocol layer will be designed as separate systems.  
Reason: This preserves modularity, platform flexibility, and clear canonical-state boundaries.  
Status: Active

### DEC-0003 — Blockchain world state is canonical
Date: 2026-05-20  
Decision: The blockchain protocol, approved manifests, and verified records are the canonical world source. Clients cache and render state but do not invent canonical data.  
Reason: The core project goal is an autonomous blockchain-governed world.  
Status: Active

### DEC-0004 — Existing popular/fast chains must be evaluated before chain selection
Date: 2026-05-20  
Decision: No custom chain or appchain will be selected until existing viable chains/L2s are compared.  
Reason: The user requested practical use of popular, fast, battle-tested infrastructure where possible.  
Status: Active

### DEC-0005 — No coding during Phase 00
Date: 2026-05-20  
Decision: Phase 00 creates inventory and governance docs only.  
Reason: Source material must be inventoried and clean-room boundaries established before design or implementation.  
Status: Active
