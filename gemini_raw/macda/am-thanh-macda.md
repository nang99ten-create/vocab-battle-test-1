# Âm thanh và giọng nói: Mặc Dạ

Gửi nguyên file này cho Claude Duet, cùng cách làm như file của Cinder Magma.
Đã đối chiếu với code (`public/macda.js`): đúng 43 tên tiếng mà chiêu đang gọi, kèm thời điểm phát tính bằng giây từ lúc ra chiêu.

## FOR CLAUDE DUET: how to deliver

- ElevenLabs Sound Effects for every SFX, ElevenLabs Voice Design + Text to Speech for the voice.
- mp3, 44.1 kHz. The sound must start right away (no silence at the start), short natural tail, no music.
- ElevenLabs cannot make sounds shorter than 0.5 s: when the table says 0.5 s, make the shortest possible and keep the hit right at the start.
- File names exactly as listed: `macda-<name>.mp3` (SFX, 43 files) and `macda_pick.mp3`, `macda_fin.mp3` (voice). One take per name, no duplicates.
- 2D fantasy fighting game, punchy on phone speakers: every heavy impact needs a mid-range body, not only sub-bass.
- The animals must be easy to tell apart with eyes closed: cat = small and sharp, bats = many wings, wolf = bite, raven = feathers and croak, panther = weight.
- After both voice lines are made, delete the custom voice to free the slot.

## Character

Mặc Dạ is a blindfolded sorceress of the night. She never raises her voice and never runs: animals made of darkness do the hunting for her. A black cat sleeps on her shoulder.
Sound palette: soft silk, breath, smoke, real animal voices (cat, bat, wolf, raven, panther) darkened and close to the ear, deep night booms. No bright magic sparkles, no metal.

## Sound effects (`sprites/audio/macda/`)

### Normal attack 1: Ảnh Miêu (the black cat on her shoulder leaps through the enemy, comes back from behind, then a shadow claw bursts from the ground)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| macda-meo_len.mp3 | 0.5 s | 0.36 s | a cat crouching on fabric, tiny claws gripping cloth, a low short purr turning into tension |
| macda-meo_phong.mp3 | 0.5 s | 0.81 s | a cat launching itself, fast airy whoosh with a sharp little hiss |
| macda-meo_xuyen.mp3 | 0.6 s | 1.27 s, HIT | a shadow animal piercing through a body, quick claw rip with a dark airy thump |
| macda-khoi_mo.mp3 | 0.6 s | 2.1 s | a body dissolving into smoke, soft puff with a low breathy tail |
| macda-meo_vong.mp3 | 0.5 s | 2.3 s | fast shadow streaking past from right to left, whispery whoosh |
| macda-meo_cao.mp3 | 0.6 s | 2.99 s, HIT | three fast claw slashes upward, sharp cloth and flesh rip, angry cat snarl |
| macda-meo_ve.mp3 | 0.6 s | 3.6 s | smoke rushing back and settling on a shoulder, soft whoosh ending in a tiny purr |
| macda-bung_tay.mp3 | 0.5 s | 4.0 s | one crisp finger snap in a silent dark hall, slight echo |
| macda-dat_nut.mp3 | 0.6 s | 4.4 s | dry ground cracking open quickly under the feet, tension rising |
| macda-trao_dat.mp3 | 1.0 s | 4.56 s, HIT | a giant shadow claw bursting out of the ground and closing, deep earthy boom with a tearing rip |

### Normal attack 2: Dạ Dực (a bat swarm: scatters, circles back, gathers into the Bat Lord that smashes down)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| macda-doi_tu.mp3 | 0.6 s | 0.34 s | dozens of small bats waking up inside a wide sleeve, leathery flutter building quickly |
| macda-doi_tan.mp3 | 0.7 s | 0.8 s | a swarm of bats bursting out, dense wing flapping and faint high squeaks rushing forward |
| macda-doi_cat.mp3 | 0.6 s | 1.54 s, HIT | many leathery wings slicing a body one after another, fast series of small cuts |
| macda-doi_vong.mp3 | 0.6 s | 2.0 s | the bat swarm turning around in the air, whoosh curving back |
| macda-doi_lao.mp3 | 0.6 s | 2.8 s | one tight stream of bats diving fast, rising whistle of wings |
| macda-doi_hat.mp3 | 0.6 s | 3.1 s, HIT | a heavy flock slamming into a body and lifting it, thump with fluttering |
| macda-doi_gom.mp3 | 0.8 s | 3.5 s | hundreds of wings collapsing into one huge creature, sucking air, deep swelling flutter |
| macda-doi_chua.mp3 | 0.7 s | 4.6 s | a giant bat screech, dark and short, with one huge wing beat |
| macda-doi_bo.mp3 | 1.0 s | 5.07 s, HIT | a giant bat crashing down like a crescent blade, heavy boom with splintering air |

### Combo: Bách Thú Dạ Hành (the ground turns into night, then wolf, raven, panther, night thorns)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| macda-cau_dem.mp3 | 0.8 s | 0.7 s | a small dark orb forming in a palm, low humming whisper |
| macda-dat_den.mp3 | 1.2 s | 1.2 s | solid ground turning into thick black liquid shadow, low spreading rumble with distant animal breathing |
| macda-soi_gam.mp3 | 0.6 s | 2.4 s | two wolves growling and lunging at once, short and vicious |
| macda-soi_can.mp3 | 0.6 s | 2.8 s, HIT | wolf jaws snapping shut on armor and flesh, heavy bite crunch |
| macda-qua_keu.mp3 | 0.6 s | 3.8 s | a huge raven croak right before attacking, big feathers beating |
| macda-qua_quat.mp3 | 0.7 s | 4.51 s, HIT | a giant raven wing smashing a body down out of the air, whoosh into a hard thud |
| macda-bao_vo.mp3 | 0.6 s | 5.4 s | a black panther leaping, deep chest growl and heavy air whoosh |
| macda-bao_dap.mp3 | 0.8 s | 6.37 s, HIT | a big cat pouncing with full weight on a body on the ground, crushing thud with a roar |
| macda-nen_dem.mp3 | 0.6 s | 7.1 s | all sound sucked into one point, reverse whoosh, sudden short silence at the end |
| macda-gai_dem.mp3 | 1.2 s | 8.2 s, HIT | dozens of long black thorns bursting out of the ground at once, sharp stabbing cluster with a deep blast |

### Finisher: Vạn Thú Dạ Yến (she takes off her blindfold, night covers the arena, the Night Dragon rises, shoots three times, explodes)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| macda-thao_khan.mp3 | 1.2 s | 0.35 s | a silk blindfold being pulled off slowly, long soft cloth slide, a held breath |
| macda-phat_tay.mp3 | 0.6 s | 2.15 s | a wide sleeve sweeping, long elegant cloth whoosh |
| macda-man_den.mp3 | 1.2 s | 2.7 s | the lights of a whole hall going out, deep reverse swell then heavy silence |
| macda-suong_tran.mp3 | 2.0 s | 3.0 s | thick night fog pouring over the ground, low airy rush, faint howls and wings very far away |
| macda-rong_troi.mp3 | 2.0 s | 4.7 s | a colossal serpent dragon rising out of a dark vortex, deep rumble, scales sliding on scales |
| macda-rong_gam.mp3 | 1.8 s | 6.1 s | an ancient shadow dragon roar, huge, deep and layered, short echo |
| macda-rong_tu.mp3 | 0.5 s | 7.1 s | dark energy gathering in a dragon's throat, fast rising growl |
| macda-rong_ban_1.mp3 | 0.8 s | 7.50 s, HIT | a dragon spitting a dense ball of darkness that explodes on a body, punchy blast |
| macda-rong_tu_2.mp3 | 0.5 s | 8.3 s | the same throat charge, higher and more tense |
| macda-rong_ban_2.mp3 | 0.8 s | 8.76 s, HIT | a second, heavier dark blast hitting a body, stone cracking |
| macda-rong_nen.mp3 | 1.2 s | 9.0 s | a long charge before the last shot, air being sucked in, pressure rising to the limit |
| macda-rong_phun.mp3 | 1.0 s | 10.2 s | a dragon releasing a continuous beam of night, roaring stream |
| macda-no_dem.mp3 | 2.0 s | 10.87 s, HIT | an enormous explosion of darkness, first a split second of silence, then a wide deep boom with mid-range crunch |
| macda-rong_tan.mp3 | 2.0 s | 12.3 s | a giant dragon dissolving into feathers and mist, soft falling whispers, the night lifting |

## Voice

**ElevenLabs Voice Design description:**
> Woman in her 30s, Vietnamese, speaking Vietnamese with a northern accent. A sorceress of the night: low, velvety, close to the microphone, calm and slightly amused, with a cold edge. Slow, clear consonants, never shouting.

| File | When | Line |
|---|---|---|
| macda_pick.mp3 | picked in the lobby / training room | Đêm đói rồi. |
| macda_fin.mp3 | finisher, 4.9 s: the Night Dragon rises behind her | Dạ Long, ăn đi. |

Both lines under 2 s. "Đêm đói rồi." like a quiet warning; "Dạ Long, ăn đi." is a short order, firm on "ăn đi".

## Cho Claude Code: cách ghép

1. Chép các file `macda-*.mp3` vào `sprites/audio/macda/`, hai file giọng vào `sprites/audio/vo/`.
2. Thêm từng tên tiếng vào bảng `MD_FILES` trong `public/macda.js`, dạng `tên: 1`. Thêm `macda_pick`, `macda_fin` vào `VO_URL` trong `public/index.html`.
3. Không phải sửa thời điểm phát: chiêu đã gọi sẵn đúng tên. Tên nào chưa có file thì game dùng tiếng tạm.
4. File cần xóa trong game: không có. Xóa thư mục tải về và mọi bản trùng tên (`(1)`, `copy`) sau khi chép xong.
