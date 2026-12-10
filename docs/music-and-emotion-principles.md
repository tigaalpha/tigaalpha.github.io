# Music, body and emotion — design principles (owner, 2026-12-10)

The owner's order: "learn how music therapists use music to steer the body and
emotions, and think on these principles whenever you build this app." This note
is what the research supports, what it does not, and the design rules that
follow. Checked by web search against abstracts and snippets only (no full
texts); items marked [BK] are background knowledge not re-verified.

## 1. What is established, suggestive, or myth

| Claim | Evidence | Key source |
|---|---|---|
| Faster tempo raises breathing rate and arousal; a silent pause lowers heart rate and blood pressure | Moderate (small effects) | Bernardi 2006 |
| The heart "locks" to the beat | Weak, close to myth | Koelsch & Jäncke 2015 |
| Music interventions reduce stress | Strong for a small-to-moderate effect (d = .38 physiological, .55 psychological, 104 RCTs) | de Witte 2020 |
| Relaxing music reliably lowers cortisol | Weak to mixed; the benefit seen was faster autonomic recovery | Thoma 2013 |
| Fast or loud music activates the sympathetic system | Moderate for arousal; noradrenaline evidence indirect | Chanda & Levitin 2013 |
| Dopamine in musical pleasure: caudate during ANTICIPATION, nucleus accumbens at the PEAK ("chills") | Strong in adults (PET + a causal drug study) | Salimpoor 2011; Ferreri 2019 |
| Active, synchronised music-making is associated with endorphin release | Moderate, indirect (pain-threshold proxy); passive listening showed no effect | Dunbar 2012; Tarr 2014 |
| Making music together raises oxytocin | Weak, contradictory | Keeler 2015; Bowling 2022 |
| Music raises serotonin | Weak; almost no direct human evidence | Chanda & Levitin 2013 |
| Sad music can be pleasurable | Strong as a phenomenon; the prolactin explanation was not supported | Sachs 2015; Ladinig 2021 |
| Familiarity increases engagement; pleasure peaks at INTERMEDIATE predictability | Moderate to strong | Pereira 2011; Gold 2019 |
| Moderate syncopation gives the most urge to move and pleasure (inverted U) | Moderate | Witek 2014 |
| Major = happy, minor = sad | Strong in Western-enculturated listeners; children use tempo by ~5 and mode by 6-8 | Dalla Bella 2001; Smit 2022 |
| Iso principle: match the listener's current state, then lead it | Clinical practice, few controlled tests | Starcke 2021 |
| Self-chosen music beats any prescribed genre | Moderate | Garza-Villarreal 2017 |
| People differ a lot (some feel little musical reward) | Strong | Mas-Herrero 2013 |
| "Music X boosts hormone Y" as a flat statement | Myth as stated: the evidence is "often weak or indirect" | Chanda & Levitin 2013 |

## 2. How music evokes emotion (BRECVEMA, Juslin 2013) → what to do

- Brainstem reflex (sudden/loud/dissonant startles): soft success and error sounds, no stingers.
- Rhythmic entrainment: a steady clear pulse; tempo is the main arousal dial.
- Evaluative conditioning: one consistent "well done" motif; never pair a sound with shame.
- Contagion: warm, voice-like timbres and expressive phrasing in the band.
- Visual imagery / episodic memory: scenes, "my songs", milestones the learner can replay.
- Musical expectancy (tension → prediction → resolution): builds that resolve; the pleasure is in the anticipation.
- Aesthetic judgment: the backing track has to sound good, because learners judge it.

## 3. Rules for this app (tempo ranges are design heuristics, not thresholds)

Backing tracks
1. Calm / focus: about 60-80 BPM, soft attacks, narrow dynamics, sparse texture.
2. Engaged practice: about 90-120 BPM. Energising peaks: about 120-140 BPM, briefly.
3. Tempo moves arousal more than key does: to calm a track, slow and thin it.
4. Groove: moderate syncopation over a clear downbeat.
5. Tension and release: 4-8 bar builds, a pre-cadence lift, a clear resolution on the learner's final note.
6. Use real silence; pauses are physiologically calming.
7. No sudden loudness jumps; cap dynamics (children on headphones).
8. Offer a choice of style: self-chosen music is the most reliable lever.
9. Familiar material plus small variations (intermediate predictability).

Session flow (iso principle)
10. Start at the learner's current energy, then move gradually.
11. Hardest / most exciting activity in the middle.
12. End on a slower piece with a resolved cadence and a calm result screen.

Reward timing
13. A short anticipatory build before a result is revealed; never stretched artificially.
14. Rewards tied to mastery (accuracy, improvement, completion). Varied presentation is fine; randomised payout is not.
15. Feedback within milliseconds on each note, and informative ("early" / "late").

Learning
16. Optimal challenge: adapt tempo and hand complexity so success is frequent but not guaranteed.
17. Autonomy (song, tempo, hands), competence (visible personal progress), relatedness — unmet, children quit music (Evans 2013, 2015).
18. Self-comparison before leaderboards for younger players.

Social
19. Playing in time WITH others is where the bonding evidence sits; active playing matters more than listening.
20. Co-operation by default, competition optional.

## 4. Guardrails

- No medical, therapeutic or hormone claims to users or in marketing ("raises dopamine", "lowers cortisol"). The app is not music therapy. Acceptable: "many people find slow music calming".
- The dopamine findings are about anticipation and pleasure in adults hearing music they love — not a licence to engineer craving. No loot-box randomness, no loss-framed streak pressure, no artificial cliff-hangers; natural stopping points and resolved endings.
- Children: volume limits, no shame-based feedback, respect for individual differences.
- Limits: most studies are small, adult, Western, short-term; hormone measures are noisy proxies; almost nothing is tested inside apps or with 8-12 year olds. Whether a change makes players feel more is decided by players, not by this note.

## 5. References

Bernardi, Porta & Sleight 2006, Heart 92:445 · Blood & Zatorre 2001, PNAS 98:11818 [BK] · Bowling et al. 2022 (group singing, oxytocin/cortisol) · Chanda & Levitin 2013, Trends Cogn Sci 17:179 · Dalla Bella et al. 2001, Cognition · de Witte et al. 2020, Health Psychol Rev 14:294 · Dunbar et al. 2012, Evol Psychol 10:688 · Evans 2015, Musicae Scientiae 19:65 · Evans, McPherson & Davidson 2013, Psychol Music 41:600 · Fancourt et al. 2016, PLoS ONE (group drumming) · Ferreri et al. 2019, PNAS 116:3793 · Garza-Villarreal et al. 2017 (music-induced analgesia, meta-analysis) · Gold et al. 2019, J Neurosci 39:9397 · Huron 2006, Sweet Anticipation [BK] · Juslin 2013, Phys Life Rev 10:235 · Keeler et al. 2015, Front Hum Neurosci · Koelsch 2014, Nat Rev Neurosci 15:170 [BK] · Koelsch & Jäncke 2015, Eur Heart J · Ladinig et al. 2021, Musicae Scientiae 25:429 · Mas-Herrero et al. 2013 · Pereira et al. 2011, PLoS ONE 6:e27241 · Sachs, Damasio & Habibi 2015, Front Hum Neurosci · Salimpoor et al. 2011, Nat Neurosci 14:257 · Smit et al. 2022, PLoS ONE · Starcke et al. 2021, IJERPH 18:12486 · Tarr, Launay & Dunbar 2014, Front Psychol · Thoma et al. 2013, PLoS ONE 8:e70156 · Witek et al. 2014, PLoS ONE 9:e94446
