<div align="center">

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Language-English-0891b2?style=for-the-badge" alt="English"></a>
  <a href="./README.ar.md"><img src="https://img.shields.io/badge/%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-0f766e?style=for-the-badge" alt="العربية"></a>
</p>

<img src="./assets/chemlab-cover.svg" alt="ChemLabX Lite — Animated Virtual Chemistry Lab Cover" width="100%">

<br><br>

<a href="https://dev-kaido.github.io/ChemLabX_Lite/"><img src="https://img.shields.io/badge/%D8%A7%D9%81%D8%AA%D8%AD%20%D8%A7%D9%84%D9%85%D8%B9%D9%85%D9%84-%D8%AA%D8%AC%D8%B1%D8%A8%D8%A9%20%D9%85%D8%A8%D8%A7%D8%B4%D8%B1%D8%A9-0f766e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="افتح المعمل مباشرة"></a>
<a href="#دليل-التجارب-التفاعلية-14-تجربة-موجهة"><img src="https://img.shields.io/badge/Catalog-185%20Materials%20%7C%2028%20Reactions-0891b2?style=for-the-badge" alt="185 مادة و28 تفاعلاً"></a>
<a href="#المعمارية-دون-اتصال-offline-first-pwa"><img src="https://img.shields.io/badge/Service%20Worker-chemlabx--v20-059669?style=for-the-badge" alt="Service Worker chemlabx-v20"></a>
<a href="#التحقق-وسلامة-البيانات"><img src="https://img.shields.io/badge/Validators-4%2F4%20PASS-16a34a?style=for-the-badge" alt="نجاح المدققات الأربعة"></a>
<a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge" alt="MIT License"></a>

<h1>ChemLabX Lite</h1>

<h3><strong>معمل كيمياء افتراضي متكامل كتطبيق PWA &mdash; عربي/إنجليزي، آمن ويعمل بدون إنترنت</strong></h3>

<p><em>اخلط، سخّن، رشّح، برّد وقِس عبر 185 مادة كيميائية و28 تفاعلاً موثقاً &mdash; مباشرة داخل المتصفح بلا خادم وبلا أي اتصالات شبكة وقت التشغيل.</em></p>

<p>
  <a href="#منصة-التفاعل-الحية"><strong>منصة التفاعل</strong></a> &bull;
  <a href="#حلقة-التعلم-الخماسية"><strong>حلقة التعلم</strong></a> &bull;
  <a href="#سير-العمل-والأدوار-التعليمية"><strong>الأدوار</strong></a> &bull;
  <a href="#دليل-التجارب-التفاعلية-14-تجربة-موجهة"><strong>التجارب الـ 14</strong></a> &bull;
  <a href="#محرك-السلامة-والمعمارية"><strong>السلامة</strong></a> &bull;
  <a href="#المعمارية-دون-اتصال-offline-first-pwa"><strong>العمل دون إنترنت</strong></a> &bull;
  <a href="#التشغيل-المحلي-والعرض-الحي"><strong>التشغيل</strong></a> &bull;
  <a href="#التحقق-وسلامة-البيانات"><strong>التحقق</strong></a>
</p>

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## جرّبه مباشرة في المتصفح

</div>

<div align="center">

<a href="https://dev-kaido.github.io/ChemLabX_Lite/"><img src="https://img.shields.io/badge/OPEN%20CHEMLABX%20LITE-%D8%A7%D8%B6%D8%BA%D8%B7%20%D9%84%D9%84%D8%AA%D8%AC%D8%B1%D8%A8%D8%A9-0f766e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="افتح ChemLabX Lite"></a>

<br>

<sub><em>لا يحتاج تنزيلاً أو حساباً سحابياً. يمكن تثبيته كتطبيق عبر <strong>Install / Add to Home Screen</strong>.</em></sub>

</div>

<br>

<div align="center">
<img src="./assets/chemlab-showcase.jpg" alt="ChemLabX Lite Virtual Chemistry Studio — Borosilicate glassware bench, precipitate swirls, pH indicator arc, and molecular wireframes" width="100%">
</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## منصة التفاعل الحية

كل مؤشر ومعادلة في المحاكاة المتحركة أدناه مأخوذ حرفياً من بيانات المشروع الحقيقية في [`js/data/reactions.js`](./js/data/reactions.js):

</div>

<div align="center">
<img src="./assets/reaction-lab.gif" alt="Animated ChemLabX Lite Virtual Reaction Bench showing Sodium + Water, Copper(II) Sulfate + NaOH, and Vinegar + Baking Soda" width="100%">
<sub><em>معاينة حية لثلاث تجارب حقيقية: تصاعد الهيدروجين الطارد للحرارة (<code>Na + H&#8322;O</code>)، والراسب الأزرق (<code>CuSO&#8324; + NaOH</code>)، وفوران ثاني أكسيد الكربون (<code>CH&#8323;COOH + NaHCO&#8323;</code>).</em></sub>
</div>

<br>

<div dir="rtl">

### إحصاءات البيانات المؤكدة

| المؤشر | القيمة المؤكدة | المصدر الرسمي |
| --- | ---: | --- |
| **المواد الكيميائية** | **185** مادة فريدة | [`js/data/materials.js`](./js/data/materials.js) |
| **التفاعلات الموثقة** | **28** تفاعلاً | [`js/data/reactions.js`](./js/data/reactions.js) |
| **التجارب الموجهة** | **14** تجربة معتمدة | [`js/data/content/experiments.js`](./js/data/content/experiments.js) |
| **الدروس والاختبار** | **6 دروس &middot; 20 سؤالاً** | [`js/data/content/manifest.js`](./js/data/content/manifest.js) |
| **الشارات والإنجازات** | **15 شارة تحفيزية** | [`js/data/achievements.js`](./js/data/achievements.js) |
| **الصفحات والخطوط المحلية** | **10 صفحات &middot; 16 `.woff2`** | صفر طلبات Google Fonts / CDN |
| **العمل دون إنترنت (SW)** | **`chemlabx-v20`** | [`sw.js`](./sw.js) |

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## حلقة التعلم الخماسية

يحوّل **ChemLabX Lite** الكيمياء من قراءة جامدة إلى دورة تجريبية آمنة وقصيرة: يبني الطالب فرضية، يجهز المواد بأمان، ينفّذ التفاعل، يلاحظ الأدلة، ثم يرتقي بمستواه:

</div>

<div align="center">
<img src="./assets/lab-journey-premium.svg" alt="ChemLabX Lite 5-Stage Learning Loop from Learn to Grow" width="100%">
</div>

<br>

<div dir="rtl">

| المرحلة | ماذا يحدث داخل المعمل؟ | المخرج التعليمي |
| --- | --- | --- |
| **01 &middot; تعلّم (Learn)** | درس قصير ثنائي اللغة وسؤال يختبر الفهم | فرضية أولية مبنية على مفهوم، لا تخمين |
| **02 &middot; جهّز (Prepare)** | اختيار المواد من الرف وقراءة تنبيهات السلامة | تجربة جاهزة ضمن حدود أمان واضحة |
| **03 &middot; استكشف (Explore)** | خلط، تسخين، تبريد، تحريك، ترشيح وقياس | تجربة عملية قابلة للمقارنة والإعادة |
| **04 &middot; لاحظ (Observe)** | متابعة اللون، الحرارة (`ΔT`)، الحموضة (`ΔpH`)، والغاز والراسب | تفسير علمي قائم على دليل مرئي |
| **05 &middot; تطوّر (Grow)** | كسب نقاط XP وفتح 15 شارة إنجاز | تقدم تراكمي محفوظ محلياً على جهازك |

> **فلسفة التصميم:** *لا نخفي الخطأ عن المتعلم؛ بل نُظهر تقييم المخاطر **قبل** المحاكاة ليصبح الخطأ درساً آمناً بالكامل.*

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## سير العمل والأدوار التعليمية

مبني كأساس متين (`4.0.0-foundation`) يضم ثلاث تجارب أدوار كاملة تعمل محلياً عبر `IndexedDB` و`localStorage` ونظام صلاحيات محكم ([`js/domain/authorization.js`](./js/domain/authorization.js)):

| الدور | أبرز المزايا والإمكانيات |
| --- | --- |
| **الطالب (`TASK-013.3.1`)** | الانضمام للفصول عبر **رمز الانضمام**، تصفية الواجبات (الكل / معلق / مسلّم / مُعاد)، تسليم حصري عبر `Education.submitAssignment()`، سجل التسليمات مع ملاحظات المعلم، 6 دروس، 20 سؤالاً، و15 شارة إنجاز |
| **المعلم (`TASK-013.2`)** | إنشاء فصول غير محدودة برموز فريدة، إضافة وإزالة الطلاب، إنشاء الواجبات (مسودة / منشور / مؤرشف)، مراجعة التسليمات وإعادتها بالتغذية الراجعة ضمن نطاق فصوله فقط |
| **المدير وRBAC (`TASK-012`)** | لوحة تحكم محلية (`admin.html`)، إنشاء تلقائي لملفات المعلمين والطلاب، تحقق هوية موثوق بوضع Fail-Closed، مصفوفة 4 أدوار × 8 صلاحيات، وسجل تغييرات عبر `changejournal.js` |

<details>
<summary><strong>حسابات العرض المحلية</strong> (للتجربة المحلية فقط &mdash; لا تُستخدم في الإنتاج)</summary>

| الدور | البريد الإلكتروني | كلمة المرور |
| --- | --- | --- |
| **طالب** | `student@chemlabx.com` | `student123` |
| **معلم** | `teacher@chemlabx.com` | `teacher123` |
| **مدير** | `admin@chemlabx.com` | `admin123` |

</details>

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## دليل التجارب التفاعلية (14 تجربة موجهة)

جميع التجارب الـ 14 مطابقة تماماً لمحتوى [`js/data/reactions.js`](./js/data/reactions.js) ومحققة آلياً عبر [`test/validate_content.py`](./test/validate_content.py) (مع استبعاد `K₂Cr₂O₇+HCl` قصداً):

<details open>
<summary><strong>اعرض جدول التجارب الـ 14 كاملاً (المعادلة، الأثر، &Delta;T، &Delta;pH، السلامة وXP)</strong></summary>

| # | التجربة | المعادلة الكيميائية | الأثر المشاهد | السلامة | &Delta;T | &Delta;pH | XP |
|---:|---|---|---|:---:|---:|---:|---:|
| **01** | الصوديوم مع الماء | `2Na + 2H₂O → 2NaOH + H₂↑` | تفاعل عنيف وتصاعد غاز H₂ | خطر ⚠️ | `+45°C` | `+4.5` | `25` |
| **02** | تعادل حمض-قاعدة | `HCl + NaOH → NaCl + H₂O` | تعادل كامل (ملح + ماء) | آمن ✅ | `+8°C` | `-1.0` | `15` |
| **03** | الزنك مع الحمض | `Zn + 2HCl → ZnCl₂ + H₂↑` | تصاعد غاز الهيدروجين | خطر ⚠️ | `+12°C` | `-0.5` | `20` |
| **04** | ترسيب النحاس | `CuSO₄ + Zn → ZnSO₄ + Cu↓` | ترسيب النحاس على الزنك | آمن ✅ | `+5°C` | `0.0` | `20` |
| **05** | برمنغنات + بيروكسيد | `2KMnO₄ + 3H₂O₂ → 2MnO₂↓ + 2KOH + 3O₂↑` | أكسدة عنيفة وإطلاق O₂ | خطر ⚠️ | `+30°C` | `+2.0` | `35` |
| **06** | ترسيب الفضة | `2AgNO₃ + Cu → Cu(NO₃)₂ + 2Ag↓` | بلورات فضية على النحاس | آمن ✅ | `+3°C` | `0.0` | `25` |
| **07** | كربونات + حمض | `CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑` | فوران غاز CO₂ | آمن ✅ | `+6°C` | `-0.6` | `14` |
| **08** | أمونيا + حمض | `NH₃ + HCl → NH₄Cl` | دخان أبيض كلوريد الأمونيوم | آمن ✅ | `+6°C` | `-0.4` | `16` |
| **09** | هيدروكسيد الحديد | `FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl` | راسب بني محمر | آمن ✅ | `+3°C` | `+0.5` | `16` |
| **10** | هيدروكسيد النحاس | `CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄` | راسب أزرق مزرق | آمن ✅ | `+3°C` | `+0.8` | `16` |
| **11** | إخماد الجير | `CaO + H₂O → Ca(OH)₂` | تفاعل طارد للحرارة شديد | خطر ⚠️ | `+40°C` | `+5.0` | `20` |
| **12** | كلوريد الفضة | `AgNO₃ + NaCl → AgCl↓ + NaNO₃` | راسب أبيض كلوريد الفضة | آمن ✅ | `+2°C` | `0.0` | `18` |
| **13** | تمديد حمض الكبريتيك | `H₂SO₄ + H₂O → (dilute)` | شديد الحرارة (أضف الحمض للماء) | خطر ⚠️ | `+30°C` | `-2.0` | `15` |
| **14** | خل + بيكربونات | `CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑` | فوران رغوي CO₂ مألوف | آمن ✅ | `+4°C` | `-0.5` | `12` |

</details>

<details>
<summary><strong>استكشف الدروس الـ 6 وشارات الإنجاز الـ 15</strong></summary>

- **الدروس الستة (`content-v1`):** أساسيات الكيمياء · الأحماض والقواعد · الأكسدة والاختزال · التفاعلات الكيميائية · الكيمياء العضوية · سلامة المختبر.
- **الإنجازات الـ 15 (`js/data/achievements.js`):** أول تفاعل · باحث نشيط · كيميائي نشط · جامعات XP (50 / 100 / 200) · خبراء التسخين/التحريك/الترشيح/التبريد/الضغط · سيد الأدوات · باحث دقيق · وعي السلامة · دقة القياس.

</details>

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## محرك السلامة والمعمارية

يفصل **ChemLabX Lite** حساب التفاعلات وتقييم المخاطر كوحدات منطقية نقية مستقلة عن واجهة العرض (المصدر: [`docs/architecture/08-chemistry-safety-boundary.mmd`](./docs/architecture/08-chemistry-safety-boundary.mmd)):

</div>

<div dir="ltr">

```mermaid
flowchart TD
    UI["UI Layer (renders representations &amp; verdicts only)"] --> CMD["Application: Laboratory Command"]
    CMD --> CHEM["Chemistry Engine (pure, versioned)"]
    CMD --> SAFE["Safety Engine (pure, versioned)"]
    CHEM --> DATASET["Pinned Chemistry Dataset (validated-v1)"]
    SAFE --> SAFEMODEL["Pinned Safety Model (prototype-rules-v1)"]
    SAFE -->|read-only ports| DATASET
    CHEM --> RESULT["DeterminationResult (pure data)"]
    SAFE --> VERDICT["RiskVerdict (Safe / Warning / Dangerous / Critical)"]
    RESULT --> UI
    VERDICT --> UI

    style UI fill:#042436,stroke:#67e8f9,color:#f0fdfa
    style CHEM fill:#0f4c49,stroke:#5eead4,color:#ecfdf5
    style SAFE fill:#5c3a0a,stroke:#fde68a,color:#fffbeb
    style VERDICT fill:#7f1d1d,stroke:#f87171,color:#fef2f2
```

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## المعمارية دون اتصال (Offline-First PWA)

</div>

<div align="center">
<img src="./assets/offline-architecture.svg" alt="ChemLabX Lite Air-Gapped Offline-First Architecture with Service Worker chemlabx-v20" width="100%">
</div>

<div dir="rtl">

- **بلا خادم وبلا قاعدة بيانات سحابية** — يُحفظ تقدم كل مستخدم في متصفحه مستقلاً (`IndexedDB` + `localStorage`).
- **خطوط محلية بالكامل** — **16 ملف `.woff2`** (`Cairo` و`Inter` و`Roboto Mono`) بدون أي طلب خارجي لـ Google Fonts.
- **تخزين مسبق محدّث** — Service Worker [`chemlabx-v20`](./sw.js) يخزن جميع الصفحات العشر والأدوات والخطوط لفتح فوري دون إنترنت.
- **إشعار تعليمي** — هذا نموذج تعليمي محلي وليس مرجعاً طبياً أو علمياً معتمداً نهائياً.

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## التشغيل المحلي والعرض الحي

- **النسخة الحية:** <https://dev-kaido.github.io/ChemLabX_Lite/> *(منشورة عبر GitHub Pages مع HTTPS)*
- **ملاحظة:** يمنع المتصفح عمل Service Worker عبر `file://`؛ شغّل المشروع عبر خادم محلي:

</div>

<div dir="ltr">

```bash
# Option A: Python (Windows / macOS / Linux)
git clone https://github.com/Dev-KAIDO/ChemLabX_Lite.git
cd ChemLabX_Lite
python -m http.server 8765
# Open http://127.0.0.1:8765/index.html
```

```powershell
# Option B: Built-in PowerShell Server (Windows)
powershell -NoProfile -ExecutionPolicy Bypass -File test/server.ps1 -Port 8765
```

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div dir="rtl">

## التحقق وسلامة البيانات

</div>

<div dir="ltr">

```powershell
# Standalone domain & integrity validators
python test/validate_content.py        # 37/37 PASS (SHA-256 contentHash verified)
python test/validate_chemistry.py      # PASS (185 materials, 28 reactions, 14 experiments)
python test/validate_changejournal.py  # PASS (ops, entity types, 11 required fields)
python test/validate_authorization.py  # PASS (4 roles, 8 permissions matrix)

# Full browser verification suite (online / offline x2 / preload)
powershell -NoProfile -ExecutionPolicy Bypass -File test/verify.ps1
```

</div>

<div dir="rtl">

> **ملخص الحالة:** نجحت **جميع مدققات Python الأربعة** محلياً على `def9fb6`، ويوثق [`TASK-013.3.1-FINAL-REPORT.md`](./TASK-013.3.1-FINAL-REPORT.md) نتيجة **189 PASS / 0 FAIL**، كما نجح نشر GitHub Pages (`pages-build-deployment`). *(ملاحظة: أظهر آخر تشغيل لـ `ChemLabX Lite CI` إخفاقاً على GitHub Actions؛ كما لم يُعد تشغيل فحص المتصفح `verify.ps1` ضمن تحديث التوثيق هذا).*

### البنية والإصدارات المثبتة

</div>

<div dir="ltr">

```text
ChemLabX_Lite/
├── index.html … admin.html        # 10 interactive app pages
├── manifest.webmanifest · sw.js   # PWA manifest + Service Worker (chemlabx-v20)
├── css/                           # Theme tokens, RTL/LTR styles & local fonts
├── js/core/                       # i18n, auth, db, ui, versions, dataport
├── js/domain/                     # chemistry, safety, education, authorization, changejournal
├── js/data/                       # 185 materials, 28 reactions, 15 badges, content-v1
├── js/lab/                        # engine, bench, effects, particles, shelf
├── js/pages/                      # Page controllers (student, teacher, admin, lab)
├── fonts/                         # 16 self-hosted .woff2 files + licenses
├── test/                          # Harness, 4 Python validators, server & verify.ps1
├── docs/architecture/             # 10 Mermaid specs & foundation ADRs
└── assets/                        # Animated README visuals + PWA icons (192 / 512)
```

```text
APP_VERSION=4.0.0-foundation
SCHEMA_VERSION=2
CONTENT_VERSION=content-v1
CHEMISTRY_DATA_VERSION=validated-v1
SAFETY_MODEL_VERSION=prototype-rules-v1
SW_CACHE=chemlabx-v20
CONTENT_HASH=b52ba5d76b47faece3d998775a3daad42acae0b0704fbdeb1d1c194b4b6c77e6
```

</div>

<div dir="rtl">

---

## الحدود والخارطة القادمة

- **حدود النسخة الحالية:** الحفظ داخل المتصفح فقط (مسح بيانات المتصفح يزيل التقدم)، دون مزامنة سحابية أو فصول على خادم، ومحتوى مُتحقَّق بنيوياً وليس اعتماداً علمياً خبيراً لكل سؤال.
- **الخطوات القادمة:** توسيع حزم التجارب، تعميق تفسير النتائج، والحفاظ على الأداء والوصولية والعمل دون اتصال قبل أي تعقيد إضافي.

## الترخيص

**MIT License** &mdash; انظر [`LICENSE`](./LICENSE).  
الخطوط المحلية (`Cairo`, `Inter`, `Roboto Mono`) محفوظة بتراخيصها الأصلية في [`fonts/LICENSE.txt`](./fonts/LICENSE.txt) (SIL OFL 1.1 وApache 2.0).

</div>

<img src="./assets/chem-divider.svg" alt="" width="100%">

<div align="center">

<a href="https://github.com/Dev-KAIDO"><img src="https://img.shields.io/badge/Creator-Eng__Abdulrhaman%20%28Dev--KAIDO%29-0f766e?style=for-the-badge&logo=github&logoColor=white" alt="Creator Eng Abdulrhaman"></a>
<a href="https://github.com/Dev-KAIDO/Eng_KAIDO"><img src="https://img.shields.io/badge/Portfolio-Eng__KAIDO-0891b2?style=for-the-badge&logo=github&logoColor=white" alt="Engineering Portfolio"></a>

<br><br>

**Learn safely &middot; Experiment locally &middot; Understand deeply**

</div>
