# Graph Report - okul  (2026-12-20)

## Corpus Check
- 127 files · ~466,544 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1754 nodes · 4991 edges · 68 communities (63 shown, 5 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 224 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Minik Denk oyunları
- Okul sunucusu
- Kriz ve sayfa görünümü
- Ders odası
- Arayüz dili ve erişim
- Üç boyutlu sahneler
- Dil Köprüsü ve meslekler
- Öğrenci paneli
- Tema ve maskot eşitleme
- Açık eğitim kaynakları
- Giriş ve hesaplar
- Ders mantığı ve raporlar
- Veli paneli
- Öğretmen sonuçları
- Çalışma atölyesi
- Tema görselleri
- Öğretmen paneli
- Oyun sahnesi
- Üç boyutlu deneyler
- Ödev ve mentör
- Kişisel çalışma
- Veli ve sözlük
- Öğrenme profili
- Sınıf yönetimi
- Keşfet ve etkinlikler
- Yerel ses işleme
- Müfredat ve başlangıç
- Eşit erişim
- Ortak tercihler ve katılım
- Müfredat ve sınavlar
- Eğitim çantası
- Destek ve mesajlar
- Tarayıcı testleri
- Destek servisi
- Tema çizimleri
- Destek işlemleri
- Erişilebilirlik araçları
- Okul akış testleri
- Sahne ve kuyruk
- Deney çalıştırma
- Çevrimdışı kuyruk
- Çalışma yolları
- Deney çizimleri
- Laboratuvar sesi
- Rol denetimi
- Yardımcı yanıtları
- Ders yardımcısı
- Çevrimdışı önbellek
- Ses ve medya
- Deney seçimi
- Kaynak servisi
- Sesli cevaplar
- Sesli etkileşim
- Deney rehberi
- Görsel testler
- Deney içerikleri
- Sunucu kapanışı
- Mesajlaşma
- Laboratuvar seslendirmesi
- Öğretmen mentörü
- Seslendirme servisi
- Kriz eşitleme
- Ses yakalama
- Atölye listesi
- Simge kitaplığı

## God Nodes (most connected - your core abstractions)
1. `esc()` - 167 edges
2. `icon()` - 129 edges
3. `toast()` - 61 edges
4. `api()` - 51 edges
5. `get()` - 46 edges
6. `ic()` - 38 edges
7. `handleApi()` - 35 edges
8. `fmtDate()` - 29 edges
9. `qType()` - 28 edges
10. `responder()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `mountColors()` --indirect_call--> `preview()`  [INFERRED]
  public/js/colors.js → denk/web/app.js
- `choice()` --indirect_call--> `submitForm()`  [INFERRED]
  public/js/study-look.js → denk/web/app.js
- `grade()` --indirect_call--> `reset()`  [INFERRED]
  lib/classroom.js → public/js/esitlik.js
- `grade()` --indirect_call--> `update()`  [INFERRED]
  lib/classroom.js → public/js/esitlik.js
- `response()` --indirect_call--> `renderMode()`  [INFERRED]
  lib/continuity.mjs → public/js/oer.js

## Import Cycles
- None detected.

## Communities (68 total, 5 thin omitted)

### Community 0 - "Minik Denk oyunları"
Cohesion: 0.08
Nodes (72): art(), balloon(), draw(), face(), object(), paint(), shape(), blush() (+64 more)

### Community 1 - "Okul sunucusu"
Cohesion: 0.05
Nodes (69): accountKey(), addCookie(), aiCache, boundInfo(), c4env, classroom, comm, cookie() (+61 more)

### Community 2 - "Kriz ve sayfa görünümü"
Cohesion: 0.08
Nodes (67): accents, presets, action(), dashboard(), data(), dateField(), enter(), form() (+59 more)

### Community 3 - "Ders odası"
Cohesion: 0.12
Nodes (68): a11ySizes, access(), act(), apply(), btn(), call(), cancelAI(), check() (+60 more)

### Community 4 - "Arayüz dili ve erişim"
Cohesion: 0.06
Nodes (55): arabicCard(), audioId(), cards, keys, translations, arabic, voiceMap, get() (+47 more)

### Community 5 - "Üç boyutlu sahneler"
Cohesion: 0.06
Nodes (49): files, optionalFiles, buildBronze(), add(), armorBox(), ball(), group(), hub() (+41 more)

### Community 6 - "Dil Köprüsü ve meslekler"
Cohesion: 0.09
Nodes (56): bridge(), dictionary(), draw(), halt(), menu, lang(), line(), listen() (+48 more)

### Community 7 - "Öğrenci paneli"
Cohesion: 0.10
Nodes (54): getPrefs(), blankOpt(), call(), counts(), ctrlAns, destroyDiagram(), dropAns(), failBox() (+46 more)

### Community 8 - "Tema ve maskot eşitleme"
Cohesion: 0.08
Nodes (48): cache(), clean(), defaults, enqueue(), exchange(), flushAppearance(), get(), json() (+40 more)

### Community 9 - "Açık eğitim kaynakları"
Cohesion: 0.10
Nodes (49): all, announce(), cover(), describe(), diagrams, escFirst(), picture(), symbols (+41 more)

### Community 10 - "Giriş ve hesaplar"
Cohesion: 0.10
Nodes (42): api(), cachePrefs(), checkServerTts(), getTabToken(), logout(), roleHome(), setTabToken(), backToForm() (+34 more)

### Community 11 - "Ders mantığı ve raporlar"
Cohesion: 0.08
Nodes (33): generate(), valid(), allowed(), clean(), { DatabaseSync }, need(), open(), atomic() (+25 more)

### Community 12 - "Veli paneli"
Cohesion: 0.10
Nodes (38): esc(), fmtDate(), LETTERS, nextCard(), row(), date(), familyActions, familyCard() (+30 more)

### Community 13 - "Öğretmen sonuçları"
Cohesion: 0.14
Nodes (37): authRedirect(), fmtDur(), matchRows(), qType(), tfText(), DAY_LABEL, renderReport(), bktCurveSvg() (+29 more)

### Community 14 - "Çalışma atölyesi"
Cohesion: 0.15
Nodes (34): adaptive(), area(), button(), download(), exam(), draw(), fair(), family() (+26 more)

### Community 15 - "Tema görselleri"
Cohesion: 0.15
Nodes (36): balloon, cloud(), dot(), fish(), flower(), g(), ic(), landscape() (+28 more)

### Community 16 - "Öğretmen paneli"
Cohesion: 0.14
Nodes (32): confirmBox(), connBanner(), timeAgo(), toast(), authFail(), boundCell(), decide(), devCache (+24 more)

### Community 17 - "Oyun sahnesi"
Cohesion: 0.12
Nodes (29): addMessage(), apply(), autoTts, background(), box, btn, button(), calmBtn (+21 more)

### Community 18 - "Üç boyutlu deneyler"
Cohesion: 0.10
Nodes (21): anlatimById(), ANLATIMLAR, anlatimSrc(), anlatimPlayer(), wireAnlatim(), AY_EVRE, BUILD, calm() (+13 more)

### Community 19 - "Ödev ve mentör"
Cohesion: 0.19
Nodes (29): icon(), cache, card(), deleteFlow(), orderRow(), pairRow(), pickLiveQuestion(), qBlock() (+21 more)

### Community 20 - "Kişisel çalışma"
Cohesion: 0.12
Nodes (26): obj(), buildHints(), createEcosystem(), buildMentorData(), computeFairness(), computeOutcomes(), ensureDiagrams(), findBankQuestion() (+18 more)

### Community 21 - "Veli ve sözlük"
Cohesion: 0.14
Nodes (20): arr(), query(), REASONS, responder(), text(), crypto, MAX, PRESETS (+12 more)

### Community 22 - "Öğrenme profili"
Cohesion: 0.13
Nodes (20): diagnosisRequest(), examples, frequencies, grams(), matchNeeds(), needs, normalize(), redirectMessage (+12 more)

### Community 23 - "Sınıf yönetimi"
Cohesion: 0.17
Nodes (24): ANIM_IDS, createClassroom(), correctRightIdx(), grade(), guard(), handle(), handleRaw(), matchView() (+16 more)

### Community 24 - "Keşfet ve etkinlikler"
Cohesion: 0.16
Nodes (25): curriculumTag(), listenBtn(), resultTag(), offlinePost(), glossaryItem(), interventionBody(), legend(), markGlossary() (+17 more)

### Community 25 - "Yerel ses işleme"
Cohesion: 0.12
Nodes (6): write(), get_piper(), handle_one(), main(), synth_edge(), synth_piper()

### Community 26 - "Müfredat ve başlangıç"
Cohesion: 0.13
Nodes (23): BANK_FILE, bankQuestionToLocal(), createCurriculum(), buildMetaIndex(), findProgram(), getProfile(), handle(), DATA_DIR (+15 more)

### Community 27 - "Eşit erişim"
Cohesion: 0.10
Nodes (19): audience, byBank, cache, {execFile}, generate(), gradeOf(), handle(), languages (+11 more)

### Community 28 - "Ortak tercihler ve katılım"
Cohesion: 0.13
Nodes (22): apply(), audioCache, cache(), compactTabs(), ensureRuler(), FLAGS, fromServer(), hydrateIcons() (+14 more)

### Community 29 - "Müfredat ve sınavlar"
Cohesion: 0.17
Nodes (21): DIFF_LABEL, TYPE_LABEL, cur, picked, questionPreview(), renderCurriculum(), addTopic(), get() (+13 more)

### Community 30 - "Eğitim çantası"
Cohesion: 0.16
Nodes (16): asset(), bindSaver(), builder(), prepare(), refresh(), lite(), makeWeek(), once() (+8 more)

### Community 31 - "Destek ve mesajlar"
Cohesion: 0.18
Nodes (20): CONF_PCT, controlQuestionEditor(), DECIDED_LABEL, fairnessHtml(), INTV_LABEL, KIND_LABEL, readControlQuestion(), renderSupport() (+12 more)

### Community 32 - "Tarayıcı testleri"
Cohesion: 0.13
Nodes (14): fs, path, types, assert, client(), core, file(), fs (+6 more)

### Community 33 - "Destek servisi"
Cohesion: 0.18
Nodes (19): createSupport(), buildAction(), buildIntervention(), candidates(), computeHypotheses(), correctText(), describe(), handle() (+11 more)

### Community 34 - "Tema çizimleri"
Cohesion: 0.44
Nodes (20): box(), circ(), el(), face(), flower(), forest(), glow(), grad() (+12 more)

### Community 35 - "Destek işlemleri"
Cohesion: 0.11
Nodes (17): RESULT_TR, teacherName(), http, PRINT_LETTERS, STAGES, CAUSE_LABEL, CAUSE_OF_REASON, CONF_RANK (+9 more)

### Community 36 - "Erişilebilirlik araçları"
Cohesion: 0.26
Nodes (17): setPrefs(), clean(), describe(), flash(), guideOn(), labelOf(), liveText, mo (+9 more)

### Community 37 - "Okul akış testleri"
Cohesion: 0.15
Nodes (18): assert, client(), api(), fetch(), page(), settle(), errors, fs (+10 more)

### Community 38 - "Sahne ve kuyruk"
Cohesion: 0.19
Nodes (17): vault, clear(), create(), bar(), label(), loop(), part(), frame() (+9 more)

### Community 39 - "Deney çalıştırma"
Cohesion: 0.26
Nodes (18): badge(), diagram(), svg(), experiment(), clean(), fallback(), intro(), log() (+10 more)

### Community 40 - "Çevrimdışı kuyruk"
Cohesion: 0.24
Nodes (16): activeLearnerMark(), cacheGet(), cachePut(), flushQueue(), getOfflineMeta(), getQueue(), lsGet(), lsSet() (+8 more)

### Community 41 - "Çalışma yolları"
Cohesion: 0.24
Nodes (15): captions, cards, choices(), dialog, drawCard(), entry(), family(), find() (+7 more)

### Community 42 - "Deney çizimleri"
Cohesion: 0.24
Nodes (15): arrow(), box(), dot(), g(), line(), magnet(), many(), marks (+7 more)

### Community 43 - "Laboratuvar sesi"
Cohesion: 0.17
Nodes (15): all, filters, fold(), get(), home(), results(), modes, old (+7 more)

### Community 44 - "Rol denetimi"
Cohesion: 0.21
Nodes (13): roleGuard(), day(), handle(), summary(), add(), createLive(), handle(), teacherView() (+5 more)

### Community 45 - "Yardımcı yanıtları"
Cohesion: 0.26
Nodes (12): answer(), answers, ask(), calc(), atom(), product(), sum(), key() (+4 more)

### Community 46 - "Ders yardımcısı"
Cohesion: 0.18
Nodes (11): chat, field, form, get(), log, message(), previous, reset() (+3 more)

### Community 47 - "Çevrimdışı önbellek"
Cohesion: 0.19
Nodes (10): CRISIS_ASSETS, directResponse(), imageFallback(), LANG_FILES, LOCAL_UI, managed(), MINI_ASSETS, needsStudent() (+2 more)

### Community 48 - "Ses ve medya"
Cohesion: 0.18
Nodes (10): createMedia(), reject(), upload(), crypto, fs, MIME, path, TYPES (+2 more)

### Community 49 - "Deney seçimi"
Cohesion: 0.30
Nodes (11): lab3dCards(), basincLabSvg(), builtInDiagramSvg(), calcBasinc(), calcFotosentez(), calcMevsim(), fotosentezLabSvg(), mevsimLabSvg() (+3 more)

### Community 50 - "Kaynak servisi"
Cohesion: 0.36
Nodes (8): adapt(), handle(), licenses, {randomUUID}, sourceURL(), text(), tuple(), valid()

### Community 51 - "Sesli cevaplar"
Cohesion: 0.31
Nodes (9): tts, norm(), ORD, pickOption(), say(), SPOKEN, voiceSupported, wireVoiceAnswer() (+1 more)

### Community 52 - "Sesli etkileşim"
Cohesion: 0.56
Nodes (10): setupVoice(), audioFile(), listen(), mode(), release(), speak(), stop(), toggle() (+2 more)

### Community 53 - "Deney rehberi"
Cohesion: 0.33
Nodes (9): action(), describe(), features(), generic, guide(), classify(), quiz(), setting() (+1 more)

### Community 54 - "Görsel testler"
Cohesion: 0.22
Nodes (7): assert, { chromium }, fs, http, path, temp, verify()

### Community 55 - "Deney içerikleri"
Cohesion: 0.25
Nodes (6): field(), lessons, moon, pick(), pole, water

### Community 56 - "Sunucu kapanışı"
Cohesion: 0.29
Nodes (7): close(), interfaces(), isLocalMachine(), isLoopback(), isProxied(), lanUrls(), start()

### Community 57 - "Mesajlaşma"
Cohesion: 0.43
Nodes (5): createComm(), handle(), inboxItem(), seating(), waitFor()

### Community 58 - "Laboratuvar seslendirmesi"
Cohesion: 0.43
Nodes (5): loadPack(), play(), quiet(), sounds(), voices

### Community 59 - "Öğretmen mentörü"
Cohesion: 0.67
Nodes (6): createMentor(), aiPrompt(), analyze(), classOverview(), dedupe(), handle()

### Community 60 - "Seslendirme servisi"
Cohesion: 0.67
Nodes (5): createTts(), handle(), hasEngine(), startWorker(), synthesize()

### Community 61 - "Kriz eşitleme"
Cohesion: 0.60
Nodes (3): event(), journal(), response()

### Community 64 - "Atölye listesi"
Cohesion: 0.67
Nodes (4): list(), update(), owner(), saved()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `renderMode()` connect `Açık eğitim kaynakları` to `Veli paneli`, `Ödev ve mentör`, `Kriz eşitleme`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `api()` (e.g. with `ogrenci.js` and `ogretmen.js`) actually correct?**
  _`api()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Minik Denk oyunları` be split into smaller, more focused modules?**
  _Cohesion score 0.07894736842105263 - nodes in this community are weakly interconnected._
- **Why does `response()` connect `Kriz eşitleme` to `Açık eğitim kaynakları`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._
- **Should `Okul sunucusu` be split into smaller, more focused modules?**
  _Cohesion score 0.04655712050078247 - nodes in this community are weakly interconnected._
- **Why does `esc()` connect `Veli paneli` to `Arayüz dili ve erişim`, `Dil Köprüsü ve meslekler`, `Öğrenci paneli`, `Açık eğitim kaynakları`, `Giriş ve hesaplar`, `Öğretmen sonuçları`, `Öğretmen paneli`, `Üç boyutlu deneyler`, `Ödev ve mentör`, `Keşfet ve etkinlikler`, `Ortak tercihler ve katılım`, `Müfredat ve sınavlar`, `Destek ve mesajlar`, `Deney seçimi`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Should `Kriz ve sayfa görünümü` be split into smaller, more focused modules?**
  _Cohesion score 0.07565392354124749 - nodes in this community are weakly interconnected._