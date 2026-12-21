# Âm thanh và giọng nói: Cinder Magma

Gửi nguyên file này cho Claude Duet, cùng cách làm như file của Ariael, Selina, Vexor, Richter, Yeti.
Bản này đã đối chiếu với code (`public/cinder-data.js`): đúng 47 tên tiếng mà chiêu đang gọi, kèm khung phát.

## FOR CLAUDE DUET: how to deliver

- ElevenLabs Sound Effects for every SFX, ElevenLabs Voice Design + Text to Speech for the voice.
- mp3, 44.1 kHz. The sound must start right away (no silence at the start), short natural tail, no music.
- ElevenLabs cannot make sounds shorter than 0.5 s: when the table says 0.5 s, make the shortest possible and keep the hit right at the start.
- File names exactly as listed: `cinder-<name>.mp3` (SFX, 47 files) and `cinder_pick.mp3`, `cinder_fin.mp3` (voice). One take per name, no duplicates.
- `lang` and `tat_am` in the code are silences: **do not make files for them**.
- 2D fantasy fighting game, punchy on phone speakers: every heavy impact needs a mid-range body, not only sub-bass.
- After both voice lines are made, delete the custom voice to free the slot.

## Character

Cinder is the blacksmith of the underworld: his axe is a hammer, the ground is his anvil, the opponent is hot steel. Heavy, slow, certain, in black armor with glowing lava seams. Lava is thick and sticky, cools from yellow to orange to dark red to black stone.
Sound palette: forged iron, anvil clangs, cracking basalt, thick bubbling magma, steam hiss, heavy armor plates. Dry and heavy, never shiny or magical-sparkly.

## Sound effects (`sprites/audio/cinder/`)

### Normal attack 1: Kéo Nham (drags the axe through the ground, sweeps up, lava sticks and cools to stone)

| File | Length | Frame | ElevenLabs prompt |
|---|---|---|---|
| cinder-luoi_cay.mp3 | 1.0 s | 4 | heavy iron axe blade dragged along rock, grinding scrape ploughing a furrow, leather grip creaking |
| cinder-buoc_giap.mp3 | 0.5 s | 6 | one heavy armored boot step on stone, metal plates clinking |
| cinder-hat_riu.mp3 | 0.7 s | 10, HIT | heavy axe swung upward into a body, deep iron clang with a thick lava splash |
| cinder-giu_vai.mp3 | 0.6 s | 15 | heavy axe set down on a steel shoulder plate, low metal clunk, then small cooling stones crackling |

### Normal attack 2: Bập Bênh Địa Tầng (stone seesaw launches the enemy, then a baseball-style swing)

| File | Length | Frame | ElevenLabs prompt |
|---|---|---|---|
| cinder-cam_can.mp3 | 0.8 s | 4 | iron axe butt slammed into rock, one hard knock, then stone cracking in a line moving away |
| cinder-vai_cang.mp3 | 0.5 s | 10 | armored warrior lifting his knee high, leather and steel plates straining, short creak |
| cinder-dap_phien.mp3 | 0.7 s | 12, HIT | boot stomping one end of a stone slab, heavy thud then the rock lever snapping upward |
| cinder-quet_ngang.mp3 | 0.7 s | 17, HIT | huge axe swung horizontally, deep whoosh ending in a bright iron impact and a burst of fire |
| cinder-sap_da.mp3 | 0.7 s | 19 | heavy stone slab falling back flat, rumble and gravel |
| cinder-nen_khit.mp3 | 0.5 s | 22 | boot stamping a stone slab flush with the ground, solid dull thud |

### Combo: Lò Rèn Đại Địa (heat, hammer three times, fold, pull lava strands, quench)

| File | Length | Frame | ElevenLabs prompt |
|---|---|---|---|
| cinder-lay_da.mp3 | 0.5 s | 4 | heavy armored warrior crouching low to charge, plates shifting, short grunt of breath |
| cinder-huc_vai.mp3 | 0.5 s | 5, HIT | armored shoulder charge slamming into a body, heavy metal thud |
| cinder-moc.mp3 | 0.5 s | 8, HIT | iron axe hook catching on a hip, sharp metal clack and pull |
| cinder-dat_de.mp3 | 1.0 s | 12, HIT | basalt columns pushing up from deep underground into an anvil, body slammed onto the stone, heavy rock crunch |
| cinder-bua_1.mp3 | 0.6 s | 16, HIT | blacksmith hammer striking glowing steel on an anvil, bright ringing clang |
| cinder-bua_2.mp3 | 0.7 s | 22, HIT | heavier blacksmith hammer strike on an anvil, deeper clang with stone cracking |
| cinder-bat_nhay.mp3 | 0.5 s | 26 | heavy armored warrior leaping into the air, cloth and metal whoosh |
| cinder-bua_3.mp3 | 1.0 s | 28, HIT | colossal hammer blow on an anvil from a jump, deepest clang of the three, anvil cracking, sparks showering |
| cinder-tom_ao.mp3 | 0.5 s | 31 | gauntlet grabbing thick cloth by the collar, fabric stretched tight |
| cinder-gap.mp3 | 0.8 s | 38, HIT | body thrown over a shoulder and slammed onto rock, airy whoosh then crash, stone shell breaking |
| cinder-gai.mp3 | 0.6 s | 41, HIT | axe blade sinking into a lump of thick molten lava, wet heavy squelch with sizzle |
| cinder-keo_dinh.mp3 | 2.0 s | 43 | thick molten lava stretched slowly like hot taffy, sticky gooey creaking, tension rising |
| cinder-gam.mp3 | 1.0 s | 48 | deep male warrior roar of effort, gravelly, short and heavy |
| cinder-dut_soi.mp3 | 0.5 s | 50 | thin cooled lava strands snapping, dry crisp crack |
| cinder-chem_don.mp3 | 0.8 s | 52, HIT | massive axe slash meeting a body flying in, deep boom with lava bursting outward in a ring |
| cinder-giam.mp3 | 0.6 s | 54, HIT | heavy boot stomping a body down into hot stone, crunch |
| cinder-toi_thep.mp3 | 1.8 s | 58, HIT | glowing steel plunged into water: huge violent steam hiss explosion, sizzling, fading |
| cinder-hoi_xi.mp3 | 1.5 s | 59 | steam hissing and slowly dying down |
| cinder-buoc_nang.mp3 | 0.8 s | 63 | two slow very heavy armored steps walking out of steam |
| cinder-tua_vai.mp3 | 0.5 s | 65 | axe shaft resting on a steel shoulder plate, soft metal touch |

### Finisher: Ngày Núi Lửa Thức Giấc (floor breaks, fall through the earth, magma lake, eruption, cleave the column)

| File | Length | Frame | ElevenLabs prompt |
|---|---|---|---|
| cinder-tim_1.mp3 | 0.6 s | 6 | very deep slow heartbeat thump from inside the earth, cavernous |
| cinder-tim_2.mp3 | 0.7 s | 10 | deeper, louder heartbeat of the earth, the ground shudders |
| cinder-vo_san.mp3 | 1.5 s | 21, HIT | the whole floor shattering under an axe blow, rock break spreading wide to both sides, rumble |
| cinder-gio_roi.mp3 | 2.0 s | 23 | low rushing wind while falling fast through a deep cavern, howling |
| cinder-xoay.mp3 | 0.6 s | 28, HIT | spinning axe slash in mid-air, whoosh and a heavy metal hit |
| cinder-tinh_the.mp3 | 0.8 s | 30 | large crystals clinking and chiming as they are brushed past |
| cinder-thuc_can.mp3 | 0.5 s | 32, HIT | axe shaft jabbed hard into a body, blunt heavy hit |
| cinder-dap_got.mp3 | 0.6 s | 36, HIT | heavy heel kick downward into a body, crunch and rock debris |
| cinder-cham_ho.mp3 | 0.8 s | 39 | heavy body dropping into a lake of thick magma, deep viscous splash |
| cinder-chim.mp3 | 1.2 s | 41 | sinking into thick magma, muffled and dull as if heard underwater, slow gloop and bubbling |
| cinder-troi_len.mp3 | 1.5 s | 45 | a body rising slowly out of a magma lake, thick lava pouring and dripping off heavily |
| cinder-khoa_can.mp3 | 1.0 s | 52 | giant iron valve being wrenched and locked, grinding metal |
| cinder-nen.mp3 | 1.0 s | 55 | volcanic pressure building underground, deep rumble rising fast |
| cinder-phun_trao.mp3 | 1.6 s | 56, HIT | volcanic eruption blasting a lava column upward, explosive roar, rocks flying |
| cinder-che_doi.mp3 | 1.6 s | 70, HIT | colossal axe cleaving a lava column top to bottom, huge impact then a long tearing crack |
| cinder-dap_dat.mp3 | 0.6 s | 71, HIT | heavy armored warrior landing on one knee, deep thud on stone, then silence |
| cinder-go_can.mp3 | 0.5 s | 77 | a single calm tap of an iron axe butt on stone, clear and resonant, in total silence |

## Voice

**ElevenLabs Voice Design description:**
> Large man in his 40s, Vietnamese, speaking Vietnamese with a deep northern accent. A blacksmith of the underworld: very deep bass voice, slow, heavy and calm, a little gravelly like smoke and embers, few words, absolute certainty. Never shouting, almost a low rumble.

| File | When | Line |
|---|---|---|
| cinder_pick.mp3 | picked in the lobby / training room | Đất là đe. Ngươi là thép. |
| cinder_fin.mp3 | finisher, frame 77: the last tap of the axe butt, the stone shell cracks | Nguội rồi. |

Both lines short and slow, under 2.5 s; "Nguội rồi." almost whispered.
