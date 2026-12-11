# FrontierBattle production requirements

The release target is a 20–30-hour premium Acts I–IV campaign for adults, with
Windows, macOS, Linux, Web, Android, and iOS launching together. The service
admits up to 500 concurrent players at launch and must demonstrate capacity for
1,000. The [Phase 21 index](../../SOURCE_OF_TRUTH_INDEX_PHASE21_20260521.md)
continues to govern individual game and protocol requirements.

Codex owns client, architecture, integration, and review. DeepSeek handles
scoped backend implementation under Codex review. The owner controls accounts,
funding, creative direction, production approvals, and signer selection.
Specialist approvals require evidence signed or issued by the responsible party.

| Requirement | Gate and owner | Implementation or prerequisite | Acceptance and production evidence |
|---|---|---|---|
| Reproducible baseline | G0 · Codex | Phase validators, TypeScript, Foundry, Godot and release tooling | Clean-checkout local gate and hosted CI on the reviewed commit. |
| Self-contained Godot runtime | G0 · Codex | Shared models under Godot resources and checked runtime data mirrors | Run the main scene from a resource pack in a directory without the checkout. Verify origin and RPG catalogs and fail on any runtime error. |
| Signed and versioned canon delivery | G0–G2 · Codex/DeepSeek | Dev manifest, verifier, signed packages, content-addressed storage, bootstrap API | Reject stale, tampered, or unsupported payloads. Load a verified package through staging and prove offline cache recovery. |
| Prologue and first playable journey | G1 · Codex | Halls, original origin tutorial content, combat, progression and save integration | Unaided playtest of the 45–60 minute slice on each platform with gamepad, keyboard, or touch where supported. |
| Account, recovery, wallet link | G1–G2 · DeepSeek | Recoverable identity, server sessions, optional wallet challenge and revocation | Exercise registration, recovery, revoked devices and a used wallet challenge. Show account-first campaign access. |
| Premium purchases and shared saves | G1–G2 · DeepSeek | Server verified receipts, refund events, storefront entitlements and versioned checkpoints | Restore each storefront's sandbox purchase, process a refund once and resume the same account save across devices. |
| Platform capability policy | G1–G2 · Codex/owner | Versioned bootstrap capability profile, server authorization, platform-specific builds | Test disallowed NFT-dependent unlocks and transferable high-risk modes through UI, APIs and matchmaking. Obtain policy review before launch. |
| Durable multiplayer | G2 · DeepSeek | Hosted relay, lobbies, invites, co-op, PvP admission, signed commands, snapshots and ordered transcripts | Two independent clients recover from interruption with matching hashes. Exercise mobile suspend/resume and stale confirmations. |
| Validation and finality | G2 · DeepSeek | Headless shared simulation, validator, operation status, outbox and testnet settlement | Complete signed command through replay, validation, chain confirmation, and indexed readback. Reconcile retry, restart, duplicate and reorganization cases. |
| Canon and indexer recovery | G2/G6 · DeepSeek | Staging/prod Postgres, append-only chain events, migrations and rebuild jobs | Rebuild and compare cursors, records and confirmed chain state. Verify migration/restore under the designated environment. |
| Species/classes and character growth | G3 · Codex | 18 species, eight classes, avatar choices, traits, stats, growth, skills and equipment | Run build legality over the complete matrix, with budgets, sidegrades, overlays, class restrictions and equivalent deterministic outcomes. Review tuning. |
| All origin arcs | G3 · Codex/owner | 16 authored origins using world, quest, dialogue, encounter and NPC content | Play every origin. Verify main character origin controls initial party travel, both Nephilim routes, Pleiadian choice and Starseed inheritance. |
| Acts II–IV and Collider | G3 · Codex/owner | Authored campaign plus Convergence story and progression gates | Complete Acts I–IV in 20–30 hours without mandatory grind. Verify Act II scripted travel, Act III level/story gate and three approved destinations, and calibrated Act IV routes. |
| Tactical encounters and party | G3 · Codex | Scene assembly, terrain, abilities, cover, AI, status, encounter objectives, roster and equipment | Real player journey from exploration through combat, rewards, loadout changes and world return. Verify supported client replay parity. |
| Quests, faction and law | G3 · Codex/DeepSeek | Journal, objective transitions, decisions, local laws, contraband, reputation and bounties | Play legal and illegal choices across relevant origins. Test persistence, recovery and validator requirements for official changes. |
| Economy and property | G3 · Codex/DeepSeek | Earned credits, inventory, equipped/at-risk items, crafting, shops, training/rest, storage, land/base/shop, and vehicle titles | Exercise product flows and reconcile transfers, escrow, grants and failures against authoritative state. Verify protected inventory and no sold power. |
| Death and high-risk play | G3 · Codex/DeepSeek | Lootable arenas, hostile zones, corpse escrow, ghost guardian, hardcore and resurrection timers | Show explicit consent, test expiry and reconnect, race simultaneous claims and enforce safe-storage and platform restrictions. |
| Final art, audio and UX | G3 · Owner/Codex | Original assets and approved licenses, localized player UI, platform budgets | Asset provenance and localization QA complete. Reference devices meet performance targets. Test remapping, reduced motion, contrast and 200% text scale. |
| Creator tools and moderation | G4 · Codex/DeepSeek | Data-driven editors, local sandbox, import, validation, submission, moderation and appeal | Independent creator produces and submits a pack. Reject broken and oversized inputs. Unapproved packs cannot grant official outcomes. |
| Governed canon expansion | G4/G6 · DeepSeek/owner | Votes, multisig, approved timelock, activation, pause, supersession and sync | Rehearse proposal to activation and deprecation with real testnet readback, approved signer custody and independent review. |
| Load, fairness and stability | G5 · Codex/DeepSeek | Cross-platform beta with representative sessions and anti-farm monitoring | Sustain 500 concurrent players for 72 hours and 1,000 for 24 hours. At least 1,000 beta sessions per platform targeting 99.8% crash-free. |
| Privacy, support and moderation | G5 · Owner/DeepSeek | Consent, diagnostic redaction, retention, export/delete, abuse reports and escalation | Verified privacy workflows and alert routing, reviewer approval, staffed response and live beta exercise. |
| Independent security and legal approvals | G5 · Owner/specialists | Scoped contract audit, application assessment, asset/economy/privacy/platform review | Signed review records scoped to the release. Resolve and retest all high and critical findings. |
| Release artifact qualification | G6 · Codex/owner | Native installers, iOS and Android store packages, hosted Web, managed signing, provenance | Six actual artifacts from approved source and package revisions. Verify signatures, notarization where needed, browser/device behavior, update/rollback and store approvals. |
| Mainnet and operating readiness | G6 · Owner/DeepSeek | Approved production environment, RPC failover, multisig, backups, alerts and incident response | Approved audited contract bytecode, deployed readback, migration and recovery drills. RTO four hours and RPO 15 minutes for recoverable off-chain data. |
| Coordinated launch and stability | G7 · Owner/Codex | Six approved release builds, support coverage, status page and incident playbooks | Admit 10, 50, 200 and 500 concurrent players with health checks between cohorts. Demonstrate 30 days of stable operation and reconciliation. |

## Recording evidence

Use the existing [operator checklist](../../production-evidence/phase21/phase21_external_evidence_operator_checklist_20260606.json)
and release tooling. Record the requirement, environment, release commit,
artifact digest, test or reviewer identity, timestamp, scope and expiry where
applicable. Treat staging and historical evidence as evidence for those specific
environments and versions. An implementation or fixture pass cannot clear an
external approval requirement.

G0 precedes G1. G2 and G3 can proceed in parallel after G1. Begin G4 once its
content contracts stabilize. G5 needs G2–G4. G6 needs G5 and G7 needs G6 across
all platforms. Owner procurement of devices, signing, independent reviews, and
production accounts can proceed while engineering works through G0.

## Baseline commands

- Run `npm run godot:sync-runtime-data -- --write` after changing a source
  catalog or fixture used by the Godot client. The command without `--write`
  verifies the packaged copies. Review changes to the dev canon package and
  update the source manifest pin before regenerating its Godot mirror.
- On a fresh checkout, import Godot resources with
  `godot --headless --path apps/godot-client/project --editor --import`,
  then run `npm run release:local`.
- `npm run test:godot:pack` builds the Godot resource pack and boots it from
  an isolated directory. Platform export and device qualification remain
  separate acceptance checks.

## Campaign opening

The regular client opens in the Halls and uses the packaged species and class
catalogs for main character creation. The player then chooses a companion and
enters the main character's resolved starting area. On subsequent starts the
client can resume the private party and origin checkpoint. The starting area
uses its packaged map layout and spawn anchors. At Ekur-Nibiru the mentor
directs the party to mark the safe return, then confront the Pressure Agent at
the archive. The party can assign the mentor’s practice vest for one point of
defense. The encounter uses the shared tactical board, targeting, and combat
resolver and retains the starting loadout for its replay. Defeat sends the
party back to the return anchor for a retry.
A nonlethal victory earns both characters 180 local XP and opens the final
return objective. After the First Oath, the Warden at the archive gate briefs
the party for a practice-court trial against a Ledger Warden construct.
Bringing the result back to the Warden awards 220 local XP per character and
the permit that opens the lower stair into the Canal Rings.

At the bridge approach, the Ledger Warden audits the tier permit for
60 local XP per character and clears the crossing. Stepping onto the bridge
saves the move and starts the ambush together. Defeat or withdrawal returns
the party to the lower stair, records a failed crossing, and suspends
clearance. The party can present the permit again without repeating the
award. Subduing the ambusher awards 240 local XP per character and opens the
far bank and its lock gate approach. Settlement-bound loot stays outside
this local flow. Saves made on the far bank before the audit was introduced
resume at the audit checkpoint with their prior progression.

The far-bank lock gate requires the bridge victory and a visit to its
control. Opening it grants access to the gantry and pressure wheel. Crossing
live steam sends the party back to the lock gate and records the incident.
Diverting steam opens the lift approach. Each ascent requires confirmation of
the hostile Summit warning, and the resulting checkpoint saves the Summit
landing and discovery together. The same lift returns the party to the
Canal Rings pad. Older far-bank saves start with the gate closed and retain
their saved position and bridge outcome.

On the Summit, the Gantry Custodian guards the engine approach. Its sweep
reaches two tiles along a clear row or column. Defeat returns the party to
the landing and records a retreat. Disabling the Custodian opens the engine
approach and awards 200 local XP per character once. Older saves on the
previously open engine approach resume at the Custodian checkpoint with
their prior progression.

The Celestial Engine console opens after the Custodian victory. A start
with the coolant return closed requires confirmation. A confirmed dry start
triggers a surge, records the incident, and forces a retreat to the Summit
landing. The party can open the coolant return at the gantry and retry.
Successful activation closes the local
Ekur-Nibiru opening, awards 300 local XP per character once, and powers the
service platform back to the landing. Saves with a completed Custodian fight
from before activation preserve their engine-approach position and reward.

After activation, The Return Current tests flow at the pressure wheel and
power at the far-bank lock. Filing the results at the west-bank audit desk
awards 150 local XP per character and commissions the maintenance carriage.
Both stations persist as usable stops, and existing saves with an active
Engine can start the inspection at the wheel.

The Missing Lockkeeper follows the carriage commissioning. The party can
enter the lower pump gallery at the pressure wheel, drain the flooded aisle,
and bring the lockkeeper out through the hatch. The westbound carriage saves
both arrivals at the audit desk together. Reporting the rescue awards 180
local XP per character once.

The Water Writ opens the Canal Records Office after the rescue. Read both
claims and authorize one gate at the review desk. Filing the writ awards 220
local XP per character once and opens the selected two-way passage, to the
Lower Archive stair for relief or the far-bank lock for freight.

The filed writ admits the party to the Sealhouse. The Bailiff controls the
press gate and threatens three tiles along clear rows and columns. A defeat
returns the party to the entrance for a retry. Defeating it opens the gate.
Recovering the impression and filing it at the passage register awards 260
local XP per character once.

The Canal Dispatch follows counterseal filing. Collect the sealed packet at
the passage register and take the skiff from the stop authorized by the
Water Writ. Raise the berth signal at Outer Sluice Depot and hand the packet
to the matching relief or freight desk for 280 local XP per character. The
skiff remains available in both directions after delivery.

The delivered dispatch opens the depot walkway to Dry Quays. The quay
factor commissions a visit to the loading table, which the Pressure Agent
guards. Defeat returns the party to the quay entrance. Victory opens the
loading table so the party can copy and report the manifest for 320 local
XP per character once. The manifest points to Cedar Spine.

The Cedar Spine Expedition starts at the Dry Quays frontier gate after the
manifest is filed. Chart the trail from the lookout before confronting the
marauder. Defeat returns the party to the frontier gate and retains the
chart. The relocated households at the caravan landing provide a signed
account. Reporting it in Dry Quays restores their names to the city record
and awards 360 local XP per character once.

After the expedition is reported, the grove and ridge trail offer optional
wilderness fights. The region, detour, and eight-step Cedar Spine travel
interval seed each board. The committed encounter keeps its seed through
resume, and a resolved detour stays quiet until the next interval.
Defeat returns to the frontier gate and preserves expedition progress.

The Cedar Spine report opens the stair to the Sink in the Lower Archive.
Drain the gallery and disperse the Ash-Bound House to reach the flooded
register. In version-ten fights, the House emits one fear pulse on its
first turn with a living party member within two tiles. Nearby members lose
one tile of movement per move on their next turn, down to a minimum of one.
Focus of at least four or the species catalog’s fear-pressure resistance
prevents Shaken. That resistance applies to Pleiadians, Mantids, and
Starseeds with either physical body. The command log restores the pulse and
each affected turn. Earlier fights retain their original movement rules.
Defeat returns the party to the stair with the drain still open.
The Canal Records Office registrar matches the recovered register to the
households' account and awards 400 local XP per character once.

After filing the flooded register, record the activated Celestial Engine's
return signal at the Summit temple and use it to attune the Dry Quays nexus.
The attuned pair provides two-way local travel between the relay and temple.
Travel into the hostile Summit requires confirmation before the checkpoint
changes. The signal, attunement, and arrival persist through resume.

The attuned nexus also links Dry Quays to Iltara Harbor Court on Nibiru.
The harbor clerk enters the recovered household names in Iltara's shipping
register. The arrival nexus can return the party to Dry Quays before or
after filing. Both arrival location and the filed register persist in saves.

The filed register opens a scripted rift vision at the harbor overlook. Trace
the return signal to cross and read the buried star-engine imprint. Waking at
the return anchor restores the overlook. The harbor clerk records the account
after the party wakes. Older saves and partially completed visions can resume.

The filed vision identifies a hatch in the Sink's east vault. Ground the
return conduit and test the auxiliary feed to power the survey gantry.
Testing before grounding trips the breaker and returns the party to the
hatch. Record the sealed aperture and file the readings at the Canal Records
Office for 420 local XP per character once. The survey opens a story lead
toward the Convergence Equation.

After filing the survey, bind the return anchor at the vault hatch and open
the test aperture at the survey station. Synchronize the calibration beacon
and recall from the arrival plate to prove the return to the bound hatch.
An early recall keeps the anchor bound for another attempt. File the tested
return at the Canal Records Office as evidence for The Convergence Equation.
The trial takes place beneath Ekur-Nibiru.

The filed proof opens the Archive Accord at the Canal Records Office. Hear
the Home Order at the freight tally and the household delegates at the relief
roster, then ratify one proposal at the passage register. A public index adds
Home Order standing. Certified household copies add Pressure Front standing
and grant peaceful passage past its Cedar Spine patrol. Either accord closes
the local Ekur-Nibiru Act I route and persists through resume.

Completing either accord brings the local party to the Act II level 10
threshold through story progress. Accept The Stray Signal at the passage
register, compare Iltara's nexus and overlook readings, then file both with
the harbor clerk. Filing awards 1,100 local XP per character once and
identifies a lead beyond the breakwater.

After filing the readings, descend from the harbor steps to Iltara Breakwater.
The sentry guards the east crossing and the tide alternates between surging
and receding on its turns. In version-eight fights, the packaged species
profile’s depth-pressure resistance reduces the surge from two to one
damage. Sirians and Starseeds with a Sirian body receive the reduction. The
combat forecast shows each member’s exposure, and the saved encounter
replays its locked resistance. Earlier fights retain the original surge
damage. Defeat sends the party back to the foot of the steps for a retry. Disable the sentry, sample the east relay, and file the
findings at Harbor Court for 1,300 local XP per character once. The clerk
identifies an inland return address from the sample.

The filed breakwater findings open Iltara Return Aqueduct. Read the gauge
and align the return coil with the harbor pulse. Setting it to Rise trips
the coil and returns the party to the intake. Ebb opens a scripted rift
to the survey chamber. Copy the plate, use the return anchor, and file the
survey for 2,000 local XP per character once and a lead to the upstream
survey station.

The filed aqueduct survey opens the boat from Iltara's survey jetty.
Record both station receivers, then commit the battery to the service
bridge with lit river markers or the sheltered maintenance stair.
The selected passage remains open for return trips and after resume.
Copy the station log and file it for 2,500 local XP per character once.
The log identifies the old upland observatory as the source.

After filing the station log, follow the ridge path from the records room.
Read the observatory's band and ring scopes and plot the sector that matches
both readings. The correct bearing opens the dome. Record the echo through
its lens, then return to the harbor clerk to file the chart for 2,700 local
XP per character once and a lead to the sealed Meridian Vault.

The filed observatory chart opens the vault hatch below the dome lens.
Use the backup relay in tactical combat to drop the Sealkeeper's shield.
Defeat returns the party to the hatch for a retry. A victory opens the seal
so the party can read the dispatch. Filing it with the harbor clerk awards
2,900 local XP per character once and identifies the distress call at the
North Meridian relay.

The filed dispatch opens the North Road from Iltara Harbor Court. Isolate
the live feed at the relay switchboard, reach the survey shelter, and escort
the crew to the landing. The crew follows one tile behind, and each saved
step records both positions. Evacuate the crew from the loading ramp, start
the emergency circuit, and file the rescue for 3,100 local XP per character
once. The crew traces the disturbance to Riftwatch Outpost.

The filed rescue opens the survey trail at the relay shelter. Set the safety
tether and cross Riftwatch's rift during a quiet phase. The pulse alternates
with movement, and a surge on the exposed walkway recoils to the far pad.
Sample the receiver, return through the rift, and file the survey for 3,300
local XP per character once. The receiver points to the Fractured Causeway.

The filed Riftwatch survey opens the trail from its far-bank receiver.
In the Causeway Echo encounter, finish a move on each marked anchor before
the finishing strike. Defeat returns the party to the survey cairn for a
retry. Victory opens the eastern span. Copy the imprint and file it with the
harbor clerk for 3,500 local XP per character once and a lead to Meridian
Anchorhouse.

The filed imprint opens the trail from the eastern marker to Meridian
Anchorhouse. Bind the home anchor, transfer to the far cradle, stamp the
test token, and verify the return trace. Emergency recall returns the party
to the home anchor before stamping and allows a retry. A verified trace
opens the two-way service lift to Iltara. Filing the calibration awards
3,700 local XP per character once and prepares the final Convergence
Equation comparison.

The filed calibration opens the final comparison at Harbor Court. Review
the nexus baseline, Riftwatch field survey, and stamped Anchorhouse trace.
Compare the predicted outward and home readings with both stamped legs.
The outward-only correction matches the evidence. Filing it closes Act II
and awards 3,900 local XP per character once, bringing the party to level
20. Act III review readiness requires both the filed comparison and level
20.

The Act III review begins at the harbor desk after both gates pass. Acknowledge
the departure risk at the overlook and confirm the tested home anchor in
Meridian Anchorhouse. Choose from the packaged approvals for Nibiru, each
paired with its exact arrival. Filing locks the local expedition docket.
The filed expedition can depart from the Meridian Anchorhouse test pad after
confirming the exact destination and way home. Explore the packaged arrival at
The Veilcourt, Stonebriar Freehold, or Asterion Polis. The return beacon leads
to the tested home anchor, even before the survey. Surveying the arrival and
returning records a verified round trip in the local checkpoint and journal.
At Stonebriar Freehold, take the missing waybill quest from the Warden. Clear
the quarry rubble during the toll raider encounter, recover the freight
waybill, then bring it back to release the caravan. A lost fight sends the
party to the wayhouse to regroup. Reporting the waybill grants 2,400 local XP
per party member once. The route and survey stay available throughout.
At Asterion Polis, accept the Disputed Procession and enter the Oracle Precinct
from the survey post. Read the stoa ledger and watch slate. Issue a binding
permit to reopen public passage or take the watch detour. Only the permitted
gate opens. Stamp the permit at the shrine and report to the Oracle Keeper
for 2,600 local XP per party member once. The permit, route, and survey survive
return and revisit.
At The Veilcourt, take the Unheard Petition from the Clerk of Petitions. Enter
the Witness Gallery from the survey post, reach the far alcove through the
paired arches, and guide the witness onto the far arch. Use the hold plate to
cross together, then record testimony at the hearing bench. Filing the
petition puts it on the hearing roll and awards 2,800 local XP per party member
once. The checkpoint records both positions during the escort.
After a surveyed return from the filed arrival, the Anchorhouse outbound pad
opens the full circuit. Choose any of the three approved arrivals and confirm
the departure for that destination. The journal records surveyed round trips
by destination while each quest and reward persists on the same checkpoint.
An early return keeps the visit but leaves its survey unverified.
Three verified round trips unlock the Return Chord at the home anchor.
Transfer from the outbound pad to the far relays, adjust the Asterion,
Stonebriar, and Veilcourt echoes to match the three-beat reference, and test
at the stamping plate. Recall and mismatched tests preserve the settings.
An aligned chord returns the party to the home anchor to file the trace and
earn 4,800 local XP per party member once.
Filing Return Chord and reaching level 30 opens the calibrated Aurelion Gate
route. The local campaign retains the original XP thresholds through level 20
and requires 1,250 XP per level from 21 through 39. The three destination quests
and calibration earn level 30 through story play. At Aurelion Gate, take The
Returning Light from the Keeper, charge the prism to cross the light bridge,
and relight the wayfinding beacon. Survey its bearing and return to the
Anchorhouse to file the trace for a one-time 6,500 local XP per party member.
The same calibration and level gate opens Varrak Crucible. Accept The Furnace
Watch from the foreman, use the quench vent, and cross both grates in two
moves. Detours spend the cooling window. Secure the bypass damper on the far
side to keep the crossing open for the crews. Survey the bearing and return
to the Anchorhouse to file the Varrak trace for 6,500 local XP per party member
once.
At Calitha Light Station, take The Quiet Signal from the technician. Route
power to the infirmary and charge its reserve, then send the main feed to
the rangefinder. Align it on the observation deck, survey the bearing, and
return to the home anchor. Filing the trace grants 6,600 local XP per party
member once. The reserve and rangefinder stay active on later visits.
The calibrated Astral route uses the existing Veilcourt arrival. After the
Unheard Petition is filed, take the stair north of the survey post into
Reflection Court. Copy the original seal in the waking court, shift through
a mirror to reach the echo seal, and show both impressions to the waking
assessor. Reconciliation keeps the span open. Carry the bearing through the
Veilcourt return beacon and file it at the home anchor for a one-time 6,700
local XP per party member.
The Homeward Accord begins at the home anchor after all four calibrated
bearings are filed. At the outbound pad, queue the bearings so the signals
reach the anchor without interference. An unsuccessful test leaves the
queue available to clear and retry. Carry the verified trace to Iltara by
the service lift. Filing at the harbor desk closes the local Act IV arc and
awards 9,000 local XP per party member once.
Accept First Dispatch at the home anchor after the Accord is filed. Launch
from the pad, survey Varrak, then confirm the direct transfer from its beacon
to Aurelion. Record a fresh Aurelion survey and return to the shared anchor.
An early recall restarts the dispatch and preserves earlier route surveys.
Filing the linked trace awards 5,200 local XP per party member once.
Echo Dispatch opens at the home anchor after First Dispatch is filed. Take
a fresh reading at the Reflection Court assessor’s table and transfer from
The Veilcourt beacon to Calitha. Survey the rangefinder before returning to
the shared anchor. Early recall preserves the earlier route records and
restarts the dispatch. Filing the trace awards 5,400 local XP per party
member once.

Accept the Accord Circuit after both dispatches are verified. Gather fresh
bearings at Varrak Crucible, Aurelion Gate, the Reflection Court assessor’s
table, and Calitha Light Station in a single expedition. Each surveyed leg
opens a confirmed transfer at its beacon. Recall from any beacon safely.
Recall before the final reading restarts the circuit and preserves the
earlier route records. Return with all four readings and file at the home
anchor for 7,100 local XP per party member once.

Filing the circuit opens the Calibrated Relays. Depart from the outbound
pad for any approved arrival. At the marked beacons, relay from Varrak to
Aurelion, from Aurelion to The Veilcourt, or from The Veilcourt to Calitha.
Both stops need a verified round trip. Confirm each destination before
travel. Every beacon still offers a return to the Anchorhouse. Relays
preserve earlier readings and grant no additional XP.

The Calitha Relief run opens after the circuit and Calitha’s Quiet Signal
trace are filed. Collect the infirmary reserve cell from Varrak’s foreman.
Carry it through Aurelion and The Veilcourt to Calitha using the marked
relays. Recalling to the Anchorhouse returns the cell to the depot. Install
it at Calitha’s reserve rack to power the crew berths and earn 7,200 local
XP per party member once.

After relief delivery, accept The Spare Array from the station technician.
On the observation deck, reroute backup power through the marked tactical
relay to drop the Array Guard’s shield. In version-nine fights, a landed
special attack dazzles a surviving target for their next turn and lowers
their hit chance by ten percentage points before the usual bounds. The
effect expires at the end of that member’s turn and cannot stack. The
packaged Arcturian radiant-overload resistance prevents the effect, including
for Starseeds with an Arcturian body. The attack’s damage still uses the
target’s Resistance stat. The fight records the species protection and
replays the duration from the command log. Older fights use their original
attack rules. Defeat returns the party to the technician so it can retry. After victory, certify the repair with the
technician to earn 7,600 local XP per party member once and open the
service hatch and catwalk between the observation deck and infirmary.

Enter the Therapy Wards through the certified hatch. Route backup power
to the therapy cell and the records ward in either order and log a reading
in each. Return to the switchboard to balance both feeds. The isolation
gate then opens to the monitor, where recommissioning awards 7,800 local
XP per party member once. The return hatch preserves partial readings and
restores the party to the Calitha service hatch.

During party creation, each member gets eight starter points. The default
build uses packaged species and class tendencies. A Starseed’s overlay and
physical body share the species contribution. Keep the recommendation or
redistribute its points before confirming the member. Changing species,
class, or Starseed body refreshes the recommendation. Health, power, defense,
movement, initiative, and focus affect current combat. The save keeps the
chosen allocation and locks its resulting stats and loadout with each
encounter’s command history. Earlier saves retain their recommended builds,
and earlier fights replay with their original stats. Local campaign saves
carry no official progression or settlement authority.

Version-twenty-two encounters canonicalize Starseed IDs before resolving the
physical body's hazard resistance. Earlier encounters retain their original
recorded behavior, including mixed-case IDs, so their command logs still replay.

Version-twenty-three encounters normalize class IDs before locking party
abilities. Older encounters preserve their recorded class IDs and ability
behavior when replayed.

Each party member earns one stat point per campaign level after level one.
The Party Stats panel spends points outside combat on top of each member’s
species and class build. New encounters lock those allocations alongside
their starter stats. Earlier encounters continue to replay with the stats
they started with, and older saves receive their earned unspent points.

The mentor issues the court practice vest, the Warden issues a buckler with
the tier permit, and the first successful bridge audit issues a work coat.
The party equips or stows earned items outside combat. Class and species
permissions govern fit, including the Starseed’s physical body. Equipping a
second item in the same slot stows the first item in the pack. The
battle saves each member’s equipped gear with its stat bonuses, and older
checkpoints restore their vest to its previous wearer.

Each party member can use one special attack per fight in newer encounters.
A special attack reaches two tiles in a clear row or column and deals Special
Power minus the target’s Resistance, with at least one damage on a hit. Shield relays and causeway anchors still govern eligibility. The
Calitha Array Guard can use the same attack. Starter and level-up Resistance
reduce incoming special damage. Older command logs replay under their saved
rules.

Accuracy and Evasion apply to both strikes and special attacks in version six
of campaign combat. The local starting balance is 90% plus two percentage
points per point of Accuracy above the target’s Evasion, bounded to 5–95%.
The action controls show the chance and damage if the attack lands. A miss
spends the attack and its special charge if used. The encounter ID,
wilderness spawn bucket, attacker, and that attacker’s previous attempts
determine each roll. Replaying a checkpoint recovers the same outcome, and
versions one through five retain their prior outcomes.

Version seven uses Action Capacity as the party member’s action points for
each turn. The first move uses only Movement. Each extra move costs one AP.
Strikes, special attacks, and field interactions start at two AP. Further
major actions in the same turn cost one additional AP per prior major action.
A miss costs the same as a hit. Guard ends the turn if the member can pay the
current major action cost. The turn also ends on exhaustion or when the
player ends it. Starter and level-up allocation set the budget, and replay
reconstructs remaining points from the fight’s locked build and commands.
Existing fights keep their original turn rules.

The Canal Rings workbench offers one local reinforced vest recipe. Earned
canvas and binding cord stack in the party pack; the recipe consumes two
canvas and one cord in the same checkpoint that grants the vest. Older saves
receive the initial crafting state, and combat locks crafting. This is a
local campaign recipe, not the complete documented economy or crafting system.

A party with a Trader / Craftsman recovers one local credit when it crafts
the reinforced vest. Class matching ignores case and surrounding whitespace.
The one-time receipt is saved atomically with the recipe; older crafting
receipts do not retroactively grant the credit.
This class bonus is provisional pending gameplay and economy review.

The local Canal provisioner buys and sells canvas and cord using credits
earned from the First Oath, Warden permit, and bridge audit. Each trade saves
its stock, material, and credit effects together; older saves default to no
trades. This is a local campaign economy slice, pending balance review and
authoritative online economy work.

At the Canal provisioner, each member can spend five earned local credits
once for one permanent Defense. The cost and training receipt commit together.
Version-twenty encounters lock training with the existing build snapshots;
earlier fights retain their original stats. The training cost and bonus are
provisional.

At the Canal provisioner, a party may spend three earned local credits for
rest, granting each member two extra Health for the next encounter. Version-
twenty-one fights lock the consumed rest receipt; it cannot be reused across
saved encounters. An interrupted save cannot spend the credit or consume rest.
Earlier saves default to no rest. The cost and bonus are provisional.

The Canal provisioner also has a private local locker for earned gear and
materials. Deposits and withdrawals commit atomically; storing equipped gear
unequips it, and stored materials are unavailable for crafting or sale.
Older saves start with an empty locker. Authoritative online storage remains
unfinished.

In version-eleven fights, the Medic / Healer starts with one Field Aid charge
per encounter. Treat a living, injured party member on the medic’s tile or
an orthogonally adjacent tile. Healing uses Special Power and stops at the
target’s maximum health. Field Aid costs the current major action cost and
does not revive downed members. The fight locks each member’s class. Replay
restores health, spent points, and the charge from the saved commands. Older
fights retain their original action rules.

In version-twelve fights, Engineers can reroute the Meridian Sealkeeper
and Calitha Array Guard shield relays from up to two tiles away in a clear
row or column. A blocked tile or diagonal position prevents the remote
action. Remote rerouting costs the current major action cost, drops the
same shield, and records the acting Engineer in the combat log. All party
members can still operate the relay from its tile. Earlier fights keep
their original relay range.

In version-thirteen fights, each Scout can mark an unshielded enemy once
per encounter from up to three tiles away in a clear row or column. Mark
Target uses the current major action cost. The party’s next strike or
special attack against that enemy gains two attack power and ten
percentage points to hit before the usual bounds. The attack spends the
mark on a hit or a miss. Marks do not stack. Shield and anchor objectives
still govern attack eligibility and finishing damage. Save and resume
restores the mark and its spent charge from the command log.

In version-fifteen fights, Warriors gain one additional physical Defense
while guarding. This stacks with the existing Focus-based Guard bonus and
applies when intercepting a physical attack. Special attacks continue to
use Resistance. Earlier fights keep their original Guard bonus.

In version-sixteen fights, Field Aid can also revive an adjacent downed
party member when their tile is empty. The same charge, action cost, and
Special Power healing apply. Revival restores tile occupancy and replays from
saved commands; earlier fights retain their original no-revival rule.

In version-seventeen fights, a Commander can Rally an adjacent living ally
once per encounter, spending a major action. The ally gains two attack power
on their next strike or special attack; a hit or miss consumes the bonus. The
bonus is cleared if the ally is downed. Replay restores the charge and bonus;
earlier fights retain their original class rules. Tuning remains provisional.

In version-eighteen fights, Witch / Warlock Ritual Focus adds one power
to special attacks before Resistance; it does not change basic strikes or
the once-per-fight special charge. Older fights keep their original rules.
The bonus is provisional and needs gameplay balance review.

In version-nineteen fights, Medium / Psychic Guard adds one Resistance
against special attacks while guarding, including intercepted attacks.
It does not change physical Defense or prevent status effects. Earlier
fights retain their original rules. This bonus is provisional pending
gameplay balance review.

The Godot phase check and the standalone pack check both exercise the campaign
through the player controls, including equipment assignment, combat resume,
permit turn-in, the bridge audit, defeat and re-audit, and travel to the
Summit. They also cover Custodian defeat and retry, interrupted victory and
activation saves, the surge, the coolant interlock, and return travel after
activation. Account and purchase exercises, slice playtime, and six-platform
device playtesting remain G1 work.
