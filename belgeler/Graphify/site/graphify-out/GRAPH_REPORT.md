# Graph Report - site  (2026-12-20)

## Corpus Check
- 101 files · ~414,130 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1326 nodes · 4075 edges · 47 communities (40 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 109 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Minik Denk oyunları
- Kriz ve sayfa görünümü
- Ders odası
- Arayüz dili ve erişim
- Dil Köprüsü ve meslekler
- Üç boyutlu deneyler
- Öğrenme profili ve yardımcı
- Öğrenci çalışma atölyesi
- Açık eğitim kaynakları
- Giriş ve tercihler
- Tema ve maskot eşitleme
- Öğretmen sonuçları
- Renk paletleri
- Öğrenci paneli
- Ödev ve sınıf
- Veli ve katılım
- Oyun sahnesi
- Bulut eşitleme
- Öğretmen paneli
- Soru ve içerik
- Eğitim çantası
- Tema çizimleri
- Öğrenci desteği
- Soru çözümü
- Sanal deneyler
- Üç boyutlu sahneler
- Laboratuvar ve ses
- Deney çizimleri
- Erişilebilirlik araçları
- Keşfet ve arşiv
- Çevrimdışı kuyruk
- Çevrimdışı önbellek
- Uygulama oturumu
- Bağlayıcı türleri
- Soru ve sözlük
- Sesli yanıt
- Deney rehberi
- Deney içerikleri
- Veri şeması
- Adım şemaları
- Yazdırma araçları
- Ses yakalama
- Sayfa düzeni
- Simge kitaplığı

## God Nodes (most connected - your core abstractions)
1. `esc()` - 167 edges
2. `icon()` - 129 edges
3. `toast()` - 61 edges
4. `api()` - 51 edges
5. `get()` - 46 edges
6. `ic()` - 38 edges
7. `fmtDate()` - 29 edges
8. `qType()` - 28 edges
9. `renderSolve()` - 27 edges
10. `errorBox()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `response()` --indirect_call--> `renderMode()`  [INFERRED]
  worker/continuity.mjs → public/js/oer.js
- `label()` --indirect_call--> `arrow()`  [INFERRED]
  public/lab/depth.js → public/lab/flat.js
- `board()` --indirect_call--> `answer()`  [INFERRED]
  public/minik/mini.js → public/js/answers.js
- `board()` --indirect_call--> `turn()`  [INFERRED]
  public/minik/mini.js → public/lab/depth.js
- `choose()` --indirect_call--> `turn()`  [INFERRED]
  public/minik/mini.js → public/lab/depth.js

## Import Cycles
- None detected.

## Communities (47 total, 7 thin omitted)

### Community 0 - "Minik Denk oyunları"
Cohesion: 0.08
Nodes (72): art(), balloon(), draw(), face(), object(), paint(), shape(), blush() (+64 more)

### Community 1 - "Kriz ve sayfa görünümü"
Cohesion: 0.08
Nodes (66): accents, presets, action(), dashboard(), data(), dateField(), enter(), form() (+58 more)

### Community 2 - "Ders odası"
Cohesion: 0.12
Nodes (68): a11ySizes, access(), act(), apply(), btn(), call(), cancelAI(), check() (+60 more)

### Community 3 - "Arayüz dili ve erişim"
Cohesion: 0.06
Nodes (55): arabicCard(), audioId(), cards, keys, translations, arabic, voiceMap, get() (+47 more)

### Community 4 - "Dil Köprüsü ve meslekler"
Cohesion: 0.09
Nodes (57): bridge(), dictionary(), draw(), halt(), menu, lang(), line(), listen() (+49 more)

### Community 5 - "Üç boyutlu deneyler"
Cohesion: 0.05
Nodes (44): files, optionalFiles, anlatimById(), ANLATIMLAR, anlatimSrc(), anlatimPlayer(), wireAnlatim(), buildBronze() (+36 more)

### Community 6 - "Öğrenme profili ve yardımcı"
Cohesion: 0.06
Nodes (52): answer(), answers, ask(), calc(), atom(), product(), sum(), key() (+44 more)

### Community 7 - "Öğrenci çalışma atölyesi"
Cohesion: 0.09
Nodes (54): captions, cards, choices(), dialog, drawCard(), entry(), family(), find() (+46 more)

### Community 8 - "Açık eğitim kaynakları"
Cohesion: 0.08
Nodes (56): all, analyze(), stem(), stop, tokens(), announce(), cover(), describe() (+48 more)

### Community 9 - "Giriş ve tercihler"
Cohesion: 0.08
Nodes (54): apply(), audioCache, cache(), cachePrefs(), checkServerTts(), compactTabs(), DIFF_LABEL, ensureRuler() (+46 more)

### Community 10 - "Tema ve maskot eşitleme"
Cohesion: 0.08
Nodes (49): cache(), clean(), defaults, enqueue(), exchange(), flushAppearance(), get(), json() (+41 more)

### Community 11 - "Öğretmen sonuçları"
Cohesion: 0.15
Nodes (35): authRedirect(), fmtDur(), qType(), DAY_LABEL, renderReport(), bktCurveSvg(), itemCard(), pendingOf() (+27 more)

### Community 12 - "Renk paletleri"
Cohesion: 0.15
Nodes (36): balloon, cloud(), dot(), fish(), flower(), g(), ic(), landscape() (+28 more)

### Community 13 - "Öğrenci paneli"
Cohesion: 0.10
Nodes (36): normalizeFill(), connBanner(), getPrefs(), selectLearner(), blankOpt(), ctrlAns, dropAns(), gloss (+28 more)

### Community 14 - "Ödev ve sınıf"
Cohesion: 0.17
Nodes (34): confirmBox(), esc(), cache, card(), deleteFlow(), orderRow(), pairRow(), pickLiveQuestion() (+26 more)

### Community 15 - "Veli ve katılım"
Cohesion: 0.13
Nodes (29): fmtDate(), icon(), nextCard(), row(), date(), familyActions, familyCard(), kinds (+21 more)

### Community 16 - "Oyun sahnesi"
Cohesion: 0.12
Nodes (29): addMessage(), apply(), autoTts, background(), box, btn, button(), calmBtn (+21 more)

### Community 17 - "Bulut eşitleme"
Cohesion: 0.09
Nodes (12): bindings, getConnectorBinding(), runWithConnectorBinding(), connectorsForRequest(), appearance(), payload, Profile, style (+4 more)

### Community 18 - "Öğretmen paneli"
Cohesion: 0.18
Nodes (26): api(), timeAgo(), toast(), authFail(), boundCell(), decide(), devCache, elapsedLabel() (+18 more)

### Community 19 - "Soru ve içerik"
Cohesion: 0.17
Nodes (22): TYPE_LABEL, cur, picked, questionPreview(), renderCurriculum(), addTopic(), get(), getTopics() (+14 more)

### Community 20 - "Eğitim çantası"
Cohesion: 0.16
Nodes (16): asset(), bindSaver(), builder(), prepare(), refresh(), lite(), makeWeek(), once() (+8 more)

### Community 21 - "Tema çizimleri"
Cohesion: 0.44
Nodes (20): box(), circ(), el(), face(), flower(), forest(), glow(), grad() (+12 more)

### Community 22 - "Öğrenci desteği"
Cohesion: 0.19
Nodes (19): CONF_PCT, controlQuestionEditor(), DECIDED_LABEL, fairnessHtml(), INTV_LABEL, KIND_LABEL, readControlQuestion(), renderSupport() (+11 more)

### Community 23 - "Soru çözümü"
Cohesion: 0.24
Nodes (20): call(), counts(), destroyDiagram(), failBox(), glossaryBtn(), hasAnswer(), outAnswer(), prepGlossary() (+12 more)

### Community 24 - "Sanal deneyler"
Cohesion: 0.24
Nodes (20): diagram(), quiz(), experiment(), clean(), fallback(), intro(), log(), observation() (+12 more)

### Community 25 - "Üç boyutlu sahneler"
Cohesion: 0.19
Nodes (17): vault, clear(), create(), bar(), label(), loop(), part(), frame() (+9 more)

### Community 26 - "Laboratuvar ve ses"
Cohesion: 0.15
Nodes (16): all, filters, fold(), home(), results(), modes, old, pupil (+8 more)

### Community 27 - "Deney çizimleri"
Cohesion: 0.22
Nodes (17): arrow(), badge(), box(), dot(), g(), line(), magnet(), many() (+9 more)

### Community 28 - "Erişilebilirlik araçları"
Cohesion: 0.34
Nodes (16): hydrateIcons(), clean(), describe(), flash(), guideOn(), labelOf(), liveText, mo (+8 more)

### Community 29 - "Keşfet ve arşiv"
Cohesion: 0.28
Nodes (15): curriculumTag(), listenBtn(), resultTag(), offlinePost(), legend(), petImage(), pageQuestions(), personalize() (+7 more)

### Community 30 - "Çevrimdışı kuyruk"
Cohesion: 0.27
Nodes (15): activeLearnerMark(), cacheGet(), cachePut(), flushQueue(), getOfflineMeta(), getQueue(), lsGet(), lsSet() (+7 more)

### Community 31 - "Çevrimdışı önbellek"
Cohesion: 0.19
Nodes (10): CRISIS_ASSETS, directResponse(), imageFallback(), LANG_FILES, LOCAL_UI, managed(), MINI_ASSETS, needsStudent() (+2 more)

### Community 32 - "Uygulama oturumu"
Cohesion: 0.26
Nodes (8): chatGPTSignInPath(), chatGPTSignOutPath(), ChatGPTUser, getChatGPTUser(), isReservedAuthPath(), requireChatGPTUser(), safeDecodeURIComponent(), safeRelativeReturnPath()

### Community 33 - "Bağlayıcı türleri"
Cohesion: 0.17
Nodes (7): ConnectorBinding, ConnectorContent, ConnectorContext, ConnectorFailureStatus, ConnectorResult, createConnectors(), Json

### Community 34 - "Soru ve sözlük"
Cohesion: 0.23
Nodes (12): matchRows(), tfText(), interventionBody(), markGlossary(), markTurkish(), reasonPicker(), renderResult(), reviewBody() (+4 more)

### Community 35 - "Sesli yanıt"
Cohesion: 0.33
Nodes (9): norm(), ORD, pickOption(), say(), speakResultIfVoice(), SPOKEN, voiceSupported, wireVoiceAnswer() (+1 more)

### Community 36 - "Deney rehberi"
Cohesion: 0.39
Nodes (8): action(), describe(), features(), generic, guide(), classify(), setting(), states()

### Community 37 - "Deney içerikleri"
Cohesion: 0.25
Nodes (6): field(), lessons, moon, pick(), pole, water

### Community 39 - "Adım şemaları"
Cohesion: 0.43
Nodes (6): tts, fotosentezSvg(), genericSvg(), mountStepDiagram(), advance(), render()

### Community 40 - "Yazdırma araçları"
Cohesion: 0.40
Nodes (5): LETTERS, id, load(), renderQuestion(), sheet

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `esc()` connect `Ödev ve sınıf` to `Arayüz dili ve erişim`, `Dil Köprüsü ve meslekler`, `Üç boyutlu deneyler`, `Açık eğitim kaynakları`, `Giriş ve tercihler`, `Öğretmen sonuçları`, `Öğrenci paneli`, `Veli ve katılım`, `Öğretmen paneli`, `Soru ve içerik`, `Öğrenci desteği`, `Soru çözümü`, `Keşfet ve arşiv`, `Soru ve sözlük`, `Adım şemaları`, `Yazdırma araçları`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `api()` (e.g. with `ogrenci.js` and `ogretmen.js`) actually correct?**
  _`api()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Minik Denk oyunları` be split into smaller, more focused modules?**
  _Cohesion score 0.07894736842105263 - nodes in this community are weakly interconnected._
- **Why does `icon()` connect `Veli ve katılım` to `Arayüz dili ve erişim`, `Dil Köprüsü ve meslekler`, `Üç boyutlu deneyler`, `Öğrenme profili ve yardımcı`, `Açık eğitim kaynakları`, `Giriş ve tercihler`, `Öğretmen sonuçları`, `Öğrenci paneli`, `Ödev ve sınıf`, `Öğretmen paneli`, `Soru ve içerik`, `Öğrenci desteği`, `Soru çözümü`, `Erişilebilirlik araçları`, `Keşfet ve arşiv`, `Soru ve sözlük`, `Sesli yanıt`, `Adım şemaları`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `Kriz ve sayfa görünümü` be split into smaller, more focused modules?**
  _Cohesion score 0.07743271221532091 - nodes in this community are weakly interconnected._
- **Why does `mountColors()` connect `Renk paletleri` to `Ders odası`, `Giriş ve tercihler`, `Öğrenci paneli`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Ders odası` be split into smaller, more focused modules?**
  _Cohesion score 0.1184995737425405 - nodes in this community are weakly interconnected._