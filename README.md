# GAMEFORGE AI — 100 Executable Game-Development Skills

منظومة عملية لتصميم وبرمجة واختبار الألعاب، متوافقة مع Claude Code وGemini CLI عبر 100 مهارة متخصصة وخادم MCP محلي.

## المكونات
- 100 مهارة مستقلة لهندسة الألعاب، المحركات، العالم، الشخصيات، الرسوم، الواجهات، الاقتصاد، الحفظ، الشبكات، الأداء، الاختبارات والنشر.
- Claude Code Plugin وGemini CLI Extension.
- خادم MCP مشترك يقدّم فحص المشاريع وقراءة الملفات وإنشاء ملفات جديدة وتجهيز مشاريع والتحقق وتشغيل اختبارات محددة.
- قواعد منع تكرار أخطاء المزامنة والسيرفر والصلاحيات والحفظ والتصادم والأداء.
- ملف مشروع BUILD YOUR TOWER تحت projects/BUILD-YOUR-TOWER/.

## Claude Code
    claude plugin marketplace add DARKNSd/arab-100-SKILLS-top#rebuild/dual-agent-100-skills-v1
    claude plugin install gameforge-studio@gameforge-studio
ابدأ Claude Code داخل مشروع اللعبة، ثم استخدم GameForge Router أو المهارة المطلوبة. يتطلب MCP المحلي Node.js 22+. يثبت مشغّل Claude الاعتماديات المثبّتة تلقائياً في مجلد الإضافة عند أول تشغيل، مع منع سكربتات التثبيت؛ لذلك يلزم اتصال شبكة في أول تشغيل.

## Gemini CLI
    git clone -b rebuild/dual-agent-100-skills-v1 https://github.com/DARKNSd/arab-100-SKILLS-top.git gameforge-studio
    cd gameforge-studio
    npm install
    gemini extensions install --path .
أعد تشغيل Gemini CLI لتحميل GEMINI.md والمهارات وخادم MCP.

## عمليات MCP الفعلية
- gameforge_inspect_project: فحص ملفات المشروع واكتشاف المحرك.
- gameforge_read_project_file: قراءة ملف محدود داخل جذر المشروع.
- gameforge_create_new_file: إنشاء ملف جديد فقط ومنع الاستبدال وتجاوز المسارات.
- gameforge_scaffold_project: تجهيز مشروع جديد لـ Roblox/Rojo أو Godot أو Unity أو Three.js.
- gameforge_validate_project: فحص ملفات المشروع ومراجع المسارات.
- gameforge_audit_roblox_authority: فحص استدلالي ثابت لبعض مخاطر RemoteEvent في Luau.
- gameforge_check_asset_manifest: فحص وجود الأصول المعلنة.
- gameforge_run_checks: تشغيل ملفات تعريف محددة للاختبار، دون Shell حر.
- gameforge_git_status: قراءة حالة Git.

## حدود التنفيذ
المساران التنفيذيان المحليان المستهدفان هما Claude Code وGemini CLI. رفع تعليمات إلى Claude.ai أو إنشاء Gem داخل Gemini لا يمنح محادثة المتصفح وصولاً تلقائياً إلى ملفات الجهاز أو المحرك. اختبار الوحدات لا يثبت تشغيل اللعبة في المحرك أو نجاح اللعب الجماعي. راجع docs/INSTALL.md وdocs/EXECUTION-AND-APPROVALS.md.

## BUILD YOUR TOWER
اسم اللعبة مؤكد من المستخدم؛ تفاصيل النسخة الأصلية تحتاج رابطاً أو صوراً مرجعية قبل وصفها بأنها مطابقة. لا تخمّن الأسعار أو الأصول أو الواجهات.

## الجودة
Node.js 22+: npm install ثم npm test ثم npm run validate. لا تصف ميزة بأنها مكتملة دون دليل اختبار مناسب.
لا يوجد ترخيص إعادة استخدام مضاف حالياً.
