/* هاني Hub — تطبيق صغير بيقرأ التاسكات من data/tasks.json */
(() => {
  'use strict';

  const TASKS_URL = 'data/tasks.json';
  const K_DONE = 'hanyhub.done.v1';
  const K_SKILLS = 'hanyhub.skills.v1';
  const K_TASKS = 'hanyhub.tasks.v1';
  const K_OPEN = 'hanyhub.openSkill.v1';

  /* نسخة احتياطية تظهر لو أول فتحة من غير نت */
  const FALLBACK = {
    updated: null,
    tasks: [
      { id: 'cafes-20', title: 'قايمة ٢٠ كافيه + رسالة المنيو الرقمي جاهزة لكل واحد', category: 'شغل', priority: 'high', due: '2026-12-20', source: 'تاسك مفتوح' },
      { id: 'post-daily', title: 'بوست ByteTech اليومي (تصميم + كابشن)', category: 'شغل', priority: 'high', due: '2026-12-20', source: 'روتين يومي' },
      { id: 'menu-reel', title: 'ريل المنيو الإلكتروني — ينشر على صفحة ByteTech', category: 'شغل', due: '2026-12-20', source: 'الريل جاهز' },
      { id: 'ispace-follow', title: 'متابعة iSpace Technology بعد ميل التقديم', category: 'تقديمات', due: '2026-12-23', source: 'اتقدم ١٦ ديسمبر' },
      { id: 'partovio', title: 'Partovio — محتاج إجاباتك قبل التقديم', category: 'تقديمات', priority: 'high', source: 'شغل من المعادي ٦ أيام' },
      { id: 'orders-repo', title: 'أول commit في ريبو Orders', category: 'تعلّم', source: 'خطة الـ ١٣ أسبوع' }
    ]
  };

  const SKILLS = [
    {
      id: 'clean-arch', name: 'Clean Architecture و DDD', badge: 'CA', sub: 'أساس خطة الـ ١٣ أسبوع',
      items: [
        { id: 'video', t: 'فيديو Milan Jovanovic عن Clean Architecture' },
        { id: 'solution', t: 'سوليوشن ٤ طبقات: Domain / Application / Infrastructure / WebApi' },
        { id: 'orders', t: 'أول commit في ريبو Orders' },
        { id: 'cqrs', t: 'CQRS + MediatR' },
        { id: 'efdapper', t: 'EF Core + Dapper في نفس المشروع' },
        { id: 'ddd', t: 'Aggregates و Value Objects' }
      ]
    },
    {
      id: 'sql', name: 'SQL Server Performance', badge: 'SQL', sub: 'تحسين استعلامات على بيانات حقيقية',
      items: [
        { id: 'plans', t: 'Indexes و Execution Plans' },
        { id: 'window', t: 'Window Functions' },
        { id: 'tune', t: 'تحسين استعلامات على بيانات Byte POS' },
        { id: 'locks', t: 'Deadlocks و Isolation Levels' }
      ]
    },
    {
      id: 'azure', name: 'Azure', badge: 'AZ', sub: 'نشر وتشغيل حقيقي',
      items: [
        { id: 'appservice', t: 'App Service' },
        { id: 'sql-db', t: 'Azure SQL' },
        { id: 'bus', t: 'Service Bus' },
        { id: 'actions', t: 'GitHub Actions CI/CD' },
        { id: 'deploy', t: 'نشر Orders على Azure' }
      ]
    },
    {
      id: 'testing', name: 'Testing', badge: 'QA', sub: 'اختبارات قبل التسليم',
      items: [
        { id: 'xunit', t: 'xUnit basics' },
        { id: 'moq', t: 'Moq' },
        { id: 'integration', t: 'Integration tests بـ WebApplicationFactory' }
      ]
    },
    {
      id: 'docker', name: 'Docker', badge: 'DK', sub: 'تشغيل ونشر',
      items: [
        { id: 'dockerfile', t: 'Dockerfile للـ WebApi' },
        { id: 'compose', t: 'docker-compose مع SQL Server' },
        { id: 'registry', t: 'نشر image على registry' }
      ]
    },
    {
      id: 'micro', name: 'Microservices', badge: 'MS', sub: 'بعد الأساس',
      items: [
        { id: 'rabbit', t: 'RabbitMQ' },
        { id: 'redis', t: 'Redis caching' },
        { id: 'saga', t: 'Saga / Outbox pattern' }
      ]
    },
    {
      id: 'design', name: 'System Design', badge: 'SD', sub: 'تفكير قبل الكود',
      items: [
        { id: 'pos', t: 'تصميم نظام POS متعدد الفروع (حالة Byte POS)' },
        { id: 'cache', t: 'طبقات الكاش' },
        { id: 'queues', t: 'Queues و Background jobs' },
        { id: 'scale', t: 'Scaling و Load balancing' }
      ]
    },
    {
      id: 'lead', name: 'Team Lead Skills', badge: 'TL', sub: 'إدارة مطورين وشغل',
      items: [
        { id: 'review', t: 'Code review احترافي' },
        { id: 'estimate', t: 'تقدير الوقت وتقسيم المهام' },
        { id: 'spec', t: 'كتابة Spec واضح' },
        { id: 'manage', t: 'إدارة مطورين شغالين على Byte POS' },
        { id: 'mentor', t: '1:1 و Mentoring' }
      ]
    },
    {
      id: 'english', name: 'English للمقابلات', badge: 'EN', sub: 'كلام مش مذاكرة',
      items: [
        { id: 'daily', t: '١٥ دقيقة كلام يومي' },
        { id: 'projects', t: 'وصف مشاريعه بالإنجليزي' },
        { id: 'mock', t: 'Mock interview' }
      ]
    }
  ];

  const MENU_LEADS = [{"n": 1, "name": "Kalāmantina", "area": "الزمالك، ٢ شارع طه حسين", "phone": "01279000033", "note": "لينك تري بيوصل لإنستجرام، مفيش منيو أونلاين", "map": "https://www.google.com/maps/search/Kalamantina+2+Taha+Hussein+Zamalek", "line": "كافيه كالامانتينا في الزمالك لو منيوه لسه ورقي أو صور على إنستجرام، العميل بيسأل بدل ما يطلب."}, {"n": 2, "name": "Ahl Misr Cafe", "area": "الزمالك، ممشى النيل أمام الماريوت", "phone": "01282215376", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Ahl+Misr+Cafe+Zamalek", "line": "كافيه أهل مصر على ممشى الزمالك، لو المنيو لسه ورقي أو صور على إنستجرام العميل بيسأل بدل ما يطلب."}, {"n": 3, "name": "Treffen Coffee", "area": "الزمالك، ١٧ شارع المنصور محمد، أبو الفدا", "phone": "01022539955", "note": "عنده موقع treffencoffee.com، مش متأكد فيه منيو أونلاين", "map": "https://www.google.com/maps/search/Treffen+Coffee+17+El+Mansour+Mohamed+Zamalek", "line": "شوفت إن عندكم موقع لترفن، والفكرة إن المنيو يبقى صفحة واحدة سريعة تتغير في ثانية والطلب يوصلك على واتساب."}, {"n": 4, "name": "1980 Coffee", "area": "المعادي، شارع ٢٥٠", "phone": "01211000990", "note": "إنستجرام بس، مفيش منيو أونلاين", "map": "https://www.google.com/maps/search/1980+Coffee+Maadi", "line": "كافيه 1980 في المعادي، لو المنيو لسه صور على إنستجرام العميل بيسأل عن السعر بدل ما يطلب."}, {"n": 5, "name": "El Qahwa Khan", "area": "المعادي، ٢٥ شارع عرابي", "phone": "01202512482", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/El+Qahwa+Khan+25+Oraby+Maadi", "line": "الكهوة خان في المعادي، لو المنيو لسه ورقي العميل بيسأل بدل ما يطلب."}, {"n": 6, "name": "Café Greco", "area": "المعادي، ٦٤ شارع ٩", "phone": "01227930397", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Cafe+Greco+64+Rd+9+Maadi", "line": "كافيه جريكو في شارع ٩، لو المنيو لسه ورقي أو صور العميل بيسأل بدل ما يطلب."}, {"n": 7, "name": "Usta Cafe", "area": "المعادي، ٩٠ شارع ٩", "phone": "01055684333", "note": "منيو على Talabat + لينك تري", "map": "https://www.google.com/maps/search/Usta+Cafe+90+Rd+9+Maadi", "line": "شوفت إن منيو أستا على تلعبات، والفكرة إن المنيو يبقى تحت إيدك: تغيّر السعر في ثانية والطلب يوصلك على واتساب."}, {"n": 8, "name": "Calisto Restaurant & Cafe", "area": "المعادي، فاميلي لاند، أحمد بهجت", "phone": "01029107026", "note": "منيو PDF على درايف + صفحة فيسبوك", "map": "https://www.google.com/maps/search/Calisto+Familyland+Ahmed+Bahgat+Maadi", "line": "شوفت منيو كاليستو على PDF، والفكرة إنه يبقى صفحة سريعة بالعربي والإنجليزي تتغير في ثانية."}, {"n": 9, "name": "Kafo Speciality Coffee", "area": "الدقي، ٢ المدينة المنورة، جامعة الدول", "phone": "01040330744", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Kafo+speciality+coffee+2+El+Madina+El+Monawara+Dokki", "line": "كافو في الدقي، لو المنيو لسه ورقي العميل بيسأل بدل ما يطلب."}, {"n": 10, "name": "Depond Cafe", "area": "الدقي، ٣٠ السد العالي، ميدان سليمان جوهر", "phone": "01120881382", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Depond+Cafe+30+El+Saad+El+Aaly+Dokki", "line": "ديبوند في الدقي، نفس الحكاية: منيو ورقي = أسئلة بدل طلبات."}, {"n": 11, "name": "Kalm", "area": "العجوزة، ٨ شارع أبو الكرمات", "phone": "01122922266", "note": "صفحة فيسبوك بس", "map": "https://www.google.com/maps/search/Kalm+cafe+8+Abou+Al+Karamat+Agouza+Giza", "line": "كالم في العجوزة، لو المنيو لسه ورقي أو صور على فيسبوك العميل بيسأل بدل ما يطلب."}, {"n": 12, "name": "Rouh Restaurant & Café", "area": "الدقي، ٣ شارع عبد الحميد لطفي", "phone": "01125086631", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Rouh+Restaurant+Cafe+3+Abd+El-Hameed+Lotfy+Dokki", "line": "روح في الدقي، لو المنيو لسه ورقي العميل بيسأل بدل ما يطلب."}, {"n": 13, "name": "The Central", "area": "العجوزة، ٧ شارع أبو الكرمات", "phone": "01041246762", "note": "موقع فيه منيوهات (فطار/غدا/قهوة)", "map": "https://www.google.com/maps/search/The+central+cafe+7+Abou+Al+Karamat+Agouza", "line": "شوفت إن ذا سنترال عنده منيوهات على الموقع، والفكرة إن المنيو يبقى صفحة واحدة تتغير في ثانية والطلب يوصلك على واتساب."}, {"n": 14, "name": "PAVONE Restaurant & Cafe", "area": "الدقي، ٣٥ شارع بابل", "phone": "01062289492", "note": "منيو على لينك تري", "map": "https://www.google.com/maps/search/PAVONE+Restaurant+Cafe+35+Babel+Dokki", "line": "شوفت منيو بافوني على لينك تري، والفكرة إنه يبقى صفحة أسرع بالعربي والإنجليزي والطلب على واتساب."}, {"n": 15, "name": "More Coffee Shop", "area": "مصر الجديدة، البستان، ميدان المحكمة", "phone": "01010132668", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/More+Coffee+Shop+El+Mahkama+Square+Heliopolis", "line": "مور كوفي في البستان، لو المنيو لسه ورقي العميل بيسأل بدل ما يطلب."}, {"n": 16, "name": "Sovrano Restaurant & Cafe", "area": "مصر الجديدة، ٥ الخلفاء، البستان", "phone": "01208400844", "note": "مفيش أي لينك منيو أو موقع", "map": "https://www.google.com/maps/search/Sovrano+Restaurant+5+El-Kholafa+Heliopolis", "line": "سوفرانو في مصر الجديدة، لو المنيو لسه ورقي العميل بيسأل بدل ما يطلب."}, {"n": 17, "name": "Carlo's Heliopolis", "area": "مصر الجديدة، ٥٨ شارع بيروت", "phone": "01207198887", "note": "عنده موقع carlosheliopolis.com، المنيو عليه مش متأكد", "map": "https://www.google.com/maps/search/Carlo%27s+Heliopolis+58+Beirut", "line": "كارلوز في مصر الجديدة، لو المنيو لسه ورقي أو مش سهل تلاقيه، ده بيقلل الطلبات."}, {"n": 18, "name": "Tree Trunk", "area": "مصر الجديدة، ٩ شارع الثورة، المنتزه", "phone": "01153466893", "note": "منيو على فيسبوك", "map": "https://www.google.com/maps/search/Tree+Trunk+9+El-Thawra+Heliopolis", "line": "شوفت منيو تري ترنك على فيسبوك، والفكرة إنه يبقى صفحة واحدة سريعة بالعربي والإنجليزي والطلب على واتساب."}, {"n": 19, "name": "Eugénie Cafe", "area": "وسط البلد، الإسماعيلية، قصر النيل", "phone": "01013414217", "note": "إنستجرام بس، مفيش منيو أونلاين", "map": "https://www.google.com/maps/search/Eugenie+Cafe+Ismailia+Qasr+El+Nil+Cairo", "line": "أوجيني في وسط البلد، لو المنيو لسه ورقي أو صور على إنستجرام العميل بيسأل بدل ما يطلب."}, {"n": 20, "name": "Kapri Café", "area": "وسط البلد، ٩ شارع الشواربي، عابدين", "phone": "01279026948", "note": "صفحة فيسبوك بس", "map": "https://www.google.com/maps/search/Kapri+Cafe+9+Al+Shawarbi+Abdeen+Cairo", "line": "كابري في وسط البلد، لو المنيو لسه ورقي أو صور على فيسبوك العميل بيسأل بدل ما يطلب."}];

  const PROJECTS = [
    { name: 'Byte POS', desc: 'نقاط بيع ومخزون، أكتر من ٣٠ ألف صنف', link: 'https://bytetechsuite.com/projects/apos-pos.html', icon: 'B' },
    { name: 'CafeFlow', desc: 'كافيهات ومطاعم، تطبيق عميل وولاء', link: 'https://bytetechsuite.com/projects/cafeflow.html', icon: 'C' },
    { name: 'Capital Clinics', desc: 'إدارة عيادات متعددة وأطباء وتقارير', link: 'https://bytetechsuite.com/projects/capital-clinics.html', icon: 'K' },
    { name: 'المنيو الرقمي', desc: 'منيو QR وطلب مباشر', link: 'https://bytetechsuite.com/digital-menu.html', icon: 'M' },
    { name: 'City Home', desc: 'متجر أجهزة كهربائية ومنزلية', link: 'https://bytetechsuite.com/projects/ecommerce-app.html', icon: 'H' },
    { name: 'Aqua Bravo', desc: 'متجر فلاتر مياه', link: 'https://bytetechsuite.com/projects/ecommerce-platform.html', icon: 'A' },
    { name: 'مواقع الشركات', desc: 'مواقع تعريفية مهيأة للبحث', link: 'https://bytetechsuite.com/website-development.html', icon: 'W' }
  ];

  const ASSETS = [
    { t: 'ريل CafeFlow — «تحافظ على العميل»', s: 'جاهز للنشر', warn: false },
    { t: 'ريل Byte POS — قصة الكاشير', s: 'جاهز للنشر', warn: false },
    { t: 'ريل العيادات SMS — ٥٩ ثانية', s: 'جاهز للنشر', warn: false },
    { t: 'بوست المنيو الرقمي — تغيير الأسعار', s: 'جاهز للنشر', warn: false },
    { t: '٥ ريلز للقطاعات — أجهزة / سوبرماركت / ملابس / قطع غيار / مكتبات', s: 'جاهز للنشر', warn: false },
    { t: 'رسالة عرض كافيهات المنيو الرقمي', s: 'جاهزة للاستخدام', warn: false },
    { t: 'فيديوهات كودينج — SQL Injection و Backup و Backend vs Frontend', s: 'جاهزة للنشر', warn: false },
    { t: 'ريل ريتنشن العملاء (SMS / إشعارات)', s: 'محتاج موافقة', warn: true }
  ];

  const MARKETING = [
    {
      id: 'pos', name: 'Byte POS', tag: 'نقاط بيع ومخزون', icon: 'B',
      page: 'https://bytetechsuite.com/cashier-system.html',
      hook: 'الصنف بيخلص وانت آخر واحد يعرف.',
      audience: {
        type: 'محلات قطع غيار، أجهزة كهربائية، سوبرماركت، مكتبات وأدوات، ملابس وأحذية',
        size: 'من ٢ لـ ٢٠ موظف، وبتبيع بالباركود',
        who: 'صاحب المحل، أو المدير المالي لو المحل كبير'
      },
      msg: 'أهلاً بحضرتك، إحنا بنعمل نظام كاشير ومخزون، ودي حاجاته:\n• بيع بالباركود والمخزون بيتخصم لوحده مع تنبيه لما الصنف يقرّب يخلص\n• الخزينة: داخل وخارج، وتقفيل وردية بالمتوقع والفعلي\n• أمر شراء مقترح لكل مورد على حسب النواقص\n• تقارير مبيعات وأرباح وربحية كل صنف\n• صلاحيات لكل كاشير\nالنظام شغال فعلًا في محلات عندها أكتر من ٣٠ ألف صنف.\nصفحة النظام: https://bytetechsuite.com/cashier-system.html\nتحب أعملك ديمو سريع على أصناف من عندك؟',
      posts: [
        { t: 'الصنف بيخلص وانت آخر واحد يعرف. لو بتبيع بالباركود، المخزون لازم يتخصم مع كل فاتورة، ولما الصنف يقرّب يخلص توصلك رسالة قبل ما العميل يطلب اللي مش موجود.', v: 'سكرين شوت من شاشة تنبيه النواقص، وتحتها صورة الصنف وهو ناقص على الرف.' },
        { t: 'التقفيل آخر اليوم بياخد ساعتين؟ الفرق بين المتوقع والفعلي هو أول حاجة النظام بيوريهالك في ثانية.', v: 'شاشة تقفيل الوردية (متوقع / فعلي / الفرق) مع سهم أحمر على الفرق.' },
        { t: 'أمر الشراء اللي بيكتب نفسه: النظام بيجمع النواقص لكل مورد ويطلعلك أمر شراء جاهز بدل ما تقعد تعدّ.', v: 'شاشة أمر شراء مقترح لمورد واحد، وتحتها رقم إجمالي الطلب.' }
      ],
      objections: [
        { q: 'غالي', a: 'قارنها بتكلفة صنف واحد بيقعد ناقص أسبوع، أو فرق تقفيل مش مظبوط. ودفعة واحدة من غير اشتراك شهري.' },
        { q: 'عندي سيستم', a: 'سيستمك بيخصم المخزون لوحده مع الفاتورة؟ بيطلع أمر شراء للمورد؟ لو لأ، ده اللي بيتعبك كل شهر.' },
        { q: 'مش محتاج', a: 'لو بتعرف تقفل الشهر في دقيقة وتعرف ربح كل صنف، فعندك حق. غير كده خد ديمو ١٠ دقايق على أصنافك.' },
        { q: 'هفكر', a: 'تمام، خد الديمو الأول وبعدها فكر. مش هتحتاج تديني قرار قبل ما تشوفه شغال على شغلك.' }
      ],
      where: [
        'جروبات فيسبوك: «قطع غيار سيارات»، «أصحاب سوبرماركت»، «أجهزة كهربائية جملة» — ابحث بالكلمات دي واختار جروبات البيع مش جروبات الشراء.',
        'موردين الجملة: كل مورد بيورد لعشرات المحلات وبيعرف مين محتاج نظام.',
        'محاسبين ومكاتب محاسبة: بيقفلوا حسابات محلات كتير.',
        'معارفك من عملاء Byte POS الحاليين (City Home مثلًا) — اطلب منهم ترشيح محل واحد.'
      ],
      follow: [
        { when: 'أول رد', what: 'رد في نفس اليوم، اشكره، واسأله سؤالين بس: بتبيع بالباركود؟ وكام موظف على الكاشير؟' },
        { when: 'بعد يومين', what: 'ابعت ديمو قصير (فيديو أو سكرين) على أصنافه هو، مش ديمو عام.' },
        { when: 'بعد أسبوع', what: 'رسالة واحدة قصيرة: «لو لسه محتاج، أنا موجود. ولو مش دلوقتي مفيش مشكلة». وبعدها بلاش متابعة.' }
      ]
    },
    {
      id: 'cafeflow', name: 'CafeFlow', tag: 'كافيهات ومطاعم', icon: 'C',
      page: 'https://bytetechsuite.com/cafe-system.html',
      hook: 'عجلة الحظ والنقاط بترجّع العميل يطلب تاني.',
      audience: {
        type: 'كافيهات ومطاعم مستقلة، من فرع واحد لـ ٣ فروع',
        size: 'من ٥ لـ ٣٠ موظف، وبيشتغلوا على كاشير أو دفتر',
        who: 'صاحب الكافيه أو المدير'
      },
      msg: 'أهلاً بحضرتك، إحنا بنعمل كافيه فلو، ودي الحاجات اللي بتفرق:\n• العميل بيطلب من تطبيق على موبايله، والكاشير بيستلم الطلب ويأكده\n• نقاط ولاء على كل طلب، وعجلة حظ بترجّع العميل تاني\n• رسائل SMS للعميل (عروض، عيد ميلاد)\n• إشعار للعميل لما طلبه يبقى جاهز\n• صاحب الكافيه بيتابع كل فرع من موبايله\n• شغال أونلاين وأوفلاين\nشغال فعلًا في كافيهات.\nصفحة النظام: https://bytetechsuite.com/cafe-system.html\nتحب أعملك ديمو باسم كافيهك؟',
      posts: [
        { t: 'العميل مش بيرجع لأن الأكل وحش، بيرجع لأن مفيش حاجة بتفكّره بيك. نقطة ولاء وعجلة حظ بيعملوا الحاجة دي بدالك.', v: 'شاشة عجلة الحظ + كارت النقاط في تطبيق العميل.' },
        { t: 'الطلب من الموبايل معناه الكاشير مش بيسأل «عايز إيه» ٢٠ مرة في الساعة، والعميل مش واقف في الطابور.', v: 'موبايل بيعرض منيو CafeFlow جنب شاشة الكاشير وهي بتستلم الطلب.' },
        { t: 'بتعرف أكتر صنف بيتبيع في فرعك التاني؟ من موبايلك، في نفس اللحظة.', v: 'شاشة تقارير الفروع على الموبايل.' }
      ],
      objections: [
        { q: 'غالي', a: 'خدها على أساس مبيعات: عجلة الحظ والنقاط بيرجّعوا عميل بيدفع تاني. ابدأ بفرع واحد وشوف شهر.' },
        { q: 'عندي سيستم', a: 'سيستمك بيبعت SMS للعميل؟ عنده نقاط ولاء؟ عنده تطبيق العميل يطلب منه؟ لو لأ، دي الحتة اللي بتزود المبيعات.' },
        { q: 'مش محتاج', a: 'لو مبيعاتك ثابتة وعارف مين بيرجع ومين لأ، مبروك. لو مش عارف، ده اللي بنحله.' },
        { q: 'هفكر', a: 'خد ديمو على منيو كافيهك انت، وبعدها قرر. مفيش التزام.' }
      ],
      where: [
        'جروبات فيسبوك للكافيهات: «كافيهات مصر»، «أصحاب كافيهات»، ومجموعات الباريستا.',
        'موردين الكافيهات (بن، ألبان، كوبايات) — بيدخلوا كل كافيه كل أسبوع.',
        'شركات تشغيل وإدارة كافيهات ومطاعم.',
        'معارفك: أي حد صاحب كافيه من غير ما تبيعله في أول كلام.'
      ],
      follow: [
        { when: 'أول رد', what: 'اسأل عن عدد الفروع ولو عندهم كاشير حاليًا، وابعت فيديو ٣٠ ثانية للتطبيق.' },
        { when: 'بعد يومين', what: 'ابعت ديمو معمول باسم كافيهه (منيو باسمه) — ده اللي بيتفتح.' },
        { when: 'بعد أسبوع', what: 'عرض تجربة فرع واحد لمدة محددة، وبعدها قرار.' }
      ]
    },
    {
      id: 'clinics', name: 'نظام العيادات', tag: 'إدارة عيادات', icon: 'K',
      page: 'https://bytetechsuite.com/clinic-system.html',
      hook: 'آخر الشهر بتقفل بالورقة والقلم ونسب الأطباء مش واضحة؟',
      audience: {
        type: 'عيادات فردية، ومراكز فيها أكتر من دكتور وتخصص',
        size: 'من دكتور واحد لـ ١٠ دكاترة + استقبال',
        who: 'صاحب العيادة أو مدير المركز'
      },
      msg: 'أهلاً بحضرتك، عندنا نظام إدارة عيادات، ودي حاجاته:\n• ملفات المرضى والزيارات والتاريخ المرضي\n• المواعيد وقوائم الانتظار\n• الخدمات الطبية وأسعارها\n• التحصيلات وطرق الدفع\n• دوامات الأطباء\n• تسويات الأطباء ونسبهم\n• تقارير مالية للمركز\nصفحة النظام: https://bytetechsuite.com/clinic-system.html\nتحب أعملك ديمو سريع؟',
      posts: [
        { t: 'آخر الشهر بتقفل بالورقة والقلم، وفي الآخر مش متأكد نسبة كل دكتور صح ولا لأ. النظام بيحسبها لوحده مع كل زيارة.', v: 'شاشة تسوية طبيب: عدد الزيارات، الإيراد، النسبة.' },
        { t: 'مريض بيتصل يسأل على ميعاده، والاستقبال بيدور في دفتر. المواعيد في النظام بتتشاف في ثانية.', v: 'شاشة مواعيد اليوم وقائمة الانتظار.' },
        { t: 'تعرف إيراد الشهر الحالي قبل ما يخلص؟ ولا بتستنى آخر يوم؟', v: 'شاشة تقارير مالية بسيطة (إيراد / تحصيل / متأخرات).' }
      ],
      objections: [
        { q: 'غالي', a: 'قارنه بساعات الاستقبال الضايعة في الدفاتر، وبنسبة دكتور محسوبة غلط.' },
        { q: 'عندي سيستم', a: 'سيستمك بيطلع تسوية الأطباء لوحده؟ بيوريك قائمة الانتظار؟ لو لأ، دي الحتة اللي بتتعب فيها.' },
        { q: 'مش محتاج', a: 'لو بتقفل الشهر في نص ساعة ونسب الأطباء واضحة، فعندك حق.' },
        { q: 'هفكر', a: 'خد ديمو على عيادتك، وبعدها قرر.' }
      ],
      where: [
        'جروبات أطباء وأصحاب عيادات على فيسبوك، وجروبات نقابات/تخصصات.',
        'شركات الأجهزة والمستلزمات الطبية — بتزور العيادات.',
        'معارفك من الأطباء، وأي حد بيشتغل في مركز.',
        'معامل التحاليل والأشعة (شراكة ترشيح).'
      ],
      follow: [
        { when: 'أول رد', what: 'اسأل: كام دكتور؟ والاستقبال بيقفل الشهر إزاي؟' },
        { when: 'بعد يومين', what: 'ابعت سكرين من تسوية الطبيب — أقوى حاجة بتقنع صاحب العيادة.' },
        { when: 'بعد أسبوع', what: 'اعرض ديمو على بيانات عيادته (بدون أسماء مرضى).' }
      ]
    },
    {
      id: 'menu', name: 'المنيو الرقمي', tag: 'منيو QR', icon: 'M',
      page: 'https://bytetechsuite.com/digital-menu.html',
      hook: 'المنيو الورق بيتغير سعره كل شهر؟',
      audience: {
        type: 'كافيهات ومطاعم صغيرة ومستقلة، وأي مكان بيقدم منيو',
        size: 'من مكان واحد لـ ٣ فروع',
        who: 'صاحب المكان أو المدير'
      },
      msg: 'أهلاً بحضرتك، إحنا بنعمل منيو إلكتروني بالـQR، ودي حاجاته:\n• منيو بلينك وQR، العميل يفتحه من موبايله على طول\n• تغيّر الأسعار أو تضيف صنف في دقيقة، من غير طباعة\n• صور وأقسام بشكل مرتب\n• العميل يختار ويبعت طلبه على واتساب المكان\n• شغال على أي موبايل\nالسعر ١٥٠٠ جنيه في السنة، والتسليم في يوم.\nديمو حقيقي: https://menu-ochre-phi.vercel.app/\nتحب أعملك ديمو باسم مكانك؟',
      posts: [
        { t: 'غيّرت سعر ٥ أصناف؟ المنيو الورق بقى قديم. المنيو الرقمي بيتعدل في دقيقة.', v: 'موبايل بيورّر منيو، وتحته صورة منيو ورقي متشطب بالقلم.' },
        { t: 'الـQR على الترابيزة مش رفاهية: العميل بيشوف الصور والأسعار، ويبعت طلبه على واتساب المكان.', v: 'ستانت QR على ترابيزة كافيه + موبايل بيفتح المنيو.' },
        { t: 'منيو بصورة واحدة مش واضحة؟ المنيو الإلكتروني بيفتح على طول وبيشتغل أوفلاين بعد أول فتح.', v: 'سكرين من المنيو بأقسام وصور.' }
      ],
      objections: [
        { q: 'غالي', a: '١٥٠٠ في السنة = أقل من تكلفة طباعة منيو كل شهرين، وبيتعدل في دقيقة.' },
        { q: 'عندي سيستم', a: 'سيستمك فيه منيو العميل يشوفه من موبايله؟ لو لأ، ده مش بديل للسيستم، ده حاجة تانية.' },
        { q: 'مش محتاج', a: 'لو بتطبع منيو جديد كل مرة تغيّر سعر، جرب أسبوع بلينك واحد.' },
        { q: 'هفكر', a: 'ديمو باسم مكانك جاهز في يوم — شوفه وبعدها قرر.' }
      ],
      where: [
        'الكافيهات اللي لسه بمنيو ورق أو منيو PDF على فيسبوك.',
        'جروبات «كافيهات مصر» و«مطاعم» — ابحث بكلمة «منيو» واسأل في كومنت.',
        'موردين الكافيهات والمطاعم.',
        'معارفك: أول ٣ أماكن من أصحابك.'
      ],
      follow: [
        { when: 'أول رد', what: 'اسأل: عندك منيو إلكتروني حاليًا؟ وابعت لينك الديمو.' },
        { when: 'بعد يومين', what: 'ابعت ديمو معمول باسم المكان (ده اللي بيوصل).' },
        { when: 'بعد أسبوع', what: 'عرض: «لو عايز، بنعمله في يوم بـ١٥٠٠ في السنة». وبعدها بلاش متابعة.' }
      ],
      leads: true
    },
    {
      id: 'store', name: 'المتاجر الإلكترونية', tag: 'متجر أونلاين', icon: 'S',
      page: 'https://bytetechsuite.com/ecommerce-store.html',
      hook: 'مش موقع وخلاص — متجر يظهر في جوجل ويجيب مبيعات.',
      audience: {
        type: 'محلات أجهزة كهربائية، ملابس، مستحضرات، مستلزمات منزلية — بتبيع دلوقتي على فيسبوك وواتساب',
        size: 'من محل واحد لـ ٥ فروع',
        who: 'صاحب المحل'
      },
      msg: 'أهلاً بحضرتك، إحنا عملنا متاجر إلكترونية شغالة فعلًا، ودي حاجاتها:\n• متجر بهوية المحل: أقسام، سلة، كوبونات خصم\n• شحن لكل المحافظات وبيانات شحن\n• لوحة تحكم تضيف وتعدل المنتجات والطلبات\n• العميل يثبّت المتجر على موبايله ويوصله إشعار ورسالة SMS بالعروض\n• المتجر ظاهر في جوجل لما العميل يدور على المنتج\nمن أعمالنا: cityhomee.com و aqua-bravoo.com\nصفحة الخدمة: https://bytetechsuite.com/ecommerce-store.html\nتحب أعملك ديمو سريع؟',
      posts: [
        { t: 'لما حد بيدور على «سعر [منتج]» في جوجل، بيطلع مين؟ لو مش انت، المتجر بيجيب العميل ده.', v: 'سكرين من نتيجة بحث جوجل وفيها متجر من متاجرنا.' },
        { t: 'البيع على واتساب مريح، بس كل رسالة بتضيع لما المحل يقفل. المتجر بيبيع وانت نايم.', v: 'موبايل بيعرض متجر، وتحته إشعار «طلب جديد».' },
        { t: 'العميل اللي بيثبّت المتجر على موبايله بيرجع تاني — إشعار بالعرض وبس.', v: 'شاشة إشعار خصم على موبايل.' }
      ],
      objections: [
        { q: 'غالي', a: 'قارنه بتكلفة إعلان شهري بيديك عميل مرة واحدة؛ المتجر بيفضل شغال.' },
        { q: 'عندي سيستم', a: 'سيستمك بيبيع أونلاين؟ لو لأ، المتجر بيكمّل السيستم مش بيستبدله.' },
        { q: 'مش محتاج', a: 'لو كل مبيعاتك من ناس بتعرفها، ماشي. لو بتبيع لناس جديدة، جوجل هو أول باب.' },
        { q: 'هفكر', a: 'خد ديمو على ١٠ منتجات من عندك وشوف شكله.' }
      ],
      where: [
        'جروبات بيع مستلزمات وأجهزة، وصفحات بتشتغل «اطلب في الخاص».',
        'موردين ومحلات جملة.',
        'شركات الشيبنج والتوصيل (شراكة).',
        'معارفك اللي عندهم محل ولسه على فيسبوك بس.'
      ],
      follow: [
        { when: 'أول رد', what: 'اسأل: بتبيع أونلاين حاليًا؟ وكام منتج؟' },
        { when: 'بعد يومين', what: 'ابعت متجر من أعمالنا (cityhomee.com) وسكرين من لوحة التحكم.' },
        { when: 'بعد أسبوع', what: 'عرض ديمو بـ١٠ منتجات من عنده.' }
      ]
    },
    {
      id: 'web', name: 'مواقع الشركات', tag: 'موقع تعريفي', icon: 'W',
      page: 'https://bytetechsuite.com/website-development.html',
      hook: 'عميل بيدور عليك على جوجل ومش لاقيك.',
      audience: {
        type: 'شركات ومكاتب: مقاولات، محاسبة، استشارات، مراكز تعليمية، عيادات',
        size: 'من مكتب صغير لشركة ٥٠ موظف',
        who: 'المدير أو صاحب الشركة'
      },
      msg: 'أهلاً بحضرتك، إحنا بنعمل مواقع شركات، ودي حاجاتها:\n• موقع سريع بيتفتح على الموبايل\n• صفحات الخدمات والأعمال وبيانات التواصل\n• مهيأ لمحركات البحث عشان تظهر لما حد يدور على خدماتك\n• نموذج تواصل وواتساب مباشر\n• تقدر تعدل المحتوى بعد التسليم\nصفحة الخدمة: https://bytetechsuite.com/website-development.html\nتحب أعملك ديمو سريع؟',
      posts: [
        { t: 'مش موقع وخلاص. الموقع اللي مش ظاهر في جوجل زي كارت بيزنس في درج مقفول.', v: 'سكرين من بحث جوجل بظهور موقع شركة.' },
        { t: 'عميل بيسأل عن شغلك، وانت بتبعتله لينك؟ أحسن من ١٠ صور على واتساب.', v: 'موبايل بيفتح موقع شركة، وتحته لينك في شات واتساب.' },
        { t: 'الموقع بيرد على العميل وانت مش موجود: الخدمات، الأعمال، ورقم التواصل في مكان واحد.', v: 'سكرين من صفحة خدمات + زرار واتساب.' }
      ],
      objections: [
        { q: 'غالي', a: 'موقع واحد بيفضل شغال سنين، وأرخص من إعلان شهر.' },
        { q: 'عندي صفحة فيسبوك', a: 'الصفحة مش بتظهر في جوجل بنفس الشكل، والموقع بيبقى المرجع الرسمي.' },
        { q: 'مش محتاج', a: 'لو كل عملائك بيجولك بالكلام، ماشي. لو بتحاول توصل لناس جديدة، ده أول باب.' },
        { q: 'هفكر', a: 'خد نظرة على مواقع عملنا وبعدها قرر.' }
      ],
      where: [
        'مكاتب ومقاولات بتشتغل من غير موقع — ابحث على فيسبوك «مكتب مقاولات» وشوف مين عنده موقع.',
        'معارض وملتقيات الأعمال.',
        'محاسبين ومحامين ومهندسين بيشتغلوا لحسابهم.',
        'معارفك من أي شركة صغيرة.'
      ],
      follow: [
        { when: 'أول رد', what: 'اسأل: عندك موقع حاليًا؟ وابعت لينك موقع من أعمالك.' },
        { when: 'بعد يومين', what: 'ابعت ملاحظة واحدة على ظهوره في جوجل (مش عرض كامل).' },
        { when: 'بعد أسبوع', what: 'عرض ديمو لصفحة واحدة باسم شركته.' }
      ]
    }
  ];

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const fmtNum = n => new Intl.NumberFormat('ar-EG').format(n);
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function longDate() {
    const d = new Date();
    return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function shortDate(iso) {
    if (!iso) return '';
    const [, m, d] = iso.split('-').map(Number);
    return `${fmtNum(d)} ${AR_MONTHS[m - 1] || ''}`;
  }
  function dueLabel(iso) {
    if (!iso) return null;
    const t = todayISO();
    if (iso === t) return { txt: 'النهاردة', soon: true };
    const d1 = new Date(iso + 'T00:00:00'), d2 = new Date(t + 'T00:00:00');
    const diff = Math.round((d1 - d2) / 86400000);
    if (diff === 1) return { txt: 'بكرة', soon: true };
    if (diff < 0) return { txt: `متأخر ${fmtNum(Math.abs(diff))} يوم`, soon: true };
    return { txt: shortDate(iso), soon: diff <= 2 };
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  async function copyText(txt) {
    try {
      await navigator.clipboard.writeText(txt);
      toast('اتنسخ ✓');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('اتنسخ ✓'); }
      catch { toast('مش قادر أنسخ، علم على النص وانسخه'); }
      ta.remove();
    }
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2000);
  }

  /* ---------- state ---------- */
  let data = read(K_TASKS, null) || FALLBACK;
  let done = new Set(read(K_DONE, []));
  let skillDone = new Set(read(K_SKILLS, []));
  let openSkill = read(K_OPEN, null);
  let mkDetail = null;
  const hashParts = (location.hash || '').replace('#', '').split('/');
  const hashTab = hashParts[0];
  let tab = ['tasks', 'skills', 'company', 'marketing'].includes(hashTab) ? hashTab : 'tasks';
  mkDetail = hashParts[1] || null;
  let filter = 'الكل';

  const iconCheck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

  /* ---------- tasks view ---------- */
  function filteredTasks() {
    const t = todayISO();
    let list = data.tasks.slice();
    if (filter === 'النهاردة') list = list.filter(x => x.due === t);
    else if (filter !== 'الكل') list = list.filter(x => x.category === filter);
    const weight = x => (x.priority === 'high' ? 0 : 1);
    return list.sort((a, b) => {
      const da = done.has(a.id), db = done.has(b.id);
      if (da !== db) return da ? 1 : -1;
      if (a.due && b.due && a.due !== b.due) return a.due < b.due ? -1 : 1;
      if (!!a.due !== !!b.due) return a.due ? -1 : 1;
      return weight(a) - weight(b);
    });
  }

  function taskHTML(t) {
    const isDone = done.has(t.id);
    const due = dueLabel(t.due);
    return `
      <div class="task cat-${esc(t.category)} ${isDone ? 'done' : ''}" data-task="${esc(t.id)}">
        <button class="check" data-toggle="${esc(t.id)}" aria-label="${isDone ? 'إرجاع' : 'خلصت'}">${iconCheck}</button>
        <div class="task-body">
          <p class="task-title">${esc(t.title)}</p>
          <div class="task-meta">
            <span class="tag">${esc(t.category)}</span>
            ${due ? `<span class="tag due ${due.soon ? 'soon' : ''}">${due.txt}</span>` : ''}
            ${t.priority === 'high' && !isDone ? '<span class="tag p-high">مهم</span>' : ''}
            ${t.source ? `<span class="tag">${esc(t.source)}</span>` : ''}
          </div>
          ${t.link ? `<a class="task-link" href="${esc(t.link)}" target="_blank" rel="noopener">افتح الرابط ↗</a>` : ''}
        </div>
      </div>`;
  }

  function tasksView() {
    const all = data.tasks;
    const total = all.length;
    const doneCount = all.filter(t => done.has(t.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    const todayCount = all.filter(t => t.due === todayISO() && !done.has(t.id)).length;
    const list = filteredTasks();
    const open = list.filter(t => !done.has(t.id));
    const closed = list.filter(t => done.has(t.id));

    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>أهلاً هاني</h1>
            <p>${todayCount ? `عندك ${fmtNum(todayCount)} تاسك مستني النهاردة` : 'مفيش حاجة مستعجلة النهاردة'}</p>
          </div>
          <span class="hero-date">${longDate()}</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>${fmtNum(open.length)}</b><span>مفتوح</span></div>
          <div class="stat"><b>${fmtNum(doneCount)}</b><span>خلصت</span></div>
          <div class="stat"><b>${fmtNum(pct)}٪</b><span>الإنجاز</span></div>
        </div>
        <div class="bar" style="margin-top:14px"><i style="width:${pct}%"></i></div>
      </section>

      <div class="section-title"><b>التاسكات</b><span>${data.updated ? 'آخر تحديث ' + shortDate(data.updated.slice(0, 10)) : 'نسخة أوفلاين'}</span></div>
      <div class="chips">
        ${['الكل', 'النهاردة', 'تقديمات', 'شغل', 'تعلّم', 'شخصي'].map(f =>
          `<button class="chip ${filter === f ? 'on' : ''}" data-filter="${f}">${f}</button>`).join('')}
      </div>
      <div class="task-list">
        ${open.length ? open.map(taskHTML).join('') : `<div class="empty"><b>خلصت اللي في القسم ده</b>مفيش تاسكات مفتوحة هنا دلوقتي.</div>`}
        ${closed.length ? `<div class="section-title" style="margin:14px 2px 6px"><span>خلصتها (${fmtNum(closed.length)})</span></div>` : ''}
        ${closed.map(taskHTML).join('')}
      </div>`;
  }

  /* ---------- skills view ---------- */
  function skillStats(s) {
    const total = s.items.length;
    const d = s.items.filter(i => skillDone.has(`${s.id}:${i.id}`)).length;
    return { total, d, pct: total ? Math.round((d / total) * 100) : 0 };
  }

  function skillsView() {
    const allItems = SKILLS.reduce((n, s) => n + s.items.length, 0);
    const allDone = SKILLS.reduce((n, s) => n + s.items.filter(i => skillDone.has(`${s.id}:${i.id}`)).length, 0);
    const pct = allItems ? Math.round((allDone / allItems) * 100) : 0;

    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>خطة المهارات</h1>
            <p>علّم اللي خلصته، والباقي بيفضل مستني</p>
          </div>
          <span class="hero-date">${fmtNum(pct)}%</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>${fmtNum(allDone)}</b><span>خلصتها</span></div>
          <div class="stat"><b>${fmtNum(allItems - allDone)}</b><span>فاضلة</span></div>
          <div class="stat"><b>${fmtNum(SKILLS.length)}</b><span>مهارات</span></div>
        </div>
        <div class="bar" style="margin-top:14px"><i style="width:${pct}%"></i></div>
      </section>

      <div class="section-title"><b>المهارات</b><span>التقدم محفوظ على الموبايل</span></div>
      ${SKILLS.map(s => {
        const st = skillStats(s);
        const open = openSkill === s.id;
        return `
        <article class="skill ${open ? 'open' : ''}" data-skill="${s.id}">
          <button class="skill-head" type="button" data-toggle-skill="${s.id}" aria-expanded="${open}">
            <span class="skill-badge">${s.badge}</span>
            <span class="skill-main">
              <span class="skill-name">${esc(s.name)}</span>
              <span class="skill-sub">${esc(s.sub)} — ${fmtNum(st.d)} من ${fmtNum(st.total)}</span>
            </span>
            <span class="skill-pct">${st.pct === 100 ? 'تم ✓' : fmtNum(st.pct) + '٪'}</span>
          </button>
          <div class="bar" style="margin:0 14px 0"><i style="width:${st.pct}%"></i></div>
          <div class="skill-body">
            ${s.items.map(i => {
              const key = `${s.id}:${i.id}`;
              const d = skillDone.has(key);
              return `<div class="sub ${d ? 'done' : ''}">
                <button class="check" data-skill-toggle="${key}" aria-label="${d ? 'إرجاع' : 'اتعلمت'}">${iconCheck}</button>
                <span class="sub-text">${esc(i.t)}</span>
              </div>`;
            }).join('')}
          </div>
        </article>`;
      }).join('')}`;
  }


  /* ---------- marketing ---------- */
  function marketingView() {
    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>التسويق</h1>
            <p>لكل نظام: عميله مين، إزاي تكلمه، وإيه اللي ترد بيه</p>
          </div>
          <span class="hero-date">${fmtNum(MARKETING.length)} أنظمة</span>
        </div>
      </section>

      <div class="section-title"><b>الأنظمة</b><span>دوس على أي واحد</span></div>
      <div class="mk-list">
        ${MARKETING.map(m => `
          <button class="mcard" type="button" data-mk="${m.id}">
            <span class="mcard-ico">${m.icon}</span>
            <span class="mcard-txt"><b>${esc(m.name)}</b><span>${esc(m.hook)}</span></span>
            <span class="mcard-arrow">‹</span>
          </button>`).join('')}
      </div>

      <div class="section-title"><b>أصول جاهزة</b><span>من الشغل اللي اتعمل</span></div>
      ${ASSETS.map(a => `
        <div class="asset">
          <span class="asset-ico ${a.warn ? 'warn' : ''}"></span>
          <span class="asset-txt">${esc(a.t)}<small>${a.warn ? 'محتاج موافقة قبل الاستخدام' : 'جاهز'}</small></span>
          <span class="pill ${a.warn ? 'warn' : ''}">${a.warn ? 'معلّق' : 'جاهز'}</span>
        </div>`).join('')}`;
  }


  function leadMsg(l) {
    return 'أهلاً بحضرتك، إحنا بنعمل منيو رقمي للكافيهات والمطاعم: منيو بالعربي والإنجليزي بأقسام وصور، الضيف يفتحه من الموبايل ويبعت طلبه على واتساب المحل، وتغيّر السعر أو توقف صنف في ثانية من غير طباعة.\n'
      + (l.line || '') + '\n'
      + 'السعر ١٥٠٠ جنيه في السنة، والتسليم في يوم.\n'
      + 'تحب أوريك ديمو سريع؟ https://menu-ochre-phi.vercel.app/';
  }

  function leadsBlock() {
    return `
      <div class="section-title"><b>قايمة العملاء</b><span>${fmtNum(MENU_LEADS.length)} كافيه ومطعم</span></div>
      <p class="hintline">أرقام من صفحات جوجل ماب. الرسالة جاهزة لكل واحد باسمه — افتح واتساب وانسخ.</p>
      <button class="btn btn-ghost btn-sm btn-wide" type="button" data-copy-leads="all">انسخ القايمة كلها</button>
      ${MENU_LEADS.map((l, i) => `
        <div class="lead">
          <div class="lead-top">
            <b>${esc(l.name)}</b>
            <span class="lead-n">${fmtNum(l.n)}</span>
          </div>
          <div class="lead-area">${esc(l.area)}</div>
          ${l.note ? `<div class="lead-note">${esc(l.note)}</div>` : ''}
          <div class="lead-actions">
            ${l.phone ? `<a class="lead-btn" href="https://wa.me/2${l.phone}" target="_blank" rel="noopener">واتساب ${esc(l.phone)}</a>` : ''}
            ${l.map ? `<a class="lead-btn" href="${l.map}" target="_blank" rel="noopener">الماب</a>` : ''}
            <button class="lead-btn copy" type="button" data-lead-msg="${i}">انسخ الرسالة</button>
          </div>
        </div>`).join('')}`;
  }

  function marketingDetail(id) {
    const m = MARKETING.find(x => x.id === id);
    if (!m) return marketingView();
    return `
      <button class="back" type="button" data-mk-back>‹ رجوع للتسويق</button>

      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>${esc(m.name)}</h1>
            <p>${esc(m.hook)}</p>
          </div>
          <span class="hero-date">${esc(m.tag)}</span>
        </div>
      </section>

      <div class="section-title"><b>١. العميل المستهدف</b></div>
      <div class="kv"><span>النشاط</span><b>${esc(m.audience.type)}</b></div>
      <div class="kv"><span>الحجم</span><b>${esc(m.audience.size)}</b></div>
      <div class="kv"><span>صاحب القرار</span><b>${esc(m.audience.who)}</b></div>

      <div class="section-title"><b>٢. الهوك والرسالة الجاهزة</b></div>
      <div class="hookbox">«${esc(m.hook)}»</div>
      <pre class="msg" id="msg-${m.id}">${esc(m.msg)}</pre>
      <div class="row-btns">
        <button class="btn btn-ghost btn-sm" type="button" data-copy="msg-${m.id}">انسخ الرسالة</button>
        <a class="btn btn-ghost btn-sm" href="${m.page}" target="_blank" rel="noopener">صفحة النظام ↗</a>
      </div>

      <div class="section-title"><b>٣. ٣ بوستات جاهزة</b></div>
      ${m.posts.map((p, i) => `
        <div class="post">
          <div class="post-n">بوست ${fmtNum(i + 1)}</div>
          <p class="post-t" id="post-${m.id}-${i}">${esc(p.t)}</p>
          <p class="post-v">الفكرة البصرية: ${esc(p.v)}</p>
          <button class="linkbtn" type="button" data-copy="post-${m.id}-${i}">انسخ النص</button>
        </div>`).join('')}

      <div class="section-title"><b>٤. الاعتراضات وردودها</b></div>
      ${m.objections.map(o => `
        <div class="obj">
          <div class="obj-q">«${esc(o.q)}»</div>
          <div class="obj-a">${esc(o.a)}</div>
        </div>`).join('')}

      <div class="section-title"><b>٥. منين تجيب العملاء</b></div>
      <ul class="bullets">${m.where.map(w => `<li>${esc(w)}</li>`).join('')}</ul>

      <div class="section-title"><b>٦. خطة المتابعة</b></div>
      ${m.follow.map(f => `
        <div class="step"><span class="step-when">${esc(f.when)}</span><span class="step-what">${esc(f.what)}</span></div>`).join('')}

      ${m.leads ? leadsBlock() : ''}

      <a class="site-link" href="${m.page}" target="_blank" rel="noopener">افتح صفحة النظام على الموقع ↗</a>`;
  }

  /* ---------- company view ---------- */
  function companyView() {
    return `
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>ByteTech Solutions</h1>
            <p>٦ أنظمة شغالة، ٤ قطاعات، مواقع ومتاجر</p>
          </div>
          <span class="hero-date">bytetechsuite.com</span>
        </div>
        <div class="hero-stats">
          <div class="stat accent"><b>٦</b><span>أنظمة شغالة</span></div>
          <div class="stat"><b>٤</b><span>قطاعات</span></div>
          <div class="stat"><b>+٣٠ ألف</b><span>صنف في Byte POS</span></div>
        </div>
      </section>

      <div class="section-title"><b>البروجكتس</b><span>كل واحد ليه صفحة</span></div>
      <div class="proj-grid">
        ${PROJECTS.map(p => `
          <a class="proj" href="${p.link}" target="_blank" rel="noopener">
            <span class="proj-ico">${p.icon}</span>
            <span class="proj-txt"><b>${esc(p.name)}</b><span>${esc(p.desc)}</span></span>
            <span class="proj-arrow">↗</span>
          </a>`).join('')}
      </div>

      <a class="site-link" href="https://bytetechsuite.com/" target="_blank" rel="noopener">افتح موقع ByteTech ↗</a>`;
  }

  /* ---------- render ---------- */
  function render() {
    document.querySelectorAll('.tab[data-tab]').forEach(b => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const view = $('#view');
    if (tab === 'tasks') view.innerHTML = tasksView();
    else if (tab === 'skills') view.innerHTML = skillsView();
    else if (tab === 'company') view.innerHTML = companyView();
    else view.innerHTML = mkDetail ? marketingDetail(mkDetail) : marketingView();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function renderTasksOnly() {
    if (tab === 'tasks') render();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      tab = tabBtn.dataset.tab;
      try { history.replaceState(null, '', '#' + tab); } catch {}
      document.querySelectorAll('.tab').forEach(b => {
        const on = b.dataset.tab === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      render();
      return;
    }

    const f = e.target.closest('[data-filter]');
    if (f) { filter = f.dataset.filter; render(); return; }

    const tgl = e.target.closest('[data-toggle]');
    if (tgl) {
      const id = tgl.dataset.toggle;
      if (done.has(id)) done.delete(id); else { done.add(id); toast('تمام، اتشالت من القايمة ✓'); }
      write(K_DONE, [...done]);
      renderTasksOnly();
      return;
    }

    const sk = e.target.closest('[data-toggle-skill]');
    if (sk) {
      openSkill = openSkill === sk.dataset.toggleSkill ? null : sk.dataset.toggleSkill;
      write(K_OPEN, openSkill);
      render();
      return;
    }

    const st = e.target.closest('[data-skill-toggle]');
    if (st) {
      const key = st.dataset.skillToggle;
      if (skillDone.has(key)) skillDone.delete(key); else skillDone.add(key);
      write(K_SKILLS, [...skillDone]);
      render();
      return;
    }

    const mk = e.target.closest('[data-mk]');
    if (mk) { mkDetail = mk.dataset.mk; render(); window.scrollTo(0, 0); return; }

    if (e.target.closest('[data-mk-back]')) { mkDetail = null; render(); window.scrollTo(0, 0); return; }

    const lm = e.target.closest('[data-lead-msg]');
    if (lm) { copyText(leadMsg(MENU_LEADS[+lm.dataset.leadMsg])); return; }

    const cl = e.target.closest('[data-copy-leads]');
    if (cl) {
      const all = MENU_LEADS.map(l => `${l.n}. ${l.name} — ${l.area} — ${l.phone || 'بدون رقم'} — ${l.map || ''}`).join('\n');
      copyText(all);
      return;
    }

    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const el = document.getElementById(cp.dataset.copy);
      if (el) copyText(el.innerText || el.textContent || '');
      return;
    }

    if (e.target.closest('[data-close-sheet]')) { closeSheet(); return; }
  });

  /* ---------- tasks data ---------- */
  async function loadTasks(bust) {
    try {
      const url = TASKS_URL + (bust ? `?t=${Date.now()}` : '');
      const res = await fetch(url, { cache: bust ? 'reload' : 'default' });
      if (!res.ok) throw new Error(res.status);
      const json = await res.json();
      if (!json || !Array.isArray(json.tasks)) throw new Error('bad shape');
      data = json;
      write(K_TASKS, json);
      if ($('#brandSub')) $('#brandSub').textContent = 'ByteTech Hub';
    } catch {
      if (!read(K_TASKS, null)) data = FALLBACK;
    }
  }

  const refreshBtn = $('#refreshBtn');
  refreshBtn.addEventListener('click', async () => {
    refreshBtn.classList.add('spin');
    await loadTasks(true);
    refreshBtn.classList.remove('spin');
    render();
    toast('اتحدثت ✓');
  });

  /* ---------- call sheet ---------- */
  const sheet = $('#sheet');
  const PLAY = 'https://play.google.com/store/apps/details?id=co.instinct.mobile';
  const APPLE = 'https://apps.apple.com/us/app/instinct-personal-assistant/id6759595676';

  function openSheet() {
    const ua = navigator.userAgent;
    $('#storeLink').href = /iPhone|iPad|iPod/i.test(ua) ? APPLE : PLAY;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
  }

  $('#callBtn').addEventListener('click', openSheet);
  $('#openAppBtn').addEventListener('click', () => {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) {
      let left = false;
      const t = setTimeout(() => { if (!left) window.location.href = PLAY; }, 1200);
      document.addEventListener('visibilitychange', () => { if (document.hidden) { left = true; clearTimeout(t); } });
      window.location.href = 'intent://#Intent;package=co.instinct.mobile;end';
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      window.location.href = APPLE;
    } else {
      window.open('https://instinct.com/', '_blank', 'noopener');
    }
  });
  $('#copyMsgBtn').addEventListener('click', async () => {
    const msg = 'هاني من تطبيق الـ Hub: ';
    try {
      await navigator.clipboard.writeText(msg);
      toast('اتنسخت — الصقها في الشات');
    } catch {
      toast('مش قادر أنسخ، اكتب رسالتك في الشات');
    }
  });

  /* ---------- init ---------- */
  loadTasks(false).then(() => {
    if (!data.updated) data = { ...data, updated: new Date().toISOString() };
    render();
  });
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
