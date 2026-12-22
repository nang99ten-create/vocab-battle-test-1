# Âm thanh và giọng nói: Volhaad

Gửi nguyên file này cho Claude Duet, cùng cách làm như file của Cinder Magma.
Đã đối chiếu với code (`public/volhaad.js`): đúng 45 tên tiếng mà chiêu đang gọi, kèm khung phát (12 khung một giây).

## FOR CLAUDE DUET: how to deliver

- ElevenLabs Sound Effects for every SFX, ElevenLabs Voice Design + Text to Speech for the voice.
- mp3, 44.1 kHz. The sound must start right away (no silence at the start), short natural tail, no music.
- ElevenLabs cannot make sounds shorter than 0.5 s: when the table says 0.5 s, make the shortest possible and keep the hit right at the start.
- File names exactly as listed: `volhaad-<name>.mp3` (SFX, 45 files) and `volhaad_pick.mp3`, `volhaad_fin.mp3` (voice). One take per name, no duplicates.
- 2D fantasy fighting game, punchy on phone speakers: every heavy impact needs a mid-range body, not only sub-bass.
- Cuts on the soul must sound hollow and ghostly, never bloody. HIT marks the frame where the enemy loses health; when it differs from the frame of the file, the sound starts at the file's frame.
- After both voice lines are made, delete the custom voice to free the slot.

## Character

Volhaad is the strongest villain: a crowned reaper who does not hurt the body, he pulls the soul out and strikes the soul. Unhurried, silent, absolute.
Sound palette: old iron chains, long scythe blade, dry bone, cold green ghost fire (airy, not crackling), dark water, distant human voices. Everything hollow, as if heard inside a tomb. No bright magic.

## Sound effects (`sprites/audio/volhaad/`)

### Normal attack 1: Móc Hồn (throws a hook, pulls the soul out of the body)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| volhaad-nem_moc.mp3 | 0.6 s | 3 | an iron hook on a chain thrown hard, fast spinning whoosh with rattling links |
| volhaad-moc_dinh.mp3 | 0.6 s | 6, HIT | an iron hook sinking into a body, metal bite with a hollow ghostly ring |
| volhaad-giat_hon.mp3 | 0.8 s | 8 | a soul being ripped halfway out of a chest, stretched breathy moan with chain tension |
| volhaad-vo_xich.mp3 | 0.5 s | 10 | ghost chain shattering into small pieces, brittle metal and glass |
| volhaad-thu_xich.mp3 | 0.6 s | 11 | a short chain reeled back quickly into a hand, links clicking to a stop |

### Normal attack 2: Lìa Xác (a ghost hand grabs the ankle, lifts the soul out, the scythe cuts the soul)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| volhaad-tay_ma.mp3 | 0.6 s | 3, HIT at 4 | a bony spectral hand bursting from the ground and closing on an ankle, dry crack and cold gasp |
| volhaad-nhac_hon.mp3 | 0.8 s | 5 | a soul lifted out of its body, airy rising wail, green flame flutter |
| volhaad-vung_xich.mp3 | 0.5 s | 7 | a long scythe swung wide, slow heavy blade whoosh |
| volhaad-chem_hon.mp3 | 0.7 s | 9, HIT at 8 | a scythe cutting through a ghost, clean blade slice followed by a hollow torn scream, no blood |
| volhaad-hon_ve.mp3 | 0.6 s | 11 | a soul snapping back into its body, reverse whoosh ending in a dull thud |

### Combo: Gặt Hồn (drags the scythe, pulls the whole soul out, reaps it four times, slams it back)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| volhaad-keo_le.mp3 | 1.2 s | 2 | a long scythe blade dragged slowly along stone, thin eerie scrape |
| volhaad-buoc_toi.mp3 | 0.6 s | 7 | two slow armored footsteps, a small lantern swinging on its chain |
| volhaad-cham_nguc.mp3 | 0.6 s | 11, HIT | an armored palm pressing hard on a chest, deep thump, heartbeat suddenly muffled |
| volhaad-rut_hon.mp3 | 0.8 s | 13 | a hand pulling threads of soul out of a body, stretched ghostly strings, rising tension |
| volhaad-hon_boc.mp3 | 1.0 s | 16 | a whole soul catching fire with green ghost flame, cold whoosh and a distant choir gasp |
| volhaad-lay_da_1.mp3 | 0.5 s | 20 | heavy scythe wind-up, cloth and armor turning |
| volhaad-chem_1.mp3 | 0.6 s | 22, HIT at 21 | wide horizontal scythe reap through a ghost, blade slice with hollow scream |
| volhaad-hat_len.mp3 | 0.7 s | 28, HIT at 27 | upward scythe hook lifting a ghost, slice rising in pitch |
| volhaad-lay_da_2.mp3 | 0.5 s | 32 | fast full-body spin with a long blade, deep circular whoosh |
| volhaad-xoay_chem.mp3 | 0.7 s | 34, HIT at 33 | spinning scythe cut, two overlapping slices and a ghostly wail |
| volhaad-nhac_xich.mp3 | 0.5 s | 38 | scythe raised overhead, chains tightening, a short held silence |
| volhaad-bo_doc.mp3 | 0.8 s | 40, HIT at 39 | vertical scythe chop splitting a ghost, heavy blade impact with stone crack |
| volhaad-nguc_sang.mp3 | 1.0 s | 46 | an open ribcage lighting up with green fire, low pulsing hum, many faint voices inside |
| volhaad-dap_hon.mp3 | 0.8 s | 51, HIT at 50 | a soul slammed down into its own body, ghostly boom and a body hitting the floor |
| volhaad-nhap_xac.mp3 | 0.6 s | 53 | breath returning violently to a body, sharp inhale, green embers dying |

### Finisher: Ngục Vạn Hồn (the lantern goes out, the river of the dead rises, the chained souls hold the enemy down, the ribcage closes and swallows)

| File | Length | Time | ElevenLabs prompt |
|---|---|---|---|
| volhaad-im_lang.mp3 | 0.8 s | 2 | a room going quiet, wind stopping, one last chain tick |
| volhaad-tat_den.mp3 | 0.6 s | 7 | a lantern flame snuffed out, tiny hiss, then darkness |
| volhaad-mo_mat.mp3 | 0.6 s | 8 | cold green eyes opening in the dark, short low sting made of breath and metal |
| volhaad-san_hoa.mp3 | 1.5 s | 13 | a stone floor turning into black water spreading outward, slow deep ripple |
| volhaad-song_am.mp3 | 2.0 s | 19 | an underground river of the dead flowing, dark water and very distant moaning |
| volhaad-phong_xich.mp3 | 0.8 s | 29 | six chains shooting out at once in different directions, fast metallic rush |
| volhaad-van_hon.mp3 | 1.5 s | 31 | many souls rising from water dragged by chains, layered whispers and groans |
| volhaad-tay_troi.mp3 | 0.6 s | 38 | dozens of wet hands breaking the water surface |
| volhaad-tay_ghi.mp3 | 0.8 s | 41, HIT at 40 | many dead hands grabbing a body and pulling, wet slaps and cloth stretching |
| volhaad-nuoc_khep.mp3 | 0.8 s | 44, HIT at 45 | heavy black water closing over a body, thick splash |
| volhaad-chim.mp3 | 1.2 s | 46 | sinking under dark water, sound becoming muffled, slow bubbles |
| volhaad-hon_ap.mp3 | 0.8 s | 52 | ghosts pressing in from all sides, whispers getting suddenly close |
| volhaad-suon_mo.mp3 | 1.0 s | 55 | giant rib bones creaking open like a gate, dry bone and old iron |
| volhaad-hon_gao.mp3 | 1.0 s | 57 | a crowd of trapped souls screaming together, short, cut off sharply |
| volhaad-suon_khoa.mp3 | 0.7 s | 61, HIT at 62 | huge ribs snapping shut around a body like a bear trap, bone crack with an iron lock |
| volhaad-hut_hon.mp3 | 1.0 s | 64, HIT at 66 | a soul sucked into a chest in one long inhale, rising airy vacuum |
| volhaad-suon_khep.mp3 | 0.6 s | 67 | the ribcage closing slowly, last bone clicking into place |
| volhaad-hoi_tho.mp3 | 0.8 s | 70 | one satisfied deep hollow breath out, cold |
| volhaad-den_sang.mp3 | 0.6 s | 75 | a lantern flame catching again, soft green whoosh and a tiny glass ring |
| volhaad-song_can.mp3 | 1.5 s | 82 | dark water draining away from a stone floor, quiet, ending in silence |

## Voice

**ElevenLabs Voice Design description:**
> Man in his 50s, Vietnamese, speaking Vietnamese with a northern accent. King of the dead: extremely deep, dry and hollow voice, slow, almost no emotion, like an echo from a stone tomb. Never shouting.

| File | When | Line |
|---|---|---|
| volhaad_pick.mp3 | picked in the lobby / training room | Hồn ngươi, ta giữ. |
| volhaad_fin.mp3 | finisher, frame 76: the lantern lights up again | Thêm một linh hồn. |

Both lines slow, under 2.5 s. "Thêm một linh hồn." is flat, like counting.

## Cho Claude Code: cách ghép

1. Chép các file `volhaad-*.mp3` vào `sprites/audio/volhaad/`, hai file giọng vào `sprites/audio/vo/`.
2. Thêm từng tên tiếng vào bảng `VH_FILES` trong `public/volhaad.js`, dạng `tên: 1`. Thêm `volhaad_pick`, `volhaad_fin` vào `VO_URL` trong `public/index.html`.
3. Không phải sửa thời điểm phát: chiêu đã gọi sẵn đúng tên. Tên nào chưa có file thì game dùng tiếng tạm.
4. File cần xóa trong game: không có. Xóa thư mục tải về và mọi bản trùng tên (`(1)`, `copy`) sau khi chép xong.
