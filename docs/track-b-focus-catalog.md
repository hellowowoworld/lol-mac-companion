# Track B Review Focus Catalog

## Purpose

This document defines the review focus catalog for Track B.

It exists to prevent the review system from collapsing into simplistic routing like:

* detector A fired
* therefore concept B owns
* therefore advice C is always emitted

Instead, the system should work like this:

1. detectors emit evidence-backed episodes and concept candidates
2. review aggregation compares competing explanations
3. one primary explanation is selected
4. one next-game focus is selected from this catalog based on the explanation shape, not just the concept ID

This file is the human-designed source of truth that Codex should later implement.

## Core Design Rules

### 1. Triggered ≠ owns ≠ advises

A triggered detector signal is not automatically:

* the owning concept
* the surfaced explanation
* the next-game focus

### 2. Focus is chosen from explanation shape, not concept label alone

The same concept can map to different focuses depending on:

* the owned episode shape
* contradictions
* suppressors
* match context
* repeated pattern vs one-off
* what actually made the episode costly

### 3. One primary surfaced focus

For V1, the review should surface:

* one primary explanation
* one primary next-game focus
* optional secondary context

Do not surface a pile of medium-quality advice.

### 4. No generic focus language

Do not allow default focus wording like:

* play safer
* farm better
* group earlier
* contest more
* ward more
* improve macro
* improve map awareness

Focus language must be concrete enough to be testable.

### 5. No fake certainty

If the engine cannot distinguish between:

* failed setup
* reasonable give
* delayed arrival
* meaningful trade
* grouped-fight execution
* side assignment

then the system should weaken, defer, or no-call rather than force a focus.

### 6. Success checks must be measurable

Each focus should include a measurable success check tied to the same type of evidence that triggered the explanation.

### 7. Product-level concepts stay separate

Meta concepts like focus_adherence should not replace gameplay-cause concepts.
They can monitor whether a surfaced focus moved later, but they do not explain a single match event by default.

## Positive Signals and Preserved Strengths

The review system should track both:

* primary issue candidates
* positive signal / preserved strength candidates

This matters because:

1. the engine should not overfit to failure-only interpretation
2. positive signals help distinguish the real problem from adjacent things that still held
3. positive signals improve progress tracking over time
4. a review can surface one primary issue while also preserving one measurable strength

These are not generic compliments. Positive signals should be:

* measurable
* evidence-backed
* useful for disambiguation
* useful for progress tracking

Examples of positive signal types include:

* held even longer
* recovered after early deficit
* arrived ready
* traded cleanly
* reduced bleed
* preserved future options

This document is currently focused on the corrective focus catalog. Positive-signal parallels will be designed deliberately afterward, and they should not be improvised ad hoc in code.

## Shared Checkpoint Model

The focus catalog uses multiple checkpoint layers. This is a shared design rule, not an optional note.

The system should not treat 10 / 15 / 20 as the only meaningful timing layer. Those checkpoints are still important, but they are not enough by themselves to explain early pathing, lane-state disruption, death timing, reset timing, or objective setup.

These layers are design guidance for choosing and wording review focuses. They are not detector implementation details.

### A. Core Trend Checkpoints

Keep these stable checkpoints:

* 10:00
* 15:00
* 20:00

These exist for:

* stable baselines
* cross-game comparison
* persistence vs recovery
* long-run trend analysis

Use 10 / 15 / 20 as the stable comparison layer for personal history, baseline movement, and trend confidence.

### B. Early-Phase Diagnostic Checkpoints

Use earlier diagnostic checkpoints to explain why a later deficit appeared:

* 2:55
* 5:00
* 8:00
* 14:00

These exist for:

* early route or lane-state disruption
* first reset / first meaningful timing loss
* pre-first-dragon and pre-Herald context
* early transition windows
* explaining when a later 10:00 / 15:00 deficit actually began

Use 2:55 / 5:00 / 8:00 / 14:00 as explanation and diagnostic layers, not as replacements for the stable 10 / 15 / 20 comparison layer.

For jungle, these earlier windows often matter more than 10 / 15 for explanation quality because route shape, first contest, invade disruption, or low-return movement can distort the game before a stable checkpoint shows the damage.

### C. Event-Relative Windows

Some concepts should rely heavily on windows relative to key events.

Examples include:

* seconds before objective
* seconds after death
* pre-fight windows
* pre-first-spike windows
* level-spike-relative windows

Use event-relative windows for objective, death, and tempo concepts where the question is not “what was the value at 10:00?” but “what changed right before or after the relevant event?”

### D. Solo-Lane Milestone Context

Solo-lane milestone timing matters as context, especially around level 6.

That context should generally be modeled as champion-role-relative milestone windows, not one global exact timestamp. A level-spike window for one champion/role can mean something different from the same clock time for another champion/role.

### E. Preserve Both Layers

Do not replace 10 / 15 / 20 entirely.

Use the layers this way:

* use 10 / 15 / 20 as the stable comparison layer
* use 2:55 / 5:00 / 8:00 / 14:00 as the diagnostic explanation layer
* use event-relative windows for concepts like objective setup, death timing, reset tempo, and related tempo/state logic

The review focus should be chosen from the explanation shape, not just from the later visible deficit at a stable checkpoint.

## Trade Timing Model

This timing model applies to objective_trade decisions in the focus catalog.

Trade evaluation should not rely only on the exact objective-take timestamp. A real trade can begin before the official secure timestamp if the return is clearly part of the same contested objective window.

The system should evaluate objective trade timing through three layers.

### A. Pre-Take Trade Setup Window

This is the period before the objective is secured where meaningful return may already be developing as part of the same contested objective decision.

Examples include:

* side tower pressure
* base-side structure damage
* opposite-side neutral setup
* other clearly measurable map value begun before the secure

Pre-take return can still count as part of a real trade if it is clearly tied to the same contested objective window.

### B. Immediate Trade Window

This is the strongest and cleanest window for return after the objective is secured.

Immediate same-window return should remain the highest-confidence objective_trade timing zone.

### C. Delayed Return Window

This is the weaker / penalized window where return may still be related, but should be treated more cautiously.

Delayed value is weaker than same-window value. Some delayed returns should no-call rather than be over-credited. Very late cleanup value should not be treated as the trade.

### Preserve objective_trade Safety

objective_trade remains positive-trade-only in V1.

Do not weaken these constraints:

* plate-only gains should not count as a strong V1 trade by default
* farm-only gains should not count as a strong V1 trade by default
* weak or ambiguous value should no-call or stay support-only
* failed non-contest / no-return cases belong elsewhere
* measurable return should be tied to the same objective decision window, not a late unrelated cleanup sequence

## Catalog Structure

For each concept, define:

* focus ID
* focus label
* what it means
* allowed trigger shapes
* blocked / disallowed trigger shapes
* suppressors / stronger-owner cases
* wording templates
* success checks
* forbidden phrasing
* implementation notes

## Concept: objective_setup

### Concept Intent

objective_setup owns when pre-objective preparation/readiness is the strongest supported explanation for a contestable or low-contest objective outcome.

It should not collapse into:

* “be there earlier”
* “group more”
* “contest better”
* “you lost the objective because…”

The focus should vary depending on why setup failed.

### V1 Focus IDs

#### 1. protect_setup_window

**Focus label:** Protect the final setup window

**Meaning:**
The issue was not the fight itself. The issue was that the last setup window before the objective became too risky and the player got punished or removed from the contest state.

**Allowed trigger shapes:**

* objective_setup owns via pre_objective_death
* objective_lost_after_death
* repeated pre-window punish pattern
* setup-window pick / punish event clearly precedes the objective loss
* death or punish event is more central than absence or resource-readiness

**Blocked / disallowed trigger shapes:**

* meaningful trade exists
* absence from contest is stronger than punishability
* resource/readiness issue is clearly stronger than death/punish
* fight was already fully underway
* objective linkage is weak
* contest was clearly unreasonable

**Suppression / stronger-owner notes:**

* suppress to objective_trade if a meaningful trade existed
* suppress to death_timing if objective linkage is weak and death is just broadly costly
* suppress to vision_fog if the real story is broader information-space misuse and the objective is incidental

**Low confidence wording:**

* Title: Possible setup-window punish
* Diagnosis: A punish in the final objective setup window appears to have reduced your contest options in this match.
* Hypothesis: This looks more like a setup-window risk issue than a pure fight issue, but it is still a one-match signal.
* Focus: Treat the final setup window before the objective as a low-risk phase instead of taking extra pressure there.
* Success check: Fewer punish deaths or picks in the final setup window before comparable objectives.

**Medium confidence wording:**

* Title: The final setup window broke before the objective
* Diagnosis: Your contest state weakened before the objective actually started because the last setup window became punishable.
* Hypothesis: The problem looks more like pre-objective stability than fight execution.
* Focus: Protect the last setup window before the objective instead of taking a risky chase, entry, or side pressure line there.
* Success check: Later comparable games show fewer pre-objective punish windows and fewer objective losses immediately after them.

**High confidence wording:**

* Title: Repeated setup-window punish before objectives
* Diagnosis: Across comparable games, the same final pre-objective punish pattern is repeatedly damaging your contest readiness.
* Hypothesis: This is no longer just one death near an objective; it is a recurring setup-window problem.
* Focus: Use the final setup window as a protected phase and avoid low-value exposure until the contest state is established.
* Success check: Repeat pre-objective punish episodes fall across later comparable games.

**Forbidden phrasing:**

* contest more
* group earlier
* bad macro
* you threw the objective
* you should always be there

#### 2. arrive_contest_side_earlier

**Focus label:** Arrive on contest side earlier

**Meaning:**
The issue was contest-side presence / arrival timing. The player was absent or late enough that the objective window was effectively missed, but death was not the main explanation.

**Allowed trigger shapes:**

* objective_setup owns via late_arrival
* absent_from_contest
* player presence/readiness was too late
* death was not central
* side assignment / trade explanation is weaker
* evidence for absence/arrival is clean enough

**Blocked / disallowed trigger shapes:**

* a meaningful trade existed
* side assignment is the stronger story (side_rotation)
* objective was not realistically contestable
* death/punish event is the real central explanation
* readiness/resource issue is much stronger than presence timing

**Suppression / stronger-owner notes:**

* suppress to side_rotation if side assignment clearly explains the absence
* suppress to objective_trade if non-contest was paired with real value
* suppress to fight_selection later if setup was adequate and the real issue is post-setup attendance

**Low confidence wording:**

* Title: Possible late setup-side arrival
* Diagnosis: You may have reached the objective side too late to influence the contest cleanly.
* Hypothesis: This looks like a timing-of-arrival issue, but the evidence is not strong enough yet to overstate it.
* Focus: Shift toward contest side earlier when the next objective window becomes live.
* Success check: Fewer absent or late contest windows in later comparable games.

**Medium confidence wording:**

* Title: Contest-side arrival came too late
* Diagnosis: The objective was still meaningfully in play, but your arrival/presence on contest side lagged the live window.
* Hypothesis: The main problem looks like arrival timing, not general teamfighting.
* Focus: Get onto the objective side before the window becomes decisive instead of arriving after the state has already broken.
* Success check: Earlier presence in comparable objective windows and fewer late/no-show contests.

**High confidence wording:**

* Title: Repeated late arrival to contest windows
* Diagnosis: Across comparable games, your presence on the live objective side is often late enough that the contest is already breaking.
* Hypothesis: This is a recurring setup-side timing issue, not just one missed rotation.
* Focus: Move onto contest side earlier in the window so you are already present when the objective becomes decisive.
* Success check: The rate of late or absent contest-side arrivals drops across later comparable games.

**Forbidden phrasing:**

* be there earlier
* group sooner
* your absence lost the objective
* always group for objectives

#### 3. turn_give_into_real_trade

**Focus label:** Turn weak contests into real trades

**Meaning:**
The best takeaway is not “you should have contested.” The better lesson is that when the contest is weak or skipped, the team still needs measurable return.

**Allowed trigger shapes:**

* objective_setup owns via objective_given_no_trade
* the engine cannot honestly support “always contest”
* no meaningful return existed
* objective was given or weakly contested without measurable value elsewhere
* repeated no-return objective concessions

**Blocked / disallowed trigger shapes:**

* meaningful trade already existed
* contest was clearly realistic and failed setup is the stronger story
* trade evidence is too ambiguous
* objective was impossible and no better action can be defended
* the real explanation is side assignment rather than setup

**Suppression / stronger-owner notes:**

* suppress to objective_trade when measurable return exists
* suppress to no-call if reasonable give vs failed setup cannot be separated honestly
* suppress to side_rotation if the issue is actually side absence without return

**Low confidence wording:**

* Title: Possible no-return objective concession
* Diagnosis: This contested objective window did not produce a clear contest or a clear measurable return.
* Hypothesis: The issue may be less about forcing a contest and more about failing to get real value during the same decision window.
* Focus: When the objective is weak to fight, measure success by whether your side gets a real return before, during, or immediately after the secure instead of just yielding it.
* Success check: More objective decision windows paired with meaningful tower/objective/inhib return in the same trade window.

**Medium confidence wording:**

* Title: Weak contest, no real trade
* Diagnosis: This objective decision window was not turned into a measurable return elsewhere on the map.
* Hypothesis: The review target is the quality of the trade, not a blanket “always contest” rule.
* Focus: If the contest is weak, convert the same window into a real trade rather than a pure concession.
* Success check: Comparable future objective decision windows are more often paired with measurable cross-map value begun before the secure, completed during the window, or captured immediately after.

**High confidence wording:**

* Title: Repeated no-return gives in objective windows
* Diagnosis: Across comparable games, contested objective windows are too often turning into pure concessions instead of real trades.
* Hypothesis: This is a recurring no-return pattern, not just one awkward objective call.
* Focus: In weak contests, treat “real return in the same objective decision window” as the review target rather than defaulting to a low-value give.
* Success check: The rate of no-return objective windows drops across later comparable games, without over-crediting delayed cleanup value.

**Forbidden phrasing:**

* you should have contested
* you gave it for free
* bad macro
* wrong call
* always trade something back

#### 4. be_ready_before_spawn

**Focus label:** Be ready before the objective goes live

**Meaning:**
The issue was entering the objective window under-ready from reset/resource timing, not simply absence and not simply punishability.

**Allowed trigger shapes:**

* objective_setup owns via readiness/resource path
* late_reset_missed_window
* contested_while_resource_poor
* reset/resource timing damaged the objective window specifically
* readiness issue is more explanatory than death or side absence

**Blocked / disallowed trigger shapes:**

* death/punish was the central reason
* absence/arrival timing is the stronger explanation
* low economy generally is the stronger concept
* evidence is too weak for setup-specific readiness
* HP/mana would be required to make the claim

**Suppression / stronger-owner notes:**

* suppress to reset_tempo if the issue is really general spend timing rather than objective-specific readiness
* suppress to early_economy if the core issue is low generation rather than readiness timing
* suppress to objective_trade if non-contest was offset by real value

**Low confidence wording:**

* Title: Possible under-ready objective window
* Diagnosis: You may have entered this objective window less ready than the state required.
* Hypothesis: This could be more about readiness timing than pure absence, but the evidence is still partial.
* Focus: Try to reach the objective window with your setup-side move and spend already resolved before the final seconds.
* Success check: Fewer under-ready objective windows in later comparable games.

**Medium confidence wording:**

* Title: The objective window started before you were fully ready
* Diagnosis: This contest looked under-ready from a setup/readiness angle rather than purely absent or purely misplayed in-fight.
* Hypothesis: The issue looks like entering the window one step late in readiness, not simply losing the fight.
* Focus: Be setup-ready before the objective goes live rather than finishing the reset/spend step too late.
* Success check: Comparable objective windows show cleaner pre-spawn readiness and fewer late purchases / under-ready entries.

**High confidence wording:**

* Title: Repeated under-ready objective entries
* Diagnosis: Across comparable games, objective windows are repeatedly being entered with late readiness rather than stable setup.
* Hypothesis: This is a recurring readiness pattern, not just one delayed base or one weak fight.
* Focus: Resolve your last spend/reset/readiness step before the objective becomes live so you enter the window prepared.
* Success check: The rate of under-ready objective entries drops across later comparable games.

**Forbidden phrasing:**

* recall earlier
* you should have based there
* you were low mana / low HP
* you were too weak to fight
* never fight from behind

### Cross-Focus Selection Rules for objective_setup

Use these priority rules when multiple objective_setup shapes are present:

1. protect_setup_window wins over all others when pre-objective punish/death is clearly central.
2. arrive_contest_side_earlier wins when absence/late arrival is clean and death is not central.
3. turn_give_into_real_trade wins when the engine cannot honestly say contest was the right answer, but can say the give produced no meaningful return.
4. be_ready_before_spawn wins when readiness timing is the strongest explanation and neither death nor side absence dominates.

If meaningful trade is strong enough, suppress objective_setup as surfaced focus and route to objective_trade or no-call.

### objective_setup Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are still grounded in:

* objective windows
* punishment timing
* presence timing
* no-trade outcomes
* conservative readiness framing

#### V1-unsafe advice to avoid

Do not add anything like:

* establish vision first
* get prio first
* manage waves before dragon
* coordinate better with team
* always contest second dragon

Those require stronger evidence than current V1 can support consistently.

### objective_setup Status

* objective_setup draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation

## Concept: death_timing

### Concept Intent

death_timing owns when the primary explanation is that a death was costly because of:

* when it happened
* where it happened
* what the map could or could not do after it

This concept must not collapse into:

* die less
* play safer
* bad positioning
* bad map awareness

The focus should vary depending on why the death mattered.

death_timing uses layered timing rather than one generic “death was bad” frame:

* map-window timing: did the death remove the player before the next meaningful play?
* side punish timing: did the death happen in an isolated side context with no return?
* reset/spend-window timing: did the death break the next useful conversion window?
* repeated pattern timing: does the same phase, region, or map-window context recur across comparable games?

### V1 Focus IDs

#### 1. avoid_pre_window_picks

**Focus label:** Avoid picks before the map window

**Meaning:**
The issue is being removed from the next map window before it starts.

**Use when:**

* death_timing owns through pre_objective_death
* objective linkage is present but not strong enough for objective_setup to own
* or the broader lesson is that a punish death happened before the next major playable map window
* death timing is central, not setup readiness as such

**Allowed trigger shapes:**

* pre-objective death where objective_setup is not the stronger owner
* pre-fight punish death where the next major map window becomes worse
* repeated punish deaths shortly before meaningful map windows

**Blocked / disallowed trigger shapes:**

* objective_setup is clearly stronger
* meaningful trade exists
* grouped fight execution is the unresolved issue
* the death is really a shutdown-centered hinge and shutdown_handling is stronger

**Suppression / stronger-owner notes:**

* suppress to objective_setup when readiness/setup chain is stronger
* suppress to shutdown_handling when explicit bounty swing is central
* suppress to vision_fog when information-space misuse is stronger than timing
* suppress to no-call when the objective linkage is weak and no meaningful next window exists

**Low confidence wording:**

* Title: Possible pre-window punish death
* Diagnosis: A death appears to have happened before the next meaningful map window, but the exact cost is still uncertain.
* Hypothesis: This may be a timing issue where being removed before the window made the next play harder.
* Focus: Avoid taking low-value exposure before the next major map window becomes playable.
* Success check: Fewer punish deaths before comparable objective, fight, or map windows.

**Medium confidence wording:**

* Title: Punished before the next map window
* Diagnosis: The death happened before the next meaningful map window and reduced what your side could do afterward.
* Hypothesis: The key issue looks like death timing before the window, not a general death-count problem.
* Focus: Preserve your position before the next map window instead of taking risk that removes you before it starts.
* Success check: Later comparable games show fewer deaths shortly before meaningful objective, fight, or map windows.

**High confidence wording:**

* Title: Repeated punish deaths before map windows
* Diagnosis: Across comparable games, deaths before major map windows are repeatedly reducing your side’s options.
* Hypothesis: This is a recurring pre-window death timing pattern, not just one isolated punish.
* Focus: Treat the period before the next map window as a protected phase and avoid low-value exposure there.
* Success check: Repeat pre-window punish deaths drop across later comparable games.

**Forbidden phrasing:**

* die less
* play safer
* you threw the objective
* your death caused the loss

#### 2. reduce_side_punish_windows

**Focus label:** Reduce isolated side punish windows

**Meaning:**
The issue is not total deaths; it is repeated punish exposure in isolated side contexts.

**Use when:**

* death_timing owns through isolated side punish death
* the death happened away from a grouped fight
* no meaningful trade existed
* side assignment is not strong enough for side_rotation to own
* punishability is the cleanest explanation

**Allowed trigger shapes:**

* isolated side death
* repeated same-region / same-phase punish pattern
* no-trade follow-up after side punish death

**Blocked / disallowed trigger shapes:**

* clear side assignment / missed-rotation explanation stronger than death timing
* meaningful trade existed
* grouped fight ambiguity
* exact wave-state or role-duty explanation would be required

**Suppression / stronger-owner notes:**

* suppress to side_rotation if side assignment clearly explains the miss
* suppress to objective_trade if the death still led to equal-or-better return
* suppress to no-call if side context is too ambiguous

**Low confidence wording:**

* Title: Possible isolated side punish
* Diagnosis: A side-context death may have created a punish window without a clear return.
* Hypothesis: This may be about isolated punish exposure, but the side assignment evidence is not strong enough to overstate it.
* Focus: Reduce isolated side exposure when there is no clear return available if you are punished.
* Success check: Fewer isolated side deaths without meaningful return in later comparable games.

**Medium confidence wording:**

* Title: Isolated side punish without return
* Diagnosis: The side-context death happened away from a grouped fight and did not produce a meaningful return.
* Hypothesis: The review target is the punish window itself, not total deaths or a generic grouping rule.
* Focus: Before staying isolated on side, check whether being punished would create a no-return window.
* Success check: Later comparable games show fewer isolated side punish deaths and more meaningful return when side pressure is punished.

**High confidence wording:**

* Title: Repeated isolated side punish windows
* Diagnosis: Across comparable games, isolated side-context punish deaths are recurring without enough return.
* Hypothesis: This is a repeat side-punish timing pattern, not one accidental death.
* Focus: Reduce repeat isolated side exposure when the map cannot trade back if you are punished.
* Success check: Repeat isolated side punish deaths without return drop across later comparable games.

**Forbidden phrasing:**

* stop splitting
* you should have grouped
* bad sidelaning
* you inted on side

#### 3. preserve_reset_and_spend_window

**Focus label:** Preserve the next reset/spend window

**Meaning:**
The death mattered because it broke the next useful tempo window.

**Use when:**

* death timing matters because the death broke the next useful reset / spend / regroup timing
* this is still a death_timing focus, not a reset_tempo owner case
* the lesson is about not dying before conversion, not about general item timing

**Allowed trigger shapes:**

* death before meaningful purchase / conversion window
* death before next important map window with no trade
* repeated pattern where death timing turns neutral state into delayed readiness

**Blocked / disallowed trigger shapes:**

* reset_tempo is clearly stronger as the main explanation
* evidence would require exact HP/mana or exact recall-state certainty
* objective setup is clearly stronger than death timing
* grouped fight ambiguity is too high

**Suppression / stronger-owner notes:**

* suppress to reset_tempo when spend timing is the cleaner explanation
* suppress to objective_setup when objective readiness is the stronger story
* suppress to no-call when “tempo loss” would be too speculative

**Low confidence wording:**

* Title: Inspect the next spend window after the death
* Diagnosis: A death happened near a useful reset, spend, or regroup window, but the actual conversion loss is not fully proven.
* Hypothesis: The important question is whether this death delayed the next useful conversion point, not whether the death was broadly bad.
* Focus: Check the immediate next reset/spend window and whether readiness recovered by the next fixed or event-relative checkpoint.
* Success check: Track the death timestamp, the next spend/reset opportunity, and the next readiness checkpoint in comparable games.

**Medium confidence wording:**

* Title: Death broke the next conversion window
* Diagnosis: The death appears to have delayed a specific reset, spend, or regroup timing your side needed.
* Hypothesis: The cost is the missed conversion window after the death, not general item timing or recall quality.
* Focus: Protect the next reset/spend window after pressure by choosing the line that keeps that conversion point available.
* Success check: In later comparable games, fewer deaths occur before useful reset/spend windows, and the next readiness checkpoint recovers cleanly.

**High confidence wording:**

* Title: Repeated deaths before conversion windows
* Diagnosis: Across comparable games, deaths before useful reset/spend windows repeatedly delay readiness.
* Hypothesis: This is a recurring death-timing pattern around conversion windows.
* Focus: Treat the repeated pre-conversion window as the next-game review target and choose lower-exposure lines until the spend or regroup is secured.
* Success check: Repeat deaths before reset/spend conversion windows drop across comparable games, and later checkpoints show fewer delayed-readiness states.

**Forbidden phrasing:**

* recall earlier
* base sooner
* you had enough gold
* you wasted your tempo

#### 4. stop_repeat_high_cost_death_pattern

**Focus label:** Stop the repeat high-cost death pattern

**Meaning:**
The issue is the recurring death context, not any one individual death.

**Use when:**

* the strongest thing about the case is recurrence
* same phase/region/context punish pattern repeats
* repeated high-cost death context is more meaningful than one isolated event
* the concept should surface a repeatable review target

**Allowed trigger shapes:**

* repeated phase/region punish pattern
* repeated no-trade death contexts
* repeated pre-window death pattern when setup is not stronger
* repeated late-game punish pattern

**Blocked / disallowed trigger shapes:**

* only one isolated death
* weak recurrence sample
* stronger owner concepts explain most repeated cases
* recurrence is too mixed across roles/contexts

**Suppression / stronger-owner notes:**

* suppress to objective_setup if repeated setup-window failures are the better pattern
* suppress to shutdown_handling if repeated explicit bounty swings are the real pattern
* suppress to play_behind if repeated deaths are really deficit-stabilization failure

**Low confidence wording:**

* Title: Possible repeat death context
* Diagnosis: A similar death context may be appearing more than once, but the sample is still thin or mixed.
* Hypothesis: The useful next step is to test whether this is truly recurring before treating it as the main focus.
* Focus: Track the phase, region, and map-window context of the next comparable death without judging the whole game by one event.
* Success check: The next comparable games either confirm the same context, show a different context, or weaken the recurrence claim.

**Medium confidence wording:**

* Title: Repeat high-cost death context
* Diagnosis: The same kind of high-cost death context is showing up more than once with similar cost afterward.
* Hypothesis: The pattern matters because the map consequence is repeating, not because the death count is high.
* Focus: Name the repeated trigger before the next game and choose the lower-exposure line when that exact phase, region, or map-window context appears.
* Success check: Later comparable games show fewer deaths in that named context and fewer no-trade follow-ups after it.

**High confidence wording:**

* Title: Recurring high-cost death pattern
* Diagnosis: Across comparable games, the same high-cost death context is recurring clearly enough to review directly.
* Hypothesis: This is a repeat death-timing pattern, not a one-off mistake.
* Focus: Make that specific repeated context the next-game review target and judge the game by whether that punish window was avoided, delayed, or converted into a real trade.
* Success check: The repeated high-cost death context drops across later comparable games, or the same context produces measurable return instead of a no-trade punish.

**Forbidden phrasing:**

* this is your biggest problem
* you always die here
* you never learn
* this is why you lose

### Cross-Focus Selection Rules for death_timing

Use these priority rules when multiple death_timing shapes are present:

1. avoid_pre_window_picks wins when the death’s cost is primarily that it removed the player from the next meaningful map window.
2. reduce_side_punish_windows wins when isolated side punishability is cleaner than setup, trade, or side-assignment explanations.
3. preserve_reset_and_spend_window wins when the main cost is the broken tempo/reset window and reset_tempo is not the stronger owner.
4. stop_repeat_high_cost_death_pattern wins when recurrence is the most valuable surfaced lesson and the repeated pattern is cleaner than neighboring owner concepts.

If a stronger owner clearly explains the death pattern, suppress death_timing as surfaced focus.

Do not force a death_timing focus when the same event is better explained by objective_setup, shutdown_handling, side_rotation, vision_fog, or later fight_selection.

### death_timing Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are grounded in:

* time of death
* coarse region/context
* visible trade/no-trade aftermath
* repeated punish context

#### V1-unsafe advice to avoid

Do not add anything like:

* bad positioning
* bad map awareness
* stop inting
* always group
* never side
* you lost because you died

### death_timing Status

* death_timing draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation

## Concept: early_economy

### Concept Intent

early_economy owns when the primary explanation is that the player’s early resource state was below a valid role-aware personal or comparable expectation.

It is an output-state concept. It can show that the early economy was behind, persisted, or recovered, but it should not pretend to know the cause unless the supporting evidence is clean.

This concept must not collapse into:

* farm better
* CS better
* you got gapped
* bad laning
* bad jungle pathing

The focus should vary depending on where the economy gap appears, whether it persists, and what explanation shape is actually supported.

### Checkpoint Model for early_economy

early_economy must visibly use both stable checkpoints and earlier diagnostic windows.

Use stable checkpoints this way:

* 10:00 / 15:00 / 20:00 remain the stable comparison layer for baselines, persistence, recovery, and cross-game trend checks

Use earlier diagnostic windows this way:

* 2:55 / 5:00 / 8:00 / 14:00 can explain when a later 10:00 / 15:00 deficit likely began

Use event-relative windows this way:

* death, reset, fight, invade, or objective windows can explain why the next economy checkpoint changed

The review focus can be chosen from the explanation shape, not just from the later visible deficit. A 10:00 or 15:00 deficit may be real, while the useful review target may still live earlier at 2:55, 5:00, 8:00, 14:00, or around a specific event.

For jungle especially, an early deficit may reflect route efficiency / clear disruption, pressure disruption / invade disruption, low-return map movement / overinvestment into failed action, or a broader resource-generation issue. Low-confidence wording should keep those cause classes open until stronger evidence separates them.

### V1 Focus IDs

#### 1. stabilize_first_two_checkpoints

**Focus label:** Stabilize the first two economy checkpoints

**Meaning:**
The early economy deficit is visible at stable checkpoints, but the cause may have started earlier in the diagnostic layer.

**Allowed trigger shapes:**

* early_economy owns through low_checkpoint_economy
* below_personal_baseline at 10:00 and/or 15:00
* earlier diagnostic checkpoint suggests the deficit started before the stable checkpoint
* role-aware baseline exists
* deficit is not better explained by lane_stability, reset_tempo, death_timing, or jungle_pressure

**Blocked / disallowed trigger shapes:**

* support or jungle is judged by solo-lane CS expectations
* missing role-aware baseline
* single mild checkpoint dip with plausible tradeoff
* exact wave-state explanation would be required
* reset_tempo or lane_stability is clearly stronger

**Suppression / stronger-owner notes:**

* suppress to lane_stability if direct counterpart gap is the cleaner explanation
* suppress to reset_tempo if generation was reasonable but spend/return timing caused the issue
* suppress to death_timing if a punish death clearly broke the economy window
* suppress to jungle_pressure if explicit jungle-linked disruption is the stronger story

**Low confidence wording:**

* Title: Real early deficit, cause class still open
* Diagnosis: The early economy deficit is visible, but the stable checkpoint alone does not explain how it started.
* Hypothesis: The cause could still be route / clear disruption, pressure disruption / invade disruption, low-return map movement or overinvestment into a failed action, or a broader generation issue.
* Focus: Review the 2:55 / 5:00 / 8:00 / 14:00 diagnostic windows before turning the 10:00 / 15:00 deficit into a simple farming claim.
* Success check: The next comparable game shows whether the deficit begins in an earlier diagnostic window or only appears at the stable 10:00 / 15:00 checkpoints.

**Medium confidence wording:**

* Title: Early checkpoints started behind
* Diagnosis: Your 10:00 / 15:00 economy checkpoint trailed the relevant local or role-aware baseline, with enough support to treat it as the primary review target.
* Hypothesis: The useful focus is stabilizing early resource generation before the deficit persists into the mid-game.
* Focus: Protect the first two economy checkpoints by choosing lower-loss farm, camp, and timing decisions before the deficit becomes persistent.
* Success check: Later comparable games show 10:00 / 15:00 economy closer to baseline and fewer persistent early deficits.

**High confidence wording:**

* Title: Repeated early checkpoint deficits
* Diagnosis: Across comparable games, the first two economy checkpoints repeatedly start below your local baseline.
* Hypothesis: This is a recurring early resource-state pattern, not just one game with awkward pressure.
* Focus: Treat the first two economy checkpoints as the next-game review target and look for the earliest diagnostic window where the gap begins.
* Success check: Repeat 10:00 / 15:00 deficits drop, and earlier diagnostic windows show less early slippage.

**Forbidden phrasing:**

* farm better
* CS better
* you got gapped
* bad pathing
* bad laning

#### 2. stop_death_from_breaking_econ

**Focus label:** Stop punish deaths from breaking the next economy window

**Meaning:**
The issue is not only that a death happened. The issue is that the death appears to have damaged the next useful economy checkpoint or recovery window.

**Allowed trigger shapes:**

* early_economy owns through death_broke_economy_window
* death is followed by a clear economy checkpoint drop or missed recovery window
* death_timing is not the stronger owner
* objective_setup is not the stronger owner
* the economy cost is more central than the death event alone

**Blocked / disallowed trigger shapes:**

* death timing is clearly the primary explanation
* objective setup chain is stronger
* reset_tempo is cleaner than the economy window
* the economy impact after death is too speculative
* meaningful trade offset the death

**Suppression / stronger-owner notes:**

* suppress to death_timing if the map-window cost is more important than the economy effect
* suppress to objective_setup if the death primarily broke objective readiness
* suppress to objective_trade if the death still produced equal-or-better return
* suppress to no-call if the death-to-economy link is too weak

**Low confidence wording:**

* Title: Check whether the punish damaged the next economy window
* Diagnosis: A punish death happened near an economy window, but the exact resource cost is still uncertain.
* Hypothesis: The useful question is whether the death caused the next checkpoint to slip, not whether the death was simply bad.
* Focus: Inspect the checkpoint after the punish and compare it with the earlier diagnostic state.
* Success check: Future reviews can show whether similar punish deaths are followed by lower CS, gold, XP, or delayed recovery.

**Medium confidence wording:**

* Title: Punish death broke the next economy window
* Diagnosis: The death was followed by a clear resource-state loss or missed recovery window.
* Hypothesis: The main coaching target is protecting the next economy checkpoint after a punish moment.
* Focus: After pressure or a death threat, choose the line that keeps the next farm/camp/checkpoint window recoverable.
* Success check: Later comparable games show fewer punish deaths that are followed by missed 8:00 / 10:00 / 15:00 economy windows.

**High confidence wording:**

* Title: Repeated punish deaths break economy windows
* Diagnosis: Across comparable games, early punish deaths repeatedly lead into weaker next economy checkpoints.
* Hypothesis: This is a recurring death-to-economy pattern, not just one death with a bad aftermath.
* Focus: Treat the next economy window after early pressure as protected and avoid lines that make the following checkpoint collapse.
* Success check: Repeat punish-into-economy-drop episodes fall across later comparable games.

**Forbidden phrasing:**

* die less
* farm better after dying
* you ruined your lane
* you threw your early game

#### 3. hold_value_when_trading_map_presence

**Focus label:** Hold value when trading map presence

**Meaning:**
The economy issue may come from giving up resource collection for map movement, pressure, or action that did not return enough value.

**Allowed trigger shapes:**

* early_economy owns through intentional_tradeoff_possible but not valuable enough
* low-return movement precedes checkpoint deficit
* roam, hover, invade, or fight investment appears to cost farm/camp tempo without measurable return
* repeated map-presence tradeoffs create economy deficits

**Blocked / disallowed trigger shapes:**

* positive tradeoff is clearly supported
* objective_trade is the stronger owner
* side_rotation is the stronger owner
* fight_selection is the stronger owner
* evidence cannot distinguish sacrifice from forced pressure

**Suppression / stronger-owner notes:**

* suppress to objective_trade if the sacrificed economy produced meaningful objective or structure value
* suppress to side_rotation if side assignment explains the window more cleanly
* suppress to fight_selection if the real issue is attendance or commitment to a meaningful fight
* suppress to no-call if the movement value is too ambiguous

**Low confidence wording:**

* Title: Possible low-return map presence tradeoff
* Diagnosis: Your economy checkpoint trailed after map movement or pressure, but it is not yet clear whether the tradeoff was low value.
* Hypothesis: The gap may come from giving up collection time for action that did not clearly pay back.
* Focus: Review whether the movement before the checkpoint created measurable value or only delayed resource collection.
* Success check: Later comparable games show whether similar movement windows create objective, kill, structure, or vision value before the economy gap appears.

**Medium confidence wording:**

* Title: Map presence did not return enough value
* Diagnosis: Resource collection was delayed for a map action that did not show enough measurable return.
* Hypothesis: The issue looks like tradeoff quality, not a simple farming problem.
* Focus: When leaving farm or camps, check whether the action has a measurable return path before the next checkpoint.
* Success check: Future map-presence tradeoffs are more often paired with measurable value or smaller checkpoint losses.

**High confidence wording:**

* Title: Repeated low-return map presence costs economy
* Diagnosis: Across comparable games, map movement or pressure repeatedly costs early economy without enough measurable return.
* Hypothesis: This is a recurring tradeoff-quality pattern.
* Focus: Treat each early movement away from resources as a value trade that must pay back before the next checkpoint.
* Success check: Repeat low-return movement windows drop, or their returns become visible before 10:00 / 15:00.

**Forbidden phrasing:**

* never roam
* stop helping
* just farm
* bad macro

#### 4. recover_the_second_window

**Focus label:** Recover the second economy window

**Meaning:**
The first early checkpoint may be damaged, but the review target is whether the second window stabilizes or the deficit persists.

**Allowed trigger shapes:**

* early_economy owns through economy_deficit_persisted
* early deficit at a diagnostic or first stable checkpoint remains visible at 15:00 or 20:00
* recovery after deficit is possible to measure
* comparable history shows persistence vs recovery

**Blocked / disallowed trigger shapes:**

* only one mild early dip exists
* recovery already occurred by the next stable checkpoint
* play_behind is the stronger owner
* reset_tempo is the cleaner explanation for failed recovery
* exact wave-state or matchup explanation would be required

**Suppression / stronger-owner notes:**

* suppress to play_behind if the main story is deficit-state management after falling behind
* suppress to reset_tempo if failed recovery is mainly spend/return timing
* suppress to lane_stability if direct counterpart recovery is the cleaner story
* suppress to no-call if persistence cannot be separated from normal role context

**Low confidence wording:**

* Title: Check the second economy window
* Diagnosis: An early deficit appeared, but the review question is whether it persisted into the next stable checkpoint.
* Hypothesis: The first gap may not matter as much if the second window recovers.
* Focus: Compare the next stable checkpoint before deciding whether this is a real economy focus.
* Success check: Later games show whether early deficits recover by 15:00 / 20:00 or keep carrying forward.

**Medium confidence wording:**

* Title: Early deficit persisted into the second window
* Diagnosis: The economy gap did not recover at the next stable checkpoint.
* Hypothesis: The useful focus is recovery after the first lost window, not only the first deficit itself.
* Focus: After an early loss, prioritize the next recoverable farm/camp/checkpoint window instead of chasing a low-return equalizer.
* Success check: Comparable games show more recovery by the next stable checkpoint after early deficits.

**High confidence wording:**

* Title: Repeated early deficits fail to recover
* Diagnosis: Across comparable games, early economy deficits repeatedly persist into later checkpoints.
* Hypothesis: This is a recurring recovery-window issue after early slippage.
* Focus: Treat the second economy window as the review target: recover enough by the next checkpoint to prevent the deficit from becoming the whole game state.
* Success check: Persistent early deficits drop, and more games show recovery by 15:00 / 20:00.

**Forbidden phrasing:**

* just catch up
* farm better
* you fell behind because you are worse
* you lost lane

### Cross-Focus Selection Rules for early_economy

Use these priority rules when multiple early_economy shapes are present:

1. stop_death_from_breaking_econ wins when a punish death clearly damages the next economy window and death_timing is not stronger.
2. stabilize_first_two_checkpoints wins when the main supported issue is the early checkpoint deficit itself and the diagnostic windows can help locate when it started.
3. hold_value_when_trading_map_presence wins when the likely issue is resource collection traded for low-return movement or pressure.
4. recover_the_second_window wins when the most useful review target is persistence vs recovery after the first deficit.

Do not force an early_economy focus when the same evidence is better explained by reset_tempo, lane_stability, objective_setup, death_timing, jungle_pressure, objective_trade, or wave_state.

### early_economy Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are grounded in:

* role-aware checkpoint comparison
* stable 10:00 / 15:00 / 20:00 baselines
* earlier diagnostic checkpoint context
* persistence vs recovery
* conservative tradeoff wording

#### V1-unsafe advice to avoid

Do not add anything like:

* farm better
* CS better
* fix your jungle path
* manage the wave
* stop roaming
* you lost because you were behind early

Those require stronger evidence than current V1 can support consistently.

### early_economy Status

* early_economy draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation

## Concept: objective_trade

### Concept Intent

objective_trade owns when a lost major objective is paired with a clear, timely, meaningful return.

This concept is positive-trade-only in V1. It is not the mirror image of failed setup.

It must not collapse into:

* good macro
* worth it
* correct call
* free trade
* we got something back
* always trade when you can’t contest

It should stay honest about what it does not know:

* exact future expected value of the exchange
* comms / team intent
* hidden map state / cooldown state
* whether a delayed cleanup sequence was truly the same trade
* whether a small return was strategically “correct”

objective_trade preserves the shared trade timing model:

* pre-take return can count if it is clearly part of the same contested objective window
* immediate same-window return is the strongest confidence case
* delayed return is weaker and should be penalized
* very late cleanup should not count as the trade

The focus should vary depending on whether the useful lesson is validating real value, refusing to over-credit weak value, improving trade timing, or using a real trade as controlled behind-state stabilization.

### V1 Focus IDs

#### 1. validate_real_trade_value

**Focus label:** Validate trades by real return

**Meaning:**
The key lesson is that objective-loss windows should be judged by measurable return, not by vague intention or the fact that something happened elsewhere.

**Allowed trigger shapes:**

* objective_trade owns via meaningful positive trade
* major objective loss paired with meaningful tower / inhibitor / major objective / clearly material structure return
* value begins before take or lands during the same objective decision window
* timing is clean enough to count as the same trade window
* return is strong enough to suppress blame from neighboring concepts

**Blocked / disallowed trigger shapes:**

* plate-only return
* farm-only return
* delayed unrelated tower
* tiny / ambiguous return
* failed setup / no-return concession
* value too weak to count as a real trade

**Suppression / stronger-owner notes:**

* suppress to no-call if trade value is too uncertain
* suppress to objective_setup / side_rotation if the more honest lesson is simply no real return
* this focus may suppress blame from other concepts but should not become a “macro correctness” claim

**Low confidence wording:**

* Title: Possible trade, but value still uncertain
* Diagnosis: A return appeared in the same objective decision window, but the measurable value is not yet strong enough to grade it as a clean trade.
* Hypothesis: The important question is whether the return was actually meaningful, not whether anything happened elsewhere.
* Focus: Validate objective-loss windows by measurable return instead of counting small or fuzzy value as a real exchange.
* Success check: Later comparable objective-loss windows are more often paired with clearly measurable, timely return.

**Medium confidence wording:**

* Title: The objective loss was offset by real value
* Diagnosis: This lost objective was paired with enough measurable return to count as a real trade.
* Hypothesis: This window should be evaluated as a trade rather than as a pure concession.
* Focus: Judge lost-objective windows by the quality of the return, not by whether the team merely moved elsewhere.
* Success check: Comparable future windows continue producing timely, measurable return in the same decision window.

**High confidence wording:**

* Title: Repeated objective losses are being traded cleanly
* Diagnosis: Across comparable games, objective-loss windows are repeatedly producing real measurable return instead of pure concessions.
* Hypothesis: The recurring lesson is not “contest more,” but “validate value by the actual trade outcome.”
* Focus: Use measurable return as the standard for judging lost-objective windows across similar games.
* Success check: The rate of clean, timely, meaningful return stays high across later comparable trade windows.

**Forbidden phrasing:**

* correct macro
* worth it
* free trade
* always trade if you can’t contest
* we got something back so it was good

#### 2. stop_overcrediting_small_returns

**Focus label:** Stop over-crediting weak returns

**Meaning:**
The issue is not that there was zero action after the objective loss. The issue is that the return was too small, too weak, or too ambiguous to count as a real trade.

**Allowed trigger shapes:**

* objective loss followed by small / weak / partial / fuzzy return
* some value exists, but it does not meet the threshold for meaningful trade
* repeated tendency to count weak return as if it were a clean exchange
* support-only trade evidence where the lesson is learning what should not count as a trade

**Blocked / disallowed trigger shapes:**

* no return at all
* clearly meaningful trade already exists
* evidence is too weak even for a weak-return lesson
* stronger explanation is simply failed setup / no-return give

**Suppression / stronger-owner notes:**

* suppress to no-call if evidence cannot separate weak return from noise
* suppress to objective_setup / side_rotation if the more honest lesson is just that the concession had no meaningful return
* do not surface this as a blame card when there is literally no return signal

**Low confidence wording:**

* Title: Small return, unclear trade
* Diagnosis: Some value appeared around the lost objective, but it may not be enough to count as a real trade.
* Hypothesis: The review target is whether the return was actually meaningful, not whether some map action happened.
* Focus: Stop counting small or ambiguous return as if it automatically balances a lost objective.
* Success check: Later comparable windows are more clearly sorted into meaningful trade versus no-trade concession.

**Medium confidence wording:**

* Title: The return was too small to balance the loss
* Diagnosis: The objective loss was followed by some return, but it was too weak to count as a clean exchange.
* Hypothesis: The issue is not “nothing happened”; it is over-crediting weak return as a real trade.
* Focus: Measure trade quality by whether the return materially changes the map, not just whether the team touched something else.
* Success check: Fewer future windows where weak return is mistaken for a clean trade.

**High confidence wording:**

* Title: Weak returns are being mistaken for trades
* Diagnosis: Across comparable games, small or delayed returns are too often following objective losses without enough value to count as real trades.
* Hypothesis: This is a repeat trade-evaluation issue, not just one noisy window.
* Focus: Use a stricter standard for what counts as a trade so weak return does not hide a real concession.
* Success check: Later comparable windows more clearly separate meaningful trades from weak-return losses.

**Forbidden phrasing:**

* that was bad macro
* you got nothing
* this was worthless
* never trade towers for objectives
* any return means it was fine

#### 3. create_trade_before_conceding

**Focus label:** Create the return before the concession fully lands

**Meaning:**
The issue is timing. A return may exist, but the review target is whether it became real quickly enough to count as the same strategic trade window.

**Allowed trigger shapes:**

* return begins before take or inside the same objective decision window
* timing is the main differentiator between meaningful trade and weak/late trade
* repeated delayed-trade timing patterns
* the engine can tell that the return is related, but too slow to be treated cleanly

**Blocked / disallowed trigger shapes:**

* no measurable return at all
* clearly meaningful same-window return already exists
* delayed tower or cleanup is too clearly unrelated
* evidence would require replay/manual causal proof beyond current timing model

**Suppression / stronger-owner notes:**

* suppress to no-call if timing linkage is too weak
* suppress to objective_setup / side_rotation if the real lesson is simply that the concession had no meaningful return
* do not turn this into speculative “rotate faster” advice

**Low confidence wording:**

* Title: Return may have come too late
* Diagnosis: A return showed up, but it may have landed too late to cleanly count as the same trade window.
* Hypothesis: The review target is whether the return happened soon enough to offset the concession in the same objective decision window.
* Focus: Check whether the return was already being created during the contested objective window rather than appearing only later.
* Success check: Later comparable trade windows show faster measurable return tied to the same decision window.

**Medium confidence wording:**

* Title: The trade window landed too slowly
* Diagnosis: Return existed, but it arrived too late to cleanly balance the lost objective window.
* Hypothesis: The issue is trade timing, not just whether return existed at all.
* Focus: Turn objective concessions into earlier measurable return instead of late cleanup value.
* Success check: Comparable future trade windows show return landing earlier in the same decision window more often.

**High confidence wording:**

* Title: Repeated delayed trade timing
* Diagnosis: Across comparable games, measurable return is arriving too late to count as a clean trade often enough to matter.
* Hypothesis: This is a recurring trade-timing issue, not just one delayed tower.
* Focus: Make return timing part of the review target, not just return size.
* Success check: Later comparable windows produce return inside the intended decision/trade window more consistently.

**Forbidden phrasing:**

* move faster
* rotate faster
* just trade sooner
* that tower counted
* late value is the same as a trade

#### 4. use_trade_as_behind_tool

**Focus label:** Use trade as a controlled behind-state tool

**Meaning:**
The lesson is that when the contest is weak because the team is behind, a real trade can be part of controlled stabilization rather than a generic excuse for giving objectives.

**Allowed trigger shapes:**

* trade_while_behind_positive
* behind-state context is present
* objective loss paired with meaningful return
* trade clearly helps reduce bleed / preserve future options
* play_behind is relevant context, but the trade itself is the best surfaced lesson

**Blocked / disallowed trigger shapes:**

* game is not meaningfully behind
* no meaningful return exists
* weak/small return only
* play_behind is clearly stronger as the surfaced explanation
* trade value is too ambiguous

**Suppression / stronger-owner notes:**

* suppress to play_behind if the wider stabilization story is more useful than the specific trade
* suppress to no-call if behind-state or trade value is too weak
* do not use this to justify all no-contest windows while behind

**Low confidence wording:**

* Title: Possible stabilizing trade while behind
* Diagnosis: The lost objective may have been partly offset by measurable return while playing from a weaker state.
* Hypothesis: The useful question is whether the return actually reduced bleed rather than merely existing.
* Focus: When the contest is weak while behind, judge the window by whether the trade preserves future options or map value.
* Success check: Later behind-state objective losses are more often paired with clearly measurable return.

**Medium confidence wording:**

* Title: The trade helped stabilize a behind state
* Diagnosis: While behind, the objective loss was paired with enough measurable return to count as a stabilizing trade.
* Hypothesis: The review target is using trade as controlled stabilization, not as a generic excuse for giving objectives.
* Focus: In weak contests while behind, look for return that actually slows bleed or preserves the next windows.
* Success check: Comparable behind-state windows produce meaningful return more often instead of pure concession.

**High confidence wording:**

* Title: Repeatedly using trades to reduce bleed while behind
* Diagnosis: Across comparable games, some behind-state objective losses are being converted into measurable return that helps stabilize the map.
* Hypothesis: This is a recurring positive stabilization pattern, not just one lucky trade.
* Focus: Keep judging behind-state concessions by whether they preserve value and future windows, not by whether the objective was simply lost.
* Success check: Behind-state trade windows continue producing meaningful return and fewer pure concessions.

**Forbidden phrasing:**

* just give objectives when behind
* always trade when behind
* this made being behind okay
* good macro because you were behind

### Cross-Focus Selection Rules for objective_trade

Use these priority rules when multiple objective_trade shapes are present:

1. validate_real_trade_value wins when the main useful lesson is that the return was actually real and strong enough to count as a trade.
2. stop_overcrediting_small_returns wins when the review value is learning that weak or tiny return should not be treated as a real trade.
3. create_trade_before_conceding wins when timing is the main differentiator between a real trade and a fake/late one.
4. use_trade_as_behind_tool wins when behind-state stabilization is central and the trade is clearly meaningful.

objective_trade should not own no-return or failed-concession windows in V1.

When no meaningful return exists, the focus should route elsewhere or no-call.

objective_trade may suppress blame from objective_setup or side_rotation, but should not become a generic “macro correctness” card.

### objective_trade Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are grounded in:

* major objective loss windows
* timing-bounded return
* measurable structure/objective value
* conservative handling of behind-state stabilization
* explicit rejection of weak / late / farm-only / plate-only pseudo-trades

#### V1-unsafe advice to avoid

Do not add anything like:

* correct macro
* worth it
* free trade
* just take towers instead
* always trade when you can’t contest
* any return means it was fine

Those are too absolute, too generic, or too overconfident.

### objective_trade Status

* objective_trade draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation

## Concept: play_behind

### Concept Intent

play_behind owns when the primary explanation is about what happened after a confirmed behind state, not about what originally caused the deficit.

This concept is about:

* reducing bleed
* preserving options
* finding acceptable return windows
* stabilizing the game state enough to stay playable

It must not collapse into:

* you don’t know how to play from behind
* bad macro while behind
* just stop dying
* you should never contest while behind
* the game was doomed anyway

The focus should vary depending on whether the behind state led to:

* continued bleed
* partial stabilization
* meaningful trade while behind
* failure to recover the next playable window

It should also stay honest about what it does not know:

* exact team communication
* exact correct map assignment
* hidden cooldown or mana state
* whether a specific behind-state choice was theoretically optimal
* whether a failed recovery came from mechanics, routing, or comp limitations unless stronger evidence exists

### V1 Focus IDs

#### 1. reduce_bleed_after_deficit

**Focus label:** Reduce bleed after the game turns against you

**Meaning:**
The issue is not the original deficit by itself. The issue is that once behind, the next windows kept leaking value instead of stabilizing.

**Allowed trigger shapes:**

* play_behind owns via behind_bleed_continued
* confirmed behind-state window exists
* repeated punish deaths / no-return losses follow the deficit
* later windows worsen instead of stabilizing
* player-linked negative contribution is present where required

**Blocked / disallowed trigger shapes:**

* only the initial cause of the deficit is visible
* no later windows exist
* behind state is too small / unclear
* death_timing is clearly the stronger owner because the whole story is repeated punish deaths
* objective_setup is clearly stronger because one objective window dominates the review
* the state is already too collapsed to support a useful player-linked lesson

**Suppression / stronger-owner notes:**

* suppress to death_timing if repeated punish deaths are the clearer surfaced lesson
* suppress to early_economy / lane_stability if only the initial losing state is visible
* suppress to no-call if behind-state evidence is weak or later windows are too sparse

**Low confidence wording:**

* Title: Possible continued bleed after the deficit
* Diagnosis: Once the game turned against you, later windows may have continued leaking value instead of stabilizing.
* Hypothesis: The useful review target may be what happened after the deficit, not only how the deficit started.
* Focus: After falling behind, review whether the next window reduced damage or kept widening the state against you.
* Success check: Later comparable behind-state games show fewer follow-up losses or punish deaths after the first confirmed deficit.

**Medium confidence wording:**

* Title: The behind state kept bleeding into later windows
* Diagnosis: After the deficit formed, the next windows did not stabilize and continued losing value.
* Hypothesis: The main issue is not simply being behind; it is that the game state kept worsening afterward.
* Focus: When behind, make the next window about stopping further bleed before trying to force a full recovery.
* Success check: Comparable behind-state games show fewer repeated punish/no-return windows after the first confirmed deficit.

**High confidence wording:**

* Title: Repeated behind-state bleed pattern
* Diagnosis: Across comparable games, once you fall behind, the next windows too often continue leaking value instead of stabilizing.
* Hypothesis: This is a recurring post-deficit management issue, not just one bad early game.
* Focus: Treat the first windows after a confirmed deficit as stabilization windows and judge success by whether the bleed slows.
* Success check: The rate of repeated behind-state bleed windows drops across later comparable games.

**Forbidden phrasing:**

* you don’t know how to play from behind
* you panic when behind
* just stop inting
* the game was doomed
* bad macro while behind

#### 2. find_one_clean_return_window

**Focus label:** Find one clean return window while behind

**Meaning:**
The review target is not instantly equalizing the whole game. It is finding a measurable return window that reduces pressure or preserves future options while behind.

**Allowed trigger shapes:**

* behind-state exists
* no clean return appeared in later windows
* or a meaningful return did appear and should be treated as the positive review target
* objective trade / tower return / meaningful map value is the key stabilization lever
* objective_trade may tag the return, but the broader lesson is behind-state recovery

**Blocked / disallowed trigger shapes:**

* no meaningful behind state
* return is too tiny / delayed / ambiguous
* objective_trade is clearly the better surfaced concept because the trade itself is the whole lesson
* player-linked negative contribution is stronger than the missing-return theme

**Suppression / stronger-owner notes:**

* suppress to objective_trade if the real surfaced lesson is trade quality itself
* suppress to no-call if no return can be measured honestly
* suppress to death_timing if repeated punish windows swamp the value-return lesson

**Low confidence wording:**

* Title: Possible missed return window while behind
* Diagnosis: After falling behind, the match may not have produced a clear enough return window to reduce pressure.
* Hypothesis: The useful review target may be finding one measurable return rather than trying to fix the whole game state at once.
* Focus: When behind, review whether the next playable window created real value back or only delayed the loss.
* Success check: Later behind-state games show at least one clearer structure, objective, or map-value return after the deficit.

**Medium confidence wording:**

* Title: The behind state needed a cleaner return window
* Diagnosis: Once behind, the next windows did not create enough measurable value to reduce pressure or preserve future options.
* Hypothesis: The main lesson is not “play perfect from behind”; it is to find one cleaner return window.
* Focus: In a behind state, judge the next window by whether it creates real value back instead of only absorbing more loss.
* Success check: Comparable behind-state games more often produce a measurable return window before the next major collapse.

**High confidence wording:**

* Title: Repeated lack of return while behind
* Diagnosis: Across comparable games, behind-state windows too often fail to generate a measurable return before the next loss.
* Hypothesis: This is a recurring difficulty in creating stabilizing return windows, not just one impossible game.
* Focus: Treat “find one clean return window” as the next-game target whenever the game falls behind early.
* Success check: Later comparable behind-state games show more clean return windows and fewer pure concessions.

**Forbidden phrasing:**

* just catch up
* just stall
* never contest while behind
* you need to make a hero play
* get back in the game somehow

#### 3. stabilize_the_next_window

**Focus label:** Stabilize the next window before trying to recover fully

**Meaning:**
The issue is not whether the player eventually came back. The issue is whether the very next meaningful window after the deficit became more stable or stayed broken.

This is the anti-“full comeback or failure” focus.

**Allowed trigger shapes:**

* confirmed behind-state window exists
* later checkpoint / objective / fight window shows whether the state stabilized or worsened
* persistence vs stabilization is the most useful lesson
* play_behind owns because the post-deficit window matters more than the original cause

**Blocked / disallowed trigger shapes:**

* no later stable window exists
* recover_the_second_window under early_economy is clearly stronger because the issue is mainly checkpoint recovery
* the entire later state is already better owned by lead_conversion or another broader concept
* later windows are too noisy to classify

**Suppression / stronger-owner notes:**

* suppress to early_economy if the recovery problem is still primarily a checkpoint-economy story
* suppress to no-call if there is not enough later-window structure
* suppress to objective_setup if one later objective window is clearly the dominant lesson

**Low confidence wording:**

* Title: Check the next window after falling behind
* Diagnosis: After the deficit formed, it is not yet clear whether the next meaningful window stabilized the game or kept it unstable.
* Hypothesis: The more useful review target may be the next playable window, not the entire comeback story.
* Focus: After falling behind, inspect whether the very next meaningful window became more stable or immediately worsened.
* Success check: Later comparable behind-state games show a cleaner next window after the deficit rather than immediate continued loss.

**Medium confidence wording:**

* Title: The next window after the deficit stayed unstable
* Diagnosis: After the game turned against you, the next meaningful window did not stabilize the state.
* Hypothesis: The review target is the first recovery opportunity after the deficit, not the whole game.
* Focus: Make the next playable window after the deficit more stable before trying to fully recover the map.
* Success check: Comparable behind-state games show more stable first recovery windows after the initial deficit.

**High confidence wording:**

* Title: Repeated unstable follow-up window after deficits
* Diagnosis: Across comparable games, the first meaningful window after a behind state is often staying unstable instead of becoming recoverable.
* Hypothesis: This is a recurring post-deficit transition issue, not just one failed comeback.
* Focus: Treat the first window after a confirmed deficit as the key stabilization target before chasing bigger recovery goals.
* Success check: Later comparable games show a more stable first window after falling behind.

**Forbidden phrasing:**

* just recover faster
* don’t fall behind
* you never come back
* bad mentality after falling behind
* you need to outplay to recover

#### 4. use_trade_to_preserve_options

**Focus label:** Use trades to preserve options while behind

**Meaning:**
The focus is not only about reducing loss. It is about using measurable return to keep future windows playable while behind.

This is the more controlled, positive side of playing from behind.

**Allowed trigger shapes:**

* behind-state exists
* meaningful trade while behind is present
* the trade helps preserve future options / map value / next window stability
* play_behind owns because the broader lesson is deficit-state management, even if objective_trade tags the sequence

**Blocked / disallowed trigger shapes:**

* no meaningful return exists
* weak / tiny / ambiguous return
* objective_trade is clearly the stronger surfaced explanation
* the trade did not really preserve future windows

**Suppression / stronger-owner notes:**

* suppress to objective_trade if the trade itself is the main surfaced lesson
* suppress to no-call if “preserving options” would be too speculative
* suppress to focus_adherence later if this is really about repeated successful behavior after a prior review target

**Low confidence wording:**

* Title: Possible trade that preserved future options
* Diagnosis: A measurable return may have helped keep the game more playable after the deficit.
* Hypothesis: The review value may be in how the trade affected future options, not only in whether the objective was lost.
* Focus: When behind, review whether a trade actually kept the next map window playable instead of only softening the scoreboard.
* Success check: Later behind-state games show more measurable return that leads into playable next windows.

**Medium confidence wording:**

* Title: The trade helped preserve the next options
* Diagnosis: While behind, a measurable trade reduced pressure enough to keep later windows more playable.
* Hypothesis: The lesson is not simply “trade more,” but “use trades to preserve future options when contest is weak.”
* Focus: In a behind state, prefer returns that keep the next map window alive rather than just shrinking the immediate loss.
* Success check: Comparable behind-state games show more trades that preserve later playable windows.

**High confidence wording:**

* Title: Repeatedly preserving options through behind-state trades
* Diagnosis: Across comparable games, meaningful trades while behind are helping keep the next windows playable often enough to matter.
* Hypothesis: This is a repeat positive stabilization pattern, not just one lucky exchange.
* Focus: Keep evaluating behind-state trades by whether they preserve future map options, not just by immediate gold or structure count.
* Success check: Later comparable behind-state games continue showing trades that preserve playable next windows instead of pure concessions.

**Forbidden phrasing:**

* always trade when behind
* just give and take something else
* losing the objective was fine
* this made the deficit okay
* good macro because behind

### Cross-Focus Selection Rules for play_behind

Use these priority rules when multiple play_behind shapes are present:

1. reduce_bleed_after_deficit wins when repeated loss after the deficit is the clearest lesson.
2. find_one_clean_return_window wins when the main issue is the absence of measurable return windows.
3. stabilize_the_next_window wins when the most useful lesson is the immediate post-deficit transition.
4. use_trade_to_preserve_options wins when a meaningful trade clearly preserved later playable windows and that is the most useful surfaced lesson.

Do not let play_behind become a generic “you are bad from behind” concept.

When only the initial cause is visible, route to the stronger initial-state concept.

When the real lesson is the trade itself, objective_trade may be the better surfaced concept.

When repeated punish deaths dominate, death_timing may be the better surfaced concept.

### play_behind Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are grounded in:

* confirmed behind-state windows
* measurable later bleed or stabilization
* meaningful trade while behind
* later-window recovery / preservation logic
* conservative, non-moralized wording

#### V1-unsafe advice to avoid

Do not add anything like:

* don’t fall behind
* just stop dying
* your behind play is bad
* you don’t know how to play from behind
* the game was doomed
* you should always give objectives while behind

Those are too generic, too blamey, or too absolute.

### play_behind Status

* play_behind draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation

## Concept: lane_stability

### Concept Intent

lane_stability owns when the strongest supported explanation is relative lane/head-to-head state against the most likely direct counterpart.

It is not a generic “early game bad” concept. It is not a generic “you lost lane” button. It is not a one-game matchup blame concept.

This concept should cover:

* whether lane stayed playable against the likely counterpart
* whether the first setback widened into a collapse
* whether the lane deficit persisted or recovered
* whether the lane-relative state, not just general economy, is the important lesson

It must not collapse into:

* you lost lane
* matchup diff
* jungle diff
* just lane better
* hands diff
* farm better in lane

It should also stay honest about what it does not know:

* exact wave-state details
* exact trade mechanics
* exact assigned positions
* exact jungle hover/pathing unless stronger explicit jungle evidence exists
* one-game matchup conclusions

It should only be strong when likely counterpart pairing is reliable enough.

### V1 Focus IDs

#### 1. stabilize_after_first_swing

**Focus label:** Stabilize the lane after the first swing

**Meaning:**
The lane did not necessarily start doomed. The key problem is that once the first meaningful setback happened, the lane state became much harder to hold.

**Allowed trigger shapes:**

* lane_stability owns through first meaningful lane checkpoint gap that widens afterward
* first_death_lane_collapse is present but death_timing is not the stronger owner
* lane deficit grows from first setback into bigger 10/15-minute gap
* the useful lesson is how the lane destabilized after the first swing

**Blocked / disallowed trigger shapes:**

* first major swing is clearly better owned by death_timing
* explicit jungle-linked punish is stronger (jungle_pressure later)
* likely counterpart pairing is weak
* the lane was already hard-losing before any identifiable swing
* weakside/tradeoff evidence strongly explains the resource loss

**Suppression / stronger-owner notes:**

* suppress to death_timing when the punish event itself is the cleaner review target
* suppress to jungle_pressure later if explicit jungle-linked punish is central
* suppress to no-call if pairing is too ambiguous

**Low confidence wording:**

* Title: Possible lane destabilization after the first setback
* Diagnosis: The lane may have become much harder to hold after the first meaningful swing, but the exact owner is still not fully clean.
* Hypothesis: The review target may be what happened after the first setback, not the matchup in general.
* Focus: Track whether the lane remains playable after the first swing instead of judging the whole lane from the final deficit alone.
* Success check: Later comparable lanes show smaller widening after the first meaningful setback.

**Medium confidence wording:**

* Title: The lane slipped after the first swing
* Diagnosis: The lane state worsened after the first real setback instead of stabilizing.
* Hypothesis: The problem looks more like failure to stabilize the lane after the first swing than a generic matchup loss.
* Focus: Make the first setback the review point and aim to keep the lane playable afterward.
* Success check: Comparable future lanes show less widening after the first swing and cleaner 10/15-minute recovery.

**High confidence wording:**

* Title: Repeated lane collapse after the first swing
* Diagnosis: Across comparable games, the lane repeatedly becomes much less stable after the first meaningful setback.
* Hypothesis: This is a recurring lane-stability problem, not just one hard lane.
* Focus: Treat the first swing as the key review point and judge success by whether the lane remains playable after it.
* Success check: The rate of lane collapse after first setback drops across later comparable lanes.

**Forbidden phrasing:**

* you lost lane
* hands diff
* matchup diff
* just lane better
* you got outplayed

#### 2. hold_lane_even_longer

**Focus label:** Hold the lane even for longer

**Meaning:**
The lane issue is not necessarily collapse after a mistake. The issue is that the player is falling behind too early relative to the likely counterpart and needs a longer stable-even phase.

**Allowed trigger shapes:**

* lane_checkpoint_deficit
* lane_opponent_checkpoint_gap
* clean likely counterpart pairing
* lane-relative gap appears early and meaningfully
* no strong death-led or jungle-led story dominates

**Blocked / disallowed trigger shapes:**

* pairing is weak or bot-lane ambiguity is too high
* jungle-linked punish is stronger
* death-timing chain is stronger
* the broader issue is only global early economy with no trustworthy counterpart framing
* matchup context is too shallow to say anything useful beyond lane-relative stability

**Suppression / stronger-owner notes:**

* suppress to early_economy if only global checkpoint weakness is trustworthy
* suppress to death_timing when the lane-relative gap is mostly downstream of one punish death
* suppress to no-call when likely counterpart pairing is too weak

**Low confidence wording:**

* Title: Possible early lane gap
* Diagnosis: You may be losing lane-relative ground earlier than your stable lanes usually do.
* Hypothesis: The useful review target may be how long the lane stays even before a gap appears.
* Focus: Track how long the lane remains stable and even before the first meaningful checkpoint gap opens.
* Success check: Later comparable lanes hold closer to even for longer before the first gap appears.

**Medium confidence wording:**

* Title: The lane is drifting behind too early
* Diagnosis: Relative to the most likely counterpart, the lane is falling behind earlier than it needs to.
* Hypothesis: The issue looks like early lane-state stability, not just a generic economy problem.
* Focus: Extend the stable-even phase of lane before the first meaningful checkpoint gap opens.
* Success check: Comparable future lanes stay closer at the first checkpoint and widen less by the next one.

**High confidence wording:**

* Title: Repeated early lane-gap pattern
* Diagnosis: Across comparable games, the lane is repeatedly falling behind the likely counterpart earlier than your stable lanes do.
* Hypothesis: This is a recurring lane-stability issue in the first lane window, not just one awkward matchup.
* Focus: Use the first lane checkpoint as the review target and aim to hold the lane even longer before the first real deficit appears.
* Success check: The early lane-gap rate drops across later comparable games.

**Forbidden phrasing:**

* lane better
* stop losing lane
* bad matchup
* your lane is weak
* play safer in lane

#### 3. recover_lane_after_deficit

**Focus label:** Recover lane state after an early deficit

**Meaning:**
The useful lesson is not just that the lane went behind. It is whether the lane state recovered or stayed broken after the early loss.

This is the lane-relative counterpart to the broader economy “second window” idea.

**Allowed trigger shapes:**

* lane_deficit_persisted
* lane_deficit_recovered
* later lane-relative checkpoint shows whether deficit narrowed or stayed wide
* likely counterpart pairing is reliable enough
* persistence vs recovery is more useful than initial gap alone

**Blocked / disallowed trigger shapes:**

* no later checkpoint exists
* pairing is too weak
* play-behind / broader deficit-state management is clearly stronger
* lane-relative recovery cannot be separated from general economy recovery

**Suppression / stronger-owner notes:**

* suppress to play_behind if the lane is no longer the main frame and the game is already a behind-state management problem
* suppress to early_economy if only general checkpoint recovery is trustworthy
* suppress to no-call when counterpart-relative recovery cannot be defended cleanly

**Low confidence wording:**

* Title: Check whether the lane recovered after the early deficit
* Diagnosis: The early lane gap may matter less if the lane later recovered, but the recovery pattern is not fully clear yet.
* Hypothesis: The useful review target may be whether the lane stayed broken or became playable again.
* Focus: After an early lane deficit, inspect whether the next lane-relevant window narrowed the gap or kept it open.
* Success check: Later comparable lanes show clearer narrowing after early deficits.

**Medium confidence wording:**

* Title: The lane did not recover after the first deficit
* Diagnosis: The lane-relative gap stayed open instead of narrowing after the early loss.
* Hypothesis: The main issue is not just the first lane deficit, but that the lane did not recover afterward.
* Focus: After the lane first slips, use the next lane-relevant window as the recovery target instead of accepting the deficit as permanent.
* Success check: Comparable future lanes show more narrowing after an early deficit.

**High confidence wording:**

* Title: Repeated failure to recover lane state
* Diagnosis: Across comparable games, early lane deficits are repeatedly staying open rather than becoming playable again.
* Hypothesis: This is a recurring lane recovery issue, not just one bad early lane.
* Focus: Treat the next lane-relevant checkpoint after an early deficit as the review target and judge whether the gap narrows meaningfully.
* Success check: Repeat lane deficits recover more often across later comparable games.

**Forbidden phrasing:**

* you never recover lane
* lane was doomed
* you always lose lane from here
* just stop falling behind

#### 4. separate_lane_problem_from_general_econ

**Focus label:** Separate the lane problem from the broader economy problem

**Meaning:**
The lesson is that the lane-relative issue needs to be isolated from broad checkpoint/resource explanations. This focus helps stop the review from flattening everything into generic early economy advice.

This is a “diagnostic discipline” focus, but still usable as a player-facing review target.

**Allowed trigger shapes:**

* lane_stability owns with reliable pairing
* broad early-economy signals coexist
* lane-relative evidence is clearly meaningful enough that the review should not default to a generic economy frame
* the useful lesson is that the lane matchup/state itself needs to be read separately from the scoreboard

**Blocked / disallowed trigger shapes:**

* pairing is weak
* only global early-economy weakness is reliable
* death-timing or jungle-pressure fully explains the lane gap
* this would become one-game matchup blame

**Suppression / stronger-owner notes:**

* suppress to early_economy if the lane-relative explanation is not actually stronger
* suppress to draft_matchup later only if repeated matchup-class history clearly dominates
* suppress to no-call if counterpart inference is too weak

**Low confidence wording:**

* Title: Lane issue may be more specific than the scoreboard
* Diagnosis: The lane may have its own head-to-head problem, but the evidence is not yet strong enough to separate it cleanly from the broader early economy dip.
* Hypothesis: The useful review target may be lane-relative stability rather than generic early economy.
* Focus: Check whether the next comparable game shows the same lane-relative gap even when the overall economy line looks different.
* Success check: Later comparable games confirm whether the lane-relative gap repeats independently of broader early economy variance.

**Medium confidence wording:**

* Title: This looks more lane-specific than economy-wide
* Diagnosis: The lane-relative gap is strong enough that the review should not flatten it into a generic early-economy story.
* Hypothesis: The issue is better understood as lane/head-to-head instability than as raw resource output alone.
* Focus: Review the lane as a direct relative state problem rather than only through final checkpoint deficits.
* Success check: Comparable future games show smaller lane-relative gaps even when overall economy still varies.

**High confidence wording:**

* Title: Repeated lane-specific instability beyond raw economy
* Diagnosis: Across comparable games, the lane-relative gap keeps appearing strongly enough that it should be treated separately from the broader economy line.
* Hypothesis: This is a recurring lane-specific problem, not just a general early resource issue.
* Focus: Make the lane-relative gap the review target and judge progress by whether the direct counterpart gap narrows.
* Success check: Repeat lane-relative deficits drop even when broader early economy variance still exists.

**Forbidden phrasing:**

* it’s just lane diff
* this matchup beats you
* your lane is bad
* you can’t play lane
* your lane always loses

### Cross-Focus Selection Rules for lane_stability

Use these priority rules when multiple lane_stability shapes are present:

1. stabilize_after_first_swing wins when the lane clearly worsens after the first meaningful setback.
2. hold_lane_even_longer wins when the most useful lesson is the early lane-relative gap itself.
3. recover_lane_after_deficit wins when persistence vs recovery is the more useful review target.
4. separate_lane_problem_from_general_econ wins when the review needs to keep a lane-relative explanation from collapsing into a generic economy frame.

Do not let lane_stability become one-game matchup blame.

When likely counterpart pairing is weak, suppress or no-call.

When early death or explicit jungle-linked punish is clearly stronger, route to the stronger owner instead.

When only the broad checkpoint line is trustworthy, early_economy remains the better surfaced concept.

### lane_stability Implementation Notes

#### V1-safe focuses

These four are safe enough for V1 because they are grounded in:

* likely counterpart-relative checkpoint gaps
* lane persistence vs recovery
* conservative pairing requirements
* suppression of weakside / tradeoff / ambiguous-pairing cases
* rejection of one-game matchup blame

#### V1-unsafe advice to avoid

Do not add anything like:

* you lost lane
* matchup diff
* hands diff
* jungle diff
* your lane was doomed
* just lane better

Those are too blamey, too absolute, or too weakly supported by current V1 evidence.

### lane_stability Status

* lane_stability draft complete
* reviewed for catalog design
* not yet implemented in focus catalog code
* not yet wired into review aggregation
