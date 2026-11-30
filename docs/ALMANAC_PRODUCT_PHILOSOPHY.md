# Almanac — Product and design philosophy

Status: Founder-approved guiding principle · 2026-11-30

## North star

**Make learning feel like an experience worth returning to, not an obligation to complete.**

Almanac should make the pursuit of knowledge feel beautiful. Its purpose is not merely to distribute learning materials, but to help people genuinely enjoy becoming more knowledgeable. Beauty must serve understanding, agency and meaningful progress.

## Five experience tests

Every new or materially changed learner-facing experience must be assessed against these questions:

1. **Inviting:** Does it make someone want to begin?
2. **Intuitive:** Does the learner instinctively know what to do next?
3. **Rewarding:** Does it create a genuine sense of understanding and progress?
4. **Personal:** Does it feel designed around the individual?
5. **Memorable:** Is there something distinctive enough to make the learner want to return?

These are qualitative release-review criteria, not fabricated numerical scores. Record concrete evidence, unresolved shortcomings and proposed improvements.

## Application

- Product design: favor generous space, intentional hierarchy, clear primary actions, accessible typography, and coherent but distinctive visual character. Use illustration where it communicates or welcomes; remove decoration that competes with learning.
- Learning design: prioritize accurate, well-structured explanations, active recall, meaningful practice, helpful feedback and visible mastery. Measure learning outcomes, not just consumption.
- Media: design each of the eight canonical study formats for its distinct strengths, with a consistent underlying curriculum.
- Personalization: adapt to learner goals, time, preferences and evidence of understanding; retain learner choice and control.
- Engagement: earn return visits through genuine usefulness, curiosity and progress. Avoid manipulative streaks, artificial urgency, addictive mechanics and misleading rewards.
- Communication: show the value of learning clearly and credibly rather than overpromising.

## Learner agency and a coherent multimedia curriculum

**Personalization without fragmentation. Freedom without confusion.**

Almanac gives learners control over how they learn while retaining responsibility for the educational quality of what they receive. One coherent curriculum, many distinct ways to experience knowledge. Each medium deserves its own purpose-built experience rather than being forced into a single interface.

### Canonical study formats

The founder-supplied Studio reference (2026-11-30) establishes eight planned study formats:

| Format | Educational role |
| --- | --- |
| Audio Overview | Listen to explanations and discussion; provide transcripts where possible. |
| Video Overview | See concepts explained through visual storytelling and demonstrations. |
| Slide deck | Work through structured presentations and revision sequences. |
| Mind Map | Explore relationships, hierarchies and connections between concepts. |
| Reports | Read structured study notes, guides, summaries and explanatory reports. |
| Flashcards | Retrieve knowledge through active recall and review. |
| Quiz | Apply knowledge, identify gaps and receive explanatory feedback. |
| Infographic | Understand relationships and key facts through concise visual synthesis. |

Public-facing terminology may be adapted for clarity, but all eight formats must be represented in product architecture, content planning, discovery, package customization and experience-design coverage. Study notes are a Reports subtype, not an additional mandatory format. These are intended offerings, not proof that each format is currently available in production.

### Almanac-facing vocabulary (design proposal)

Do not copy the names or presentation of the upstream production tools into the learner-facing product. Use language that describes the learner's activity and the educational value. Keep the original eight-format mapping for production interoperability. The following names are candidates for design review, not final approved commercial terminology.

| Learning purpose | Almanac-facing label | Production format |
| --- | --- | --- |
| Understand | Study guides | Reports |
| Understand | Audio lessons | Audio Overview |
| Understand | Video lessons | Video Overview |
| Connect | Study slides | Slide deck |
| Connect | Concept maps | Mind Map |
| Connect | Visual summaries | Infographic |
| Practise | Recall cards | Flashcards |
| Practise | Practice sets | Quiz |

The homepage should demonstrate a connected learning experience using a concrete subject example, rather than simply listing media types. Discovery should distinguish curated collections from custom requests, without implying unverified availability.

### Self-service guardrails

- Begin with learner goals, course scope, timeline and available study time.
- Recommend a balanced mix based on learning outcomes and the nature of the material; never claim one preferred format is inherently optimal for a learner.
- Preserve choice; explain coverage gaps or trade-offs if a learner removes a recommended format.
- Show inclusions, scope, pricing and delivery expectations before commitment; avoid unverified claims.
- Maintain source fidelity, curriculum alignment, accessibility and quality review across formats. Do not substitute visual polish for academic accuracy.
- Distinguish ready-to-use resources from custom requests and planned or unavailable features.

## Review and iteration

For each design, content or product iteration, identify the learner's goal, the friction removed, the evidence of educational value, and the next meaningful action. Review accessibility and responsive behavior alongside visual quality. Where the five tests conflict, prioritize learning effectiveness, accessibility and learner agency over aesthetics or engagement metrics.

The reviewed initial mobile explorations are visual benchmarks, not a locked component system. Preserve their aura rather than copying their layouts. Continue exploring and validating with learners before production rollout.

Reference: [Almanac Figma explorations — Today, Recall, Explore and Practice](https://www.figma.com/design/fTd1PbNqXsKsaTkQc6Bl3C).
