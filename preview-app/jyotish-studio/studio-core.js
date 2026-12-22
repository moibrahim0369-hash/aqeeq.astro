/* Aqeeq Jyotish Studio: additive workspace, no ephemeris or prediction rules. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.AqJyotishStudio=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const raw={"individual":[["charts","الخرائط والحسابات","orbit","D1 · Vargas · Shadbala · Ashtakavarga",["الخريطة الميلادية D1","خريطتا الشمس والقمر","الخرائط التقسيمية المتاحة حتى D60","مواقع الكواكب والدرجات","الناكشاترا والبادة","حكام البيوت والنظرات الفيدية","قوة الكواكب — Shadbala","نقاط الأبراج — Ashtakavarga","الكرامات واليوغات","البانتشانغا — Panchanga (يتطلب ربطًا)","أرودها لاغنا — Arudha Lagna (يتطلب تحققًا)","حالات الكواكب — Avasthas (يتطلب تحققًا)"]],["birth","الميلاد والطفولة والجذور الأولى","birth","D1 · D12 · Lagna · Moon",["الطالع وطبيعة البدايات","الشمس والقمر عند الميلاد","المريخ والطاقة المبكرة","الناكشاترا وظروف النشأة","البيئة العائلية والأمان المبكر","البيوت الأول والرابع والثامن والثاني عشر","التوقيت المبكر من الداشا","حدود استنتاج ظروف الولادة من الخريطة","جانما ناكشاترا — Janma Nakshatra","تيثي الميلاد — Janma Tithi (يتطلب ربطًا)"]],["identity","الشخصية والهوية والأسرار النفسية","person","D1 · Chandra · Surya",["الطالع وحاكمه","الشمس — الهوية والإرادة","القمر — النفس والمشاعر","المريخ — الدافع والغضب","عطارد — العقل والتواصل","المشتري — الحكمة والمعتقدات","الزهرة — الحب والقيم","زحل — المسؤولية والقيود","راهو — الرغبات والطموح","كيتو — الانفصال والتجارب المألوفة","الشخصية الخفية والظل","المواهب والمخاوف والعقبات"]],["love","الزواج والمصير العاطفي","heart","D1 · D9 · Dasha · Manglik",["طبيعة الشخص في الحب","الانجذاب الجنسي والعاطفي","صفات الشريك المحتمل","ظروف التعارف","الحب والزواج التقليدي","الخصوصية والعلاقات غير التقليدية","تأخر الزواج","تحديات الاستقرار والانفصال","النافامشا D9","داراكاراكا وأوبابادا لاغنا — Darakaraka / Upapada Lagna (يتطلب تحققًا)","الفترات المرشحة للارتباط","الحياة الزوجية"]],["karma","الكارما والأجداد","karma","D1 · D12 · D60",["راهو وكيتو — العقدتان القمريتان","كارما زحل — Shani","دال الروح — Atmakaraka","كارما الأجداد — Pitru Dosha","الموروث العائلي","التعلق والتحرر","الاختبارات المتكررة","D60 — الأنماط العميقة (مشروط بدقة الوقت)"]],["dosha","الدوشا واليوغات والعقبات","shield","Dosha · Yoga · Moksha",["Manglik Dosha","Pitru Dosha","Kaal Sarpa Yoga","Guru Chandal Yoga","Grahan Dosha","Shrapit Yoga","Kemadruma Yoga","شروط التخفيف والإلغاء","اليوغات الداعمة"]],["wealth","المال والثروة والممتلكات","coins","D1 · D2 · D4 · D11",["خريطة الثروة D2","مصادر المال","يوغات الثروة — Dhana Yoga","المال المشترك والميراث","العقبات والأنماط المالية","العمل الحر والتجارة","المكاسب والممتلكات","الفترات الداعمة ماليًا"]],["career","المهنة والسلطة والمكانة","career","D1 · D5 · D10 · Shadbala",["الخريطة المهنية D10","المجالات المهنية","المواهب العملية","القيادة والسلطة","الشهرة والظهور","الوظيفة والعمل الحر","العلاقة بالمؤسسات","العقبات والتحولات المهنية"]],["family","العائلة والأجداد والأبناء","family","D1 · D3 · D4 · D7 · D12",["العلاقة بالأم","العلاقة بالأب","الإخوة والأقارب","الموروث الأسري","الأبوة والأمومة","الأبناء والإبداع","المنزل والسكن والاستقرار"]],["spirit","الروحانية والأسرار الباطنية","moon","D1 · D9 · D20 · Moksha",["الخريطة الروحية D20","الدارما ورسالة الحياة","الموكشا والتحرر","الحدس والحساسية الروحية","التعلق والاستنزاف","الخوف من الحسد والطاقات السلبية","الحدود الشخصية","الانجذاب للعلوم الباطنية","العقبات الروحية","الممارسات التأملية"]],["education","التعليم والمعرفة والمواهب","book","D1 · D24 · Mercury · Jupiter",["خريطة التعليم D24","قدرات التعلم","المواهب الفكرية والإبداعية","التخصص والمعرفة","العقبات الدراسية","التعليم ونقل المعرفة"]],["cycles","دورات العمر والتحولات المصيرية","time","Vimshottari · Sade Sati · Gochar",["الداشا الكبرى Mahadasha","الداشا الفرعية Antardasha","الداشا الدقيقة Pratyantardasha","المراحل العمرية الرئيسية","دورات سادي ساتي","الفترات الداعمة للزواج والمال والمهنة","الفترات الأكثر تحديًا","التحولات والدروس","تشَرا داشا — Chara Dasha (مرحلة لاحقة)","يوغيني داشا — Yogini Dasha (مرحلة لاحقة)"]],["summary","الخلاصة الكبرى للخريطة","book","ربط الدلالات المتكررة",["أقوى الدلالات","المواهب الأساسية","العقبات المحورية","الفرص","الدروس الكرمية","الخلاصة الشخصية"]]],"pair":[["chemistry","الانجذاب الجنسي والجسدي","heart","Mars · Venus · D1",["الكيمياء الجسدية","الحميمية والرغبة","الانجذاب مقابل الالتزام"]],["emotions","التوافق العاطفي والنفسي","person","Moon · Venus · Nakshatra",["الأمان العاطفي","الاحتياجات المتبادلة","التواصل"]],["commitment","الزواج والاستمرارية","heart","D1 · D9",["قابلية الالتزام","طبيعة الشراكة","الخصوصية والعلاقات غير التقليدية","تحديات الاستقرار"]],["pairkarma","التوافق الكرمي والصراعات","karma","Rahu · Ketu · Saturn",["دروس العلاقة","التعلق والصراع","الغيرة والسيطرة"]],["traditional","التوافق الزوجي التقليدي","shield","Ashtakoota · Manglik",["أشتاكوتا غونا ميلان — Ashtakoota Guna Milan (36 Guna)","تاميل بوروتام — Tamil 10 Porutham","مانجليك الطرفين","الدلالات الداعمة والمعارضة"]],["pairtime","توقيت التحولات في العلاقة","time","Dasha · Gochar للطرفين",["الفترات المرشحة للتقارب","فترات التوتر","تزامن الداشا"]]],"forecast":[["annual","القراءة السنوية","time","Varshaphala · Dasha · Gochar",["العودة الشمسية الفيدية","الداشا النشطة خلال السنة","العبورات السنوية","المال والمهنة","الحب والزواج","الفترات الداعمة والتحديات","مونثا — Muntha","تاجيكا — Tajika"]],["monthly","القراءة الشهرية","time","Pratyantardasha · Gochar",["الداشا الدقيقة","العبورات الشهرية","النوافذ الزمنية","الأبواب الأكثر تأثرًا"]],["saturn","سادي ساتي ودورات زحل","moon","Saturn · Moon",["شاني سادي ساتي — Shani Sade Sati","بداية ونهاية المرحلة","دلالات الفترة"]]]};
// Additive editorial inventory. Existing positional IDs never move; every new
// topic has an explicit durable key and a declared evidence route.
const topic=(id,title,houses=[],planets=[],charts=[],extra={})=>({id,title,evidence:{houses,planets,charts,...extra}});
const additions={
 birth:[topic("birth-childhood-phases","مراحل الطفولة والتحولات المبكرة",[1,4,9],["moon","saturn"],[12],{timeline:true})],
 identity:[
 topic("identity-defenses","ردود الفعل وآليات الدفاع",[1,4,8,12],["moon","mars","saturn"]),
 topic("identity-rejection","التعامل مع الرفض والخوف من الفشل",[1,5,8],["moon","saturn"]),
 topic("identity-attachment","التعلق والاستقلال والحدود النفسية",[1,7,12],["moon","venus","node"]),
 topic("identity-contradictions","التناقضات الخفية وصورة الذات أمام الناس",[1,10,11],["sun","moon"]),
 topic("identity-resilience","المرونة وتطوير الذات واستعادة القوة",[3,6,8],["mars","saturn","jupiter"])],
 love:[
 topic("love-language","لغة الحب والاحتياجات العاطفية",[5,7],["moon","venus"],[9]),
 topic("love-boundaries","الثقة والغيرة والخصوصية والحدود",[7,8,12],["moon","mars","venus"]),
 topic("love-intimacy","الحميمية لدى البالغين والانسجام والاختلافات",[5,7,8,12],["venus","mars"],[9]),
 topic("love-recovery","التعافي بعد الانفصال وإعادة بناء العلاقة",[7,8,12],["moon","saturn"]),
 topic("love-partner-responsibility","المسؤوليات المشتركة والقيم والحياة المنزلية",[4,7,8],["venus","jupiter"],[9])],
 karma:[
 topic("karma-maternal-paternal","الموروث من جهتي الأم والأب",[4,9,12],["moon","sun","saturn"],[12,40,45]),
 topic("karma-choices","الاختيارات المتكررة والمسؤولية الشخصية",[1,6,8,12],["saturn","node","ketu"])],
 wealth:[
 topic("wealth-spending","الإنفاق والادخار وإدارة الموارد",[2,6,11,12],["venus","saturn"],[2]),
 topic("wealth-debt","الالتزامات والديون والمخاطر المالية",[2,6,8,12],["saturn","mars"]),
 topic("wealth-income-types","أنواع المكاسب: المال والمعرفة والعلاقات والمكانة",[2,9,10,11],["jupiter","mercury"],[2,11]),
 topic("wealth-assets","الممتلكات والإرث والموارد العائلية المشتركة",[2,4,8],["moon","jupiter"],[4])],
 career:[
 topic("career-digital","السوشيال ميديا وصناعة المحتوى والجمهور",[3,5,10,11],["mercury","venus","node"],[10]),
 topic("career-enterprise","ريادة الأعمال والمشروعات والاستقلال المهني",[2,3,7,10,11],["mars","mercury"],[10]),
 topic("career-employment","الوظيفة والمؤسسات والإدارة والمسؤولية",[6,10,11],["sun","saturn"],[10]),
 topic("career-fields","التجارة والتعليم والفنون والتقنية والمجالات المتخصصة",[3,5,9,10],["mercury","venus","jupiter"],[10]),
 topic("career-partners","العلاقات المهنية والتحالفات والشراكات",[7,10,11],["mercury","jupiter"],[10])],
 family:[topic("family-roles","الأدوار الأسرية والرعاية والمسؤوليات",[2,4,5,7],["moon","jupiter"],[7,12])],
 spirit:[
 topic("spirit-beliefs","المعتقدات والشك وتغير الرؤية الدينية والفكرية",[9,12],["jupiter","saturn","ketu"],[20]),
 topic("spirit-meaning","القيم والمعنى والخدمة والتحول الداخلي",[5,9,12],["jupiter","ketu"],[20]),
 topic("spirit-practice","ممارسات تأملية وعملية للتوازن والمسؤولية",[6,9,12],["moon","saturn"],[20])],
 education:[
 topic("education-interruption","استمرارية الدراسة والانقطاع والعودة للتعلم",[4,5,9],["mercury","saturn"],[24],{timeline:true}),
 topic("education-skills","التعلم الذاتي والتأهيل المهني والمهارات الرقمية",[3,6,9,10],["mercury","jupiter"],[24])],
 cycles:[
 topic("cycles-childhood","فترات الطفولة والنضج وتغير الأولويات",[1,4,5],["moon","saturn"],[],{timeline:true}),
 topic("cycles-education","فترات الدراسة والتعلم وإعادة التوجيه",[4,5,9],["mercury","jupiter"],[],{timeline:true}),
 topic("cycles-love","فترات التقارب والارتباط وإعادة تقييم العلاقات",[5,7,8],["venus","saturn"],[],{timeline:true}),
 topic("cycles-money","فترات الموارد والمكاسب وطبيعتها",[2,8,11],["jupiter","venus"],[],{timeline:true}),
 topic("cycles-career","فترات العمل والظهور والتحولات المهنية",[6,10,11],["sun","saturn"],[],{timeline:true}),
 topic("cycles-travel","فترات السفر والانتقال وتغيير البيئة",[3,4,9,12],["moon","node"],[],{timeline:true}),
 topic("cycles-beliefs","فترات البحث عن المعنى والتحول الداخلي",[8,9,12],["jupiter","ketu"],[],{timeline:true}),
 topic("cycles-planetary","دورات المشتري وزحل والعقد القمرية وتفعيل اليوغات",[],[],[],{pending:"حساب دورات إضافية وتفعيل اليوغات زمنيًا لم يُربط بعد"})],
 charts:[
 topic("charts-bhava","Bhava Chalit والبيوت المتقدمة",[],[],[],{pending:"يحتاج حساب Bhava Chalit مستقلًا ومراجعة منهج البيوت"}),
 topic("charts-jaimini","Jaimini · Karakamsha · Chara Karakas · Upapada",[],[],[],{pending:"تحتاج الحسابات الجايمينية المتقدمة ربطًا واختبارًا"}),
 topic("charts-strengths","Bhava Bala · Vimsopaka · Ishta / Kashta",[],[],[],{pending:"تحتاج مؤشرات القوة الإضافية قواعد موثقة"}),
 topic("charts-special-lagnas","Hora / Ghati / Bhava / Indu Lagna · Upagrahas",[],[],[],{pending:"تحتاج الطوالع الخاصة وUpagrahas ربطًا"}),
 topic("charts-relations","العلاقات الطبيعية والمؤقتة والكرامات والاحتراق والتراجع",[1,10],["sun","moon","mars","mercury","jupiter","venus","saturn"],[],{pending:"العلاقات المؤقتة والاحتراق التفصيلي تحتاج اعتمادًا إضافيًا"})],
 chemistry:[topic("chemistry-boundaries","الرغبات والحدود والانسجام الحميم لدى البالغين",[5,7,8,12],["mars","venus","moon"])],
 emotions:[
 topic("emotions-conflict","الخلافات والتواصل وإصلاح سوء الفهم",[3,6,7],["mercury","mars","moon"]),
 topic("emotions-trust","الثقة والاحتياجات والحدود النفسية",[4,7,8],["moon","venus","saturn"])],
 commitment:[
 topic("commitment-home","المنزل والعائلة وتوزيع المسؤوليات",[4,7,8],["moon","venus","saturn"],[9]),
 topic("commitment-values","القيم والمعتقدات وأهداف الحياة المشتركة",[7,9,11],["jupiter","venus"],[9]),
 topic("commitment-finance","الموارد المشتركة والمال وإدارة الخلافات العملية",[2,7,8,11],["mercury","venus"])],
 traditional:[topic("traditional-nadi-bhakoot","نادي وبهاكوت: القواعد وشروط التخفيف",[],[],[],{pending:"يحتاج اعتماد شروط التخفيف التفصيلية لكل مدرسة؛ النتائج التقليدية موجودة بالأشتاكوتا"})],
 pairtime:[topic("pairtime-review","تغير الأولويات وفترات إعادة تقييم الشراكة",[5,7,8,10],["venus","saturn"],[],{timeline:true})],
 annual:[
 topic("annual-domains","البيت والعائلة والتعليم والسفر والمجتمع",[3,4,5,9,11],["moon","jupiter"]),
 topic("annual-inner","الروحانية والضغط والعادات والنمو الشخصي",[6,8,9,12],["moon","saturn"]),
 topic("annual-events","انتقالات الكواكب ومحطات التراجع خلال السنة · Gochar",[],[],[],{timeline:true})],
 monthly:[topic("monthly-domains","الحب والعمل والموارد والعائلة والنمو الشخصي",[2,4,7,10,11],["moon","venus","saturn"],[],{timeline:true})]
};
const extraGroups={
 individual:[
 ["social","الأصدقاء والمجتمع والمنافسة","person","D1 · بيوت 3 / 7 / 11",[
 topic("social-friends","الصداقات والانتماء والثقة",[3,7,11],["moon","mercury"]),
 topic("social-network","الشبكات المهنية والجمهور والتأثير",[3,10,11],["mercury","sun","node"],[10]),
 topic("social-competition","المنافسة والخصومات وإدارة الحدود",[6,7,11],["mars","saturn"]),
 topic("social-support","الحلفاء والتعاون والدعم المتبادل",[7,9,11],["jupiter","venus"])]],
 ["travel","السفر والهجرة والسكن والاغتراب","orbit","D1 · D4 · D9",[
 topic("travel-short","السفر القصير والطويل",[3,9],["mercury","jupiter"]),
 topic("travel-abroad","الاغتراب والهجرة والبيئات الجديدة",[9,12],["moon","node"],[4]),
 topic("travel-home","تغيير السكن والانتماء والاستقرار",[4,12],["moon","saturn"],[4]),
 topic("travel-timing","فترات الانتقال والسفر",[3,4,9,12],["moon","node"],[],{timeline:true})]],
 ["wellbeing","العافية والعادات والضغوط والتحولات","shield","D1 · D6 · D8 · D30",[
 topic("wellbeing-routine","الروتين والعادات والراحة والعناية بالنفس",[1,6,12],["moon","saturn"]),
 topic("wellbeing-stress","الضغط والاستنزاف واستعادة التوازن",[6,8,12],["moon","mars","saturn"]),
 topic("wellbeing-coping","التعامل مع الهروب والعادات المؤذية دون تشخيص",[6,8,12],["moon","node","ketu"]),
 topic("wellbeing-loss","الأزمات والخسائر والمرونة وإعادة بناء الذات",[6,8,12],["saturn","mars"],[8,30]),
 topic("wellbeing-practice","خطوات عملية وتأملية داعمة للتوازن",[1,6,9,12],["moon","jupiter","saturn"])]]
 ],
 pair:[
 ["socialpair","الصداقة والعلاقات العائلية والمهنية","person","D1 للطرفين · بيوت 2 / 3 / 4 / 7 / 10 / 11",[
 topic("socialpair-friends","الصداقة والتعاون والاهتمامات المشتركة",[3,5,11],["moon","mercury"]),
 topic("socialpair-family","العلاقات العائلية والأدوار والحدود",[2,4,7],["moon","saturn"]),
 topic("socialpair-business","الشراكات المهنية والمشروعات والمسؤوليات",[2,7,10,11],["mercury","saturn"],[10]),
 topic("socialpair-growth","القيم وفرص النمو المتبادل",[7,9,11],["jupiter","venus"])]]
 ],
 forecast:[
 ["range","القراءة اليومية والأسبوعية والفترات المخصصة","time","Vimshottari · Gochar · الفترة المحددة",[
 topic("range-priorities","الحالة النفسية والأولويات",[1,4],["moon","sun"]),
 topic("range-love","الحب والزواج والشراكة",[5,7,8],["venus","moon"]),
 topic("range-work","المهنة والعمل والمشروعات",[6,10,11],["mercury","saturn"]),
 topic("range-money","المال والمكاسب والموارد",[2,8,11],["jupiter","venus"]),
 topic("range-study","التعليم والمعرفة والمهارات",[3,5,9],["mercury","jupiter"]),
 topic("range-family","المنزل والعائلة والمسؤوليات",[2,4,5],["moon","saturn"]),
 topic("range-travel","السفر والانتقال",[3,9,12],["moon","node"]),
 topic("range-social","الأصدقاء والعلاقات الاجتماعية",[3,7,11],["mercury","venus"]),
 topic("range-inner","الروحانية وتغير الأولويات",[8,9,12],["jupiter","ketu"]),
 topic("range-stress","الضغوط والعادات والتحديات",[6,8,12],["moon","saturn"]),
 topic("range-opportunities","الفرص والموضوعات الداعمة",[2,5,9,10,11],["jupiter","venus"]),
 topic("range-events","انتقالات الكواكب ومحطات التراجع داخل الفترة · Gochar",[],[],[],{timeline:true}),
 topic("range-practical","خطوات عملية ومراجعة الأولويات",[1,6,10],["mercury","saturn"])]]
 ]
};
// These are names and implementation statuses, not interpretive text/rules.
// Primary references: BPHS Sanskrit ch. 6–7, 29–33, 46; Phaladipika Sanskrit
// (IGNCA edition); Indian Positional Astronomy Centre Panchanga explanation.
const taxonomyRefs=[
 ["بريهات باراشارا هورا شاسترا","https://www.siva.sh/brihat-parashara-hora-shastra/6/1-5"],
 ["باراشارا: الأرودها وبادا البيوت","https://www.siva.sh/brihat-parashara-hora-shastra/29/"],
 ["باراشارا: الكاراكامشا","https://www.siva.sh/brihat-parashara-hora-shastra/33/"],
 ["فالاديبيكا · النص السنسكريتي وترجمته","https://ignca.gov.in/Asi_data/6945.pdf"],
 ["شرح البانتشانغا · مركز الفلك الموضعي بالهند","https://packolkata.imd.gov.in/panchang/en/explanation"]
];
const traditionalTitles={
 "charts-1":"الخريطة الميلادية D1 · Rāśi","charts-2":"خريطتا القمر والشمس · Chandra Lagna / Sūrya Lagna",
 "charts-3":"الخرائط التقسيمية · Vargas حتى D60","charts-4":"مواضع الكواكب ودرجاتها · Graha",
 "charts-5":"منازل القمر وأرباعها · Nakṣatra / Pāda","charts-6":"البيوت وحكامها ونظرات الكواكب · Bhāva / Graha Dṛṣṭi",
 "charts-7":"القوى الست للكواكب · Ṣaḍbala","charts-8":"أشتاكافارغا · Aṣṭakavarga","charts-10":"البانتشانغا · Pañcāṅga",
 "charts-11":"أرودها لاغنا · Ārūḍha Lagna","charts-12":"حالات الكواكب · Graha Avasthā",
 "birth-9":"منزل القمر عند الميلاد · Janma Nakṣatra","birth-10":"اليوم القمري عند الميلاد · Janma Tithi",
 "identity-1":"الطالع وحاكمه · Lagna / Lagna Lord","love-9":"النافامشا D9 · Navāṃśa",
 "love-10":"داراكاراكا وأوبابادا لاغنا · Dārakāraka / Upapada Lagna",
 "karma-1":"راهو وكيتو · Rāhu / Ketu","karma-2":"زحل · Śani (محور الكارما في قراءة عقيق)",
 "karma-3":"دالّ الذات · Ātmakāraka","karma-4":"بيتري دوشا · Pitṛ Doṣa (فحص أولي)",
 "karma-8":"شاشتيامشا D60 · Ṣaṣṭiāṃśa (مشروطة بدقة الوقت)",
 "dosha-1":"مانجليك: دوشا المريخ · Maṅgala Doṣa / Kuja Doṣa","dosha-2":"بيتري دوشا · Pitṛ Doṣa (فحص أولي)",
 "dosha-3":"كال ساربا يوغا · Kāla Sarpa Yoga","dosha-4":"غورو تشاندالا يوغا · Guru Chāṇḍāla Yoga",
 "dosha-5":"غراهان دوشا · Grahaṇa Doṣa","dosha-6":"شرابيت يوغا · Shrapit Yoga","dosha-7":"كيمادرُما يوغا · Kemadruma Yoga",
 "wealth-1":"هورا D2 · Horā","wealth-3":"دانا يوغا: تركيبات الثروة · Dhana Yoga",
 "career-1":"داشامشا D10 · Daśāṃśa","spirit-1":"فيمشامشا D20 · Viṃśāṃśa",
 "spirit-2":"الدارما · Dharma","spirit-3":"الموكشا: التحرر · Mokṣa","education-1":"سِدّهامشا D24 · Siddhāṃśa",
 "cycles-1":"الداشا الكبرى · Mahādaśā","cycles-2":"الداشا الفرعية · Antardaśā","cycles-3":"الداشا الدقيقة · Pratyantardaśā",
 "cycles-5":"سادي ساتي · Sade Sati","cycles-9":"تشارا داشا · Cara Daśā","cycles-10":"يوغيني داشا · Yoginī Daśā",
 "traditional-1":"أشتاكوتا غونا ميلان · Ashtakoota (36 Guṇa)","traditional-2":"التوافق التاميلي · Tamil Porutham (10)",
 "traditional-3":"مانجليك الطرفين · Maṅgala / Kuja Doṣa",
 "annual-1":"العودة الشمسية السنوية · Varṣaphala","annual-3":"العبور السنوي · Gochar",
 "annual-7":"مونثا · Munthā","annual-8":"تاجيكا · Tājika","monthly-2":"العبور الشهري · Gochar"
};
const classicCharts={1:"Rāśi",2:"Horā",3:"Drekkāṇa",4:"Caturthāṃśa",5:"Pañcāṃśa",6:"Ṣaṣṭhāṃśa",7:"Saptāṃśa",8:"Aṣṭāṃśa",9:"Navāṃśa",10:"Daśāṃśa",11:"Ekādaśāṃśa",12:"Dvādaśāṃśa",16:"Ṣoḍaśāṃśa",20:"Viṃśāṃśa",24:"Siddhāṃśa",27:"Bhāṃśa",30:"Triṃśāṃśa",40:"Khavedāṃśa",45:"Akṣavedāṃśa",60:"Ṣaṣṭiāṃśa"};
// Each row is scoped to this workspace. "Indicators" deliberately never means
// that a named combination, personal life event or interpretive rule was proved.
const chapterMethods={
 charts:[
 ["Rāśi · Bhāva · Nakṣatra / Pāda","linked","الخريطة الأساسية والبيوت الكاملة ومنازل القمر وأرباعها."],
 ["Vargas","linked","الخرائط التقسيمية المتاحة وفق قواعد المحرك؛ بعضها مشروط باستقرار وقت الميلاد."],
 ["Ṣaḍbala · Aṣṭakavarga","linked","قوة الكواكب ونقاط الأشتاكافارغا."],
 ["Pañcāṅga","pending","العناصر الخمسة: Vāra، Tithi، Nakṣatra، Yoga، Karaṇa. منزل القمر موجود منفردًا؛ التقويم الكامل غير مفعّل هنا."],
 ["Bhāva Chalit · Bhāva Bala · Viṃśopaka Bala · Iṣṭa / Kaṣṭa","pending","طرق منفصلة عن البيوت الكاملة والشادبالا؛ ليست متاحة لمجرد ظهور أسمائها."],
 ["Ārūḍha Lagna · Argala · Rāśi Dṛṣṭi · Graha Avasthā","pending","طرق متقدمة؛ نظرات الأبراج ليست نظرات الكواكب المحسوبة هنا."],
 ["Hora Lagna · Ghati Lagna · Indu Lagna · Upagraha","pending","طوالع ونقاط خاصة."],
 ["Parāśarī · Jaimini","indicators","المكتب يستعمل أدوات من أكثر من إطار؛ لا يقدّم منظومة جايميني كاملة."]
 ],
 birth:[["Janma Nakṣatra · Lagna · Dvādaśāṃśa D12","linked","منزل القمر والطالع وخريطة الجذور."],["Janma Tithi","pending","اليوم القمري وقت الميلاد؛ مستقل عن منزل القمر."]],
 identity:[["Lagna · Graha · Chandra Lagna · Sūrya Lagna","linked","مواضع الطالع والكواكب، وخريطتا القمر والشمس."],["الشخصية والظل","editorial","تنظيم حديث لمحاور القراءة، لا تقنية سنسكريتية مستقلة."]],
 love:[["Navāṃśa D9 · Maṅgala / Kuja Doṣa","linked","النافامشا وفحص المريخ وفق قاعدة المكتب."],["Dārakāraka · Upapada Lagna","pending","دال الشريك وأوبابادا؛ لا تُستنتج النتيجة من D9 وحدها."]],
 karma:[["Rāhu · Ketu · Śani","linked","مواضع العقدتين وزحل؛ «الكارما» إطار قراءة وليست درجة محسوبة."],["Ātmakāraka","linked","دال الذات وفق صيغة المحرك، لا جميع طرق الكاراكا."],["Pitṛ Doṣa","indicators","فحص أولي في D1 فقط، لا حكم نهائي على الأجداد أو الموروث."],["Dvādaśāṃśa D12 · Ṣaṣṭiāṃśa D60","linked","مراجع تقسيمية؛ D60 لا تظهر إذا لم يثبت وقت الميلاد."]],
 dosha:[["Maṅgala / Kuja Doṣa (Manglik)","linked","دوشا المريخ، مع التخفيف المتاح وفق القاعدة الحالية."],["Pitṛ Doṣa · Kāla Sarpa Yoga · Guru Chāṇḍāla Yoga · Grahaṇa Doṣa · Shrapit Yoga · Kemadruma Yoga","indicators","فحوص محددة في المحرك؛ التسميات الشائعة وقواعدها لا تمثّل مدرسة واحدة."],["Pañca Mahāpuruṣa · Gaja Kesarī · Budha Āditya · Candra Maṅgala · Nīcabhaṅga","linked","أمثلة من اليوغات التي يفحصها المحرك، لا موسوعة لكل صور اليوغات."]],
 wealth:[["Horā D2 · Caturthāṃśa D4 · Dhana Yoga","linked","خرائط الموارد والممتلكات وقاعدة تركيبات الثروة الحالية."]],
 career:[["Daśāṃśa D10 · Rāja Yoga · Ṣaḍbala","linked","الخريطة المهنية وتركيبات المكانة التي يفحصها المحرك وقوة الكواكب."],["صناعة المحتوى والعمل الحر","editorial","أبواب تطبيقية حديثة وليست أسماء تقنيات أصلية."]],
 family:[["Drekkāṇa D3 · Saptāṃśa D7 · Dvādaśāṃśa D12","linked","مراجع الإخوة والأبناء والجذور حسب الفصل."]],
 spirit:[["Dharma · Mokṣa","indicators","محوران في القراءة؛ لا نتيجة دينية أو حكم على معتقد الشخص."],["Navāṃśa D9 · Viṃśāṃśa D20 · Ātmakāraka","linked","مراجع تقليدية داخل الفصل: D9 وD20 ودال الذات."],["Kārakāṃśa · Pravrajyā Yoga (Sannyāsa)","pending","كاراكامشا وتركيبات الزهد؛ لا نحسبهما من D20 وحدها."]],
 education:[["Siddhāṃśa D24 · Budha · Guru","linked","التقسيم التعليمي ومواضع عطارد والمشتري."]],
 cycles:[["Viṃśottarī Daśā","linked","Mahādaśā، Antardaśā، Pratyantardaśā؛ كبرى وفرعية ودقيقة."],["Sade Sati · Gochar","indicators","دورات سادي ساتي متاحة؛ انتقالات الأبراج ومحطات التراجع في تبويب التوقعات."],["Cara · Yoginī · Aṣṭottarī · Kālacakra Daśā","pending","أنظمة مستقلة، لا أسماء أخرى لفيمشوتاري."]],
 social:[["Bhāva 3 / 7 / 11","linked","مراجع البيوت؛ الأصدقاء والمجتمع أبواب قراءة."]],
 travel:[["Caturthāṃśa D4 · Bhāva 3 / 9 / 12","linked","بيانات البيوت والتقسيم؛ لا تحدد سفرًا حتميًا."]],
 wellbeing:[["Trimśāṃśa D30 · Bhāva 6 / 8 / 12","indicators","مراجع للعقبات وفق نطاق الوقت؛ لا تشخيص صحي."]],
 summary:[["خلاصة عقيق","editorial","تجميع موضوعي للأدلة المنتقاة، لا طريقة كلاسيكية جديدة."]],
 chemistry:[["Maṅgala · Śukra","linked","مواضع المريخ والزهرة للطرفين؛ لا مقياس حتمي للانسجام."]],
 emotions:[["Chandra · Nakṣatra","linked","مواقع القمر ومنازله للطرفين."]],
 commitment:[["Navāṃśa D9 · Bhāva 7","linked","خريطة الطرفين ومراجع البيت السابع."]],
 pairkarma:[["Rāhu · Ketu · Śani","linked","مقارنة المواضع؛ لا نتيجة اسمها «درجة الكارما»."]],
 traditional:[["Aṣṭakūṭa Guṇa Milan · Tamil Porutham · Maṅgala / Kuja Doṣa","linked","ثلاثة فحوص منفصلة، ولا تُدمج في نسبة توافق واحدة."],["Nāḍī · Bhakūṭa","indicators","الدرجات الأصلية موجودة؛ قواعد إلغاء النتائج بين المدارس ليست مكتملة."]],
 pairtime:[["Viṃśottarī Daśā · Gochar","indicators","الداشا النشطة لكل طرف؛ لا محرك مركّب لتوقيت العلاقة بعد."]],
 socialpair:[["Bhāva · Daśāṃśa D10","linked","مراجع مستقلة للطرفين؛ العائلة والعمل أبواب تطبيقية."]],
 annual:[["Varṣaphala · Munthā · Tājika","linked","محرك العودة السنوية والعناصر المختارة منه."],["Gochar","indicators","دخول الأبراج ومحطات التراجع؛ لا يشمل الزوايا والكسوف."]],
 monthly:[["Pratyantardaśā · Gochar","indicators","فترات دقيقة، ودخول الأبراج ومحطات التراجع. لا يشمل رصد الزوايا والكسوف."]],
 saturn:[["Śani Sade Sati","linked","عبور زحل نسبة إلى برج القمر الميلادي."]],
 range:[["Viṃśottarī Daśā · Gochar","indicators","الفترات المتداخلة وانتقالات الأبراج ومحطات التراجع؛ لا يشمل رصد الزوايا والكسوف."],["Muhūrta · Praśna","pending","اختيار التوقيت وسؤال اللحظة مدرستان منفصلتان عن توقعات الميلاد؛ مذكورتان في الفهرس فقط."]]
};
function methodRows(id){return (chapterMethods[id]||[]).map(([name,state,note])=>({name,state,note,displayName:localizeTerm(name),displayNote:localizeTerm(note)}));}
function normalizedSearch(text){return String(text??"").toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ى/g,"ي").trim();}
const names={individual:"كتاب المصير الفيدي الشامل",pair:"كتاب المصير العاطفي المشترك",forecast:"التوقعات الفيدية الشخصية"};
const reportNames={charts:"الملف الحسابي الفيدي",birth:"الميلاد والجذور الأولى",identity:"أسرار الشخصية الفيدية",love:"أسرار الزواج والمصير العاطفي",karma:"كتاب الكارما والأجداد",dosha:"الدوشا واليوغات والعقبات",wealth:"كتاب المال والثروة",career:"كتاب المهنة والمكانة",family:"الجذور والعائلة والأبناء",spirit:"كتاب الروح والدارما",education:"المعرفة والمواهب",cycles:"دورات العمر والتحولات",summary:"خلاصة الخريطة",chemistry:"الانجذاب والحميمية",emotions:"التوافق العاطفي",commitment:"الزواج والاستمرارية",pairkarma:"التوافق الكرمي",traditional:"التوافق الزوجي التقليدي",pairtime:"تحولات العلاقة",annual:"القراءة السنوية",monthly:"القراءة الشهرية",saturn:"دورات زحل",social:"الأصدقاء والمجتمع",travel:"السفر والهجرة والانتقال",wellbeing:"العافية والتحولات",socialpair:"الصداقة والعائلة والشراكة المهنية",range:"توقعات الفترة المختارة"};
// Each topic has the same stable editorial slots in the accordion and in print.
const readingFields=[
 {id:"reading",label:"القراءة الأساسية"},
 {id:"support",label:"المؤشرات الداعمة والمعارضة"},
 {id:"examples",label:"التجليات الواقعية والأمثلة"},
 {id:"practice",label:"التوجيه العملي والتأملي"}
];
const timedGroups=new Set(["cycles","pairtime","annual","monthly","saturn","range"]);
function readingSlots(group,topic){
 return [...readingFields,...(timedGroups.has(group.id)||topic.evidence?.timeline?[{id:"timing",label:"الفترات والتوقيتات المحتملة"}]:[]),{id:"expert",label:"ملاحظات الخبير"}];
}
const specialPresets={
 individual:[
 {id:"personality-shadow",title:"الشخصية والظل والأسرار النفسية",groups:["identity","birth"]},
 {id:"marriage-love",title:"الزواج والشريك والمصير العاطفي",groups:["love","cycles"]},
 {id:"money-career",title:"المال والمهنة والمشروعات",groups:["wealth","career"]},
 {id:"family-karma",title:"الطفولة والعائلة والكارما",groups:["birth","family","karma"]},
 {id:"life-atlas",title:"أطلس فترات العمر والتحولات",groups:["cycles"]}],
 pair:[
 {id:"pair-romantic",title:"التوافق العاطفي والزوجي الشامل",groups:["chemistry","emotions","commitment","pairkarma","traditional","pairtime"]},
 {id:"pair-business",title:"الصداقة والعلاقات العائلية والمهنية",groups:["emotions","socialpair","pairtime"]}],
 forecast:[
 {id:"forecast-year",title:"التقرير السنوي الشخصي",groups:["annual","saturn"]},
 {id:"forecast-month",title:"التقرير الشهري الشخصي",groups:["monthly","range"]},
 {id:"forecast-range",title:"تقرير الفترة المختارة",groups:["range"]}]
};
function presets(mode){
 return [{id:"all",title:names[mode],groups:catalog[mode].map(g=>g.id)},...catalog[mode].map(g=>({id:g.id,title:reportNames[g.id],groups:[g.id]})),...specialPresets[mode]];
}
function presetTopics(mode,id){
 const p=presets(mode).find(x=>x.id===id);
 return p?catalog[mode].filter(g=>p.groups.includes(g.id)).flatMap(g=>g.topics.map(t=>t.id)):[];
}
const maps=[1,2,3,4,5,6,7,8,9,10,11,12,16,20,24,27,30,40,45,60,"moon","sun"];
const chartNames={1:"الخريطة الميلادية الأساسية",2:"المال والموارد",3:"الإخوة والمبادرة",4:"السكن والممتلكات",5:"النفوذ والتأثير",6:"الضغوط والعقبات",7:"الأبناء والإبداع",8:"التحولات",9:"النافامشا والشراكة",10:"المهنة والمكانة",11:"المكاسب",12:"الوالدان والجذور",16:"الراحة والموارد",20:"الروحانية",24:"التعليم والمعرفة",27:"القوة والتحمل",30:"المحن والتحديات",40:"الموروث",45:"الموروث والاختيارات",60:"الأنماط العميقة",moon:"خريطة القمر",sun:"خريطة الشمس"};
const chartArabic={1:"الراشي",2:"الهورا",3:"الدريكانا",4:"تشاتورثامشا",5:"بانتشامشا",6:"شاشتهامشا",7:"سابتامشا",8:"أشتامشا",9:"النافامشا",10:"الداشامشا",11:"إيكاداشامشا",12:"دفاداشامشا",16:"شوداشامشا",20:"فيمشامشا",24:"سيدهامشا",27:"بهامشا",30:"تريمشامشا",40:"خافيدامشا",45:"أكشافيدامشا",60:"شاشتيامشا",moon:"خريطة القمر",sun:"خريطة الشمس"};
const visibleTopicNames={
 "charts-1":"خريطة الميلاد: الراشي","charts-2":"خريطة القمر وخريطة الشمس","charts-3":"الخرائط التقسيمية حتى شاشتيامشا",
 "charts-4":"مواضع الكواكب ودرجاتها","charts-5":"الناكشاترا وبادا: منازل القمر وأرباعها","charts-6":"البيوت وحكامها ونظرات الكواكب",
 "charts-7":"شادبالا: القوى الست للكواكب","charts-8":"أشتاكافارغا: نقاط الأبراج","charts-10":"بانتشانغا: التقويم الفيدي",
 "charts-11":"أرودها لاغنا","charts-12":"غراها أفاستها: حالات الكواكب",
 "charts-bhava":"بهافا تشاليت والبيوت المتقدمة","charts-jaimini":"طرق جايميني: كاراكامشا، تشارا كاراكا وأوبابادا",
 "charts-strengths":"بهافا بالا وفيمشوباكا بالا وإشتا وكاشتا","charts-special-lagnas":"الطوالع الخاصة والأوباغراها",
 "birth-9":"جانما ناكشاترا: منزل القمر عند الميلاد","birth-10":"جانما تيثي: اليوم القمري عند الميلاد",
 "identity-1":"لاغنا: الطالع وحاكمه","love-9":"النافامشا: خريطة الزواج والشراكة","love-10":"داراكاراكا وأوبابادا لاغنا",
 "karma-1":"راهو وكيتو: العقدتان القمريتان","karma-2":"شاني: زحل في قراءة الكارما","karma-3":"أتماكاراكا: دالّ الذات",
 "karma-4":"بيتري دوشا: مؤشرات الأجداد (فحص أولي)","karma-8":"شاشتيامشا: خريطة الأنماط العميقة",
 "dosha-1":"مانجليك دوشا: دوشا المريخ (كوجا دوشا)","dosha-2":"بيتري دوشا (فحص أولي)","dosha-3":"كال ساربا يوغا",
 "dosha-4":"غورو تشاندالا يوغا","dosha-5":"غراهان دوشا","dosha-6":"شرابيت يوغا","dosha-7":"كيمادرُما يوغا",
 "wealth-1":"الهورا: خريطة المال والموارد","wealth-3":"دانا يوغا: تركيبات الثروة",
 "career-1":"الداشامشا: خريطة المهنة والمكانة","spirit-1":"فيمشامشا: خريطة الروحانية","spirit-2":"الدارما","spirit-3":"الموكشا: التحرر",
 "education-1":"سيدهامشا: خريطة التعليم",
 "cycles-1":"ماها داشا: الفترة الكبرى","cycles-2":"أنتار داشا: الفترة الفرعية","cycles-3":"براتيانتر داشا: الفترة الدقيقة",
 "cycles-5":"سادي ساتي","cycles-9":"تشارا داشا (مرجع فقط)","cycles-10":"يوغيني داشا (مرجع فقط)",
 "traditional-1":"أشتاكوتا غونا ميلان: ٣٦ نقطة","traditional-2":"بوروتام: التوافق التاميلي","traditional-3":"مانجليك دوشا للطرفين",
 "annual-1":"فارشافالا: العودة الشمسية الفيدية","annual-3":"غوتشار: العبور السنوي","annual-7":"مونثا","annual-8":"تاجيكا",
 "annual-events":"غوتشار: انتقالات الكواكب ومحطات التراجع خلال السنة",
 "monthly-2":"غوتشار: العبور الشهري","range-events":"غوتشار: انتقالات الكواكب ومحطات التراجع داخل الفترة"
};
const technicalArabicPairs=[
 ["Pañca Mahāpuruṣa","بانتشا ماهابوروشا"],["Graha Avasthā","غراها أفاستها"],["Aṣṭakūṭa Guṇa Milan","أشتاكوتا غونا ميلان"],["Tamil Porutham","بوروتام التاميلي"],
 ["Bhāva Chalit","بهافا تشاليت"],["Bhāva Bala","بهافا بالا"],["Viṃśopaka Bala","فيمشوباكا بالا"],["Iṣṭa / Kaṣṭa","إشتا وكاشتا"],["Ārūḍha Lagna","أرودها لاغنا"],
 ["Graha Dṛṣṭi","غراها دريشتي"],["Rāśi Dṛṣṭi","راشي دريشتي"],["Chandra Lagna","طالع القمر"],["Sūrya Lagna","طالع الشمس"],["Lagna Lord","حاكم الطالع"],
 ["Hora Lagna","هورا لاغنا"],["Ghati Lagna","غاتي لاغنا"],["Indu Lagna","إندو لاغنا"],["Upapada Lagna","أوبابادا لاغنا"],
 ["Maṅgala / Kuja Doṣa (Manglik)","مانجليك دوشا (كوجا دوشا)"],["Maṅgala / Kuja Doṣa","مانجليك دوشا (كوجا دوشا)"],
 ["Janma Nakshatra","جانما ناكشاترا"],["Pada","بادا"],["Drishti","دريشتي"],["Atmakaraka","أتماكاراكا"],["Karakamsa","كاراكامشا"],["Muntha","مونثا"],["Tajika","تاجيكا"],["Janma Nakṣatra","جانما ناكشاترا"],["Janma Tithi","جانما تيثي"],["Kāla Sarpa Yoga","كال ساربا يوغا"],["Guru Chāṇḍāla Yoga","غورو تشاندالا يوغا"],
 ["Grahaṇa Doṣa","غراهان دوشا"],["Shrapit Yoga","شرابيت يوغا"],["Kemadruma Yoga","كيمادرُما يوغا"],["Pitṛ Doṣa","بيتري دوشا"],
 ["Gaja Kesarī","غاجا كيساري"],["Budha Āditya","بودها أديتيا"],["Candra Maṅgala","تشاندرا مانغالا"],["Nīcabhaṅga","نيتشابهانغا"],
 ["Dhana Yoga","دانا يوغا"],["Rāja Yoga","راجا يوغا"],["Pravrajyā Yoga (Sannyāsa)","برافراجيا يوغا (سانّياسا)"],
 ["Viṃśottarī Daśā","فيمشوتاري داشا"],["Mahādaśā","ماها داشا"],["Antardaśā","أنتار داشا"],["Pratyantardaśā","براتيانتر داشا"],
 ["Pratyantardasha","براتيانتر داشا"],["Antardasha","أنتار داشا"],["Mahadasha","ماها داشا"],["Vimshottari","فيمشوتاري"],
 ["Yoginī","يوغيني"],["Aṣṭottarī","أشتوتّاري"],["Kālacakra","كالاتشاكرا"],["Cara","تشارا"],["Daśā","داشا"],
 ["Shani Sade Sati","شاني سادي ساتي"],["Śani Sade Sati","شاني سادي ساتي"],["Trimśāṃśa","تريمشامشا"],["Sade Sati","سادي ساتي"],["Dārakāraka","داراكاراكا"],["Ātmakāraka","أتماكاراكا"],["Kārakāṃśa","كاراكامشا"],
 ["Pañcāṅga","بانتشانغا"],["Aṣṭakavarga","أشتاكافارغا"],["Ṣaḍbala","شادبالا"],["Shadbala","شادبالا"],["Ashtakavarga","أشتاكافارغا"],
 ["Vāra","فارا"],["Nakṣatra","ناكشاترا"],["Nakshatra","ناكشاترا"],["Pāda","بادا"],["Tithi","تيثي"],["Karaṇa","كارانا"],["Yoga","يوغا"],
 ["Upagraha","أوباغراها"],["Parāśarī","باراشاري"],["Jaimini","جايميني"],["Argala","أرغالا"],["Rāśi","راشي"],["Bhāva","بهافا"],["Lagna","لاغنا"],
 ["Graha","غراها"],["Vargas","فارغا"],["Grahas","غراها"],["Dharma","دارما"],["Mokṣa","موكشا"],["Moksha","موكشا"],
 ["Rāhu","راهو"],["Ketu","كيتو"],["Śani","شاني"],["Maṅgala","مانغالا"],["Śukra","شوكرا"],["Budha","بودها"],["Guru","غورو"],
 ["Chandra","القمر"],["Surya","الشمس"],["Moon","القمر"],["Mars","المريخ"],["Mercury","عطارد"],["Venus","الزهرة"],["Jupiter","المشتري"],["Saturn","زحل"],["Rahu","راهو"],
 ["Nāḍī","نادي"],["Bhakūṭa","بهاكوتا"],["Varṣaphala","فارشافالا"],["Varshaphala","فارشافالا"],["Munthā","مونثا"],["Tājika","تاجيكا"],["Gochar","غوتشار"],
 ["Muhūrta","موهورتا"],["Praśna","براشنا"],["Manglik","مانجليك دوشا"],["Ashtakoota","أشتاكوتا"],["Dasha","داشا"],["Dosha","دوشا"]
];
const arabicRenderPairs=[...Object.entries(classicCharts).map(([id,name])=>[name,chartArabic[id]]),...technicalArabicPairs].sort((a,b)=>b[0].length-a[0].length);
function localizeTerm(value){let s=String(value??"");if(!/[a-z]/i.test(s))return s;for(const [roman,ar] of arabicRenderPairs)s=s.replaceAll(roman,ar);return s;}
// Reading guides: purpose only, not calculated outcomes or proof about a person.
const topicPurposes={
 "charts-1":"خريطة الميلاد الأساسية: مواضع الكواكب والبيوت عند الولادة.",
 "charts-2":"القمر: المشاعر والاستجابة. الشمس: الهوية والإرادة. تبدأ كل خريطة من برج القمر أو الشمس على الترتيب.",
 "charts-3":"كل تقسيم يركّز على مجال، مثل الزواج أو المهنة أو الجذور.",
 "charts-4":"تبيّن البرج والدرجة والبيت الذي يقع فيه كل كوكب.",
 "charts-5":"منزل القمر وقت الميلاد وربعه، ومنه تبدأ حسابات الداشا.",
 "charts-6":"من يحكم كل بيت، وإلى أي مواضع ينظر كل كوكب في القراءة.",
 "charts-7":"قياس قوة الكوكب من ستة أنواع من القوة، لا درجة حظ.",
 "charts-8":"نقاط للأبراج تُستخدم في قراءة قوة المواضع والعبور.",
 "charts-9":"حالة الكوكب في برجه والتركيبات الناتجة من اجتماعه بغيره.",
 "charts-10":"تقويم من خمسة عناصر، منها اليوم القمري ومنزل القمر. الحساب الكامل غير مفعّل هنا.",
 "charts-11":"الطالع الظاهر: مرجع تقليدي لقراءة الصورة التي يراك بها الآخرون. غير محسوب هنا.",
 "charts-12":"تصنيف أحوال الكوكب في القراءة التقليدية. الحساب التفصيلي غير مفعّل هنا.",
 "charts-bhava":"يُراجع البيت الذي يقع فيه الكوكب، وقد يختلف عن برجه. غير محسوب هنا.",
 "charts-jaimini":"طرق لقراءة دالّ الذات والشراكة: الكاراكامشا يربط دالّ الذات بالنافامشا، والأوبابادا يُستخدم للزواج. الربط الكامل غير مفعّل.",
 "charts-strengths":"بهافا بالا لقوة البيوت، وفيمشوباكا لقوة الكواكب عبر التقسيمات، وإشتا وكاشتا لدلالات الدعم والتحدي.",
 "charts-special-lagnas":"طوالع ونقاط مشتقة تُقرأ حسب الطريقة، منها مراجع للموارد والمكانة. غير محسوبة هنا.",
 "charts-relations":"توضح علاقة الكواكب ببعضها وقوتها أو قربها من الشمس واتجاه حركتها.",
 "birth-9":"منزل القمر عند الولادة، ويُستخدم مرجعًا لبدء دورة الداشا.",
 "birth-10":"اليوم القمري عند الولادة، ويُحسب من المسافة الزاوية بين الشمس والقمر. لم يُربط هنا.",
 "identity-1":"مدخل لقراءة الحضور الأول وطريقة المبادرة.",
 "identity-2":"الهوية والإرادة وكيف يعبّر الشخص عن نفسه.",
 "identity-3":"المشاعر والاستجابة والحاجة إلى الأمان.",
 "identity-4":"الدافع والمواجهة وطريقة التصرّف تحت الضغط.",
 "identity-5":"التفكير والتعلّم وطريقة الكلام والتواصل.",
 "identity-6":"المعتقدات والتعلّم والبحث عن المعنى.",
 "identity-7":"الذوق وطريقة التقارب وما يقدّره الشخص في العلاقة.",
 "identity-8":"المسؤولية والالتزام والتعامل مع الحدود.",
 "identity-9":"الطموح والرغبة في التجربة أو التوسّع.",
 "identity-10":"الابتعاد عمّا اعتاده الشخص والبحث عمّا له معنى.",
 "love-9":"الخريطة التقسيمية التاسعة، وتُقرأ مع خريطة الميلاد في أسئلة الشراكة.",
 "love-10":"داراكاراكا دالّ الشريك، وأوبابادا مرجع للزواج. الحسابان لا يظهران هنا بعد.",
 "karma-1":"العقدتان القمريتان: محورا الرغبة والتخلّي في هذه القراءة.",
 "karma-2":"يُقرأ هنا من زاوية الالتزام والحدود والأنماط المتكررة.",
 "karma-3":"دالّ الذات في القراءة الفيدية، وفق طريقة اختيار الكاراكا في المحرك.",
 "karma-4":"يفحص مؤشرات أولية في الميلادية مرتبطة بقراءة الأجداد؛ ليس حكمًا نهائيًا.",
 "karma-8":"تقسيم دقيق يُستخدم هنا للأنماط العميقة، ولا يُعرض إذا لم يستقر وقت الميلاد.",
 "dosha-1":"تركيبة تخص موضع المريخ، تُراجع في أسئلة الزواج والتوافق مع عوامل التخفيف.",
 "dosha-2":"فحص أولي لمؤشرات الأجداد في الميلادية، لا إثبات لمشكلة عائلية.",
 "dosha-3":"يفحص توزيع الكواكب بين راهو وكيتو.",
 "dosha-4":"يفحص اجتماع المشتري وراهو وفق قاعدة الأداة.",
 "dosha-5":"يفحص اجتماع الشمس أو القمر مع العقدتين؛ ليس موعد كسوف.",
 "dosha-6":"يفحص اجتماع زحل وراهو وفق قاعدة الأداة.",
 "dosha-7":"يفحص العزلة حول موضع القمر والاستثناءات التي تخففها.",
 "wealth-1":"تقسيم يُستخدم لقراءة المال والموارد.",
 "wealth-3":"تركيبات تُراجع في أبواب الدخل والمكاسب، من غير وعد بمكسب.",
 "career-1":"تقسيم يُستخدم لقراءة العمل والدور المهني والمكانة.",
 "spirit-1":"تقسيم يُستخدم في قراءة الاهتمام الروحي والممارسة والتأمل.",
 "spirit-2":"المعنى والقيم والاتجاه الذي يسعى إليه الشخص في القراءة.",
 "spirit-3":"التحرر في التقليد الفيدي؛ يُذكر كموضوع للقراءة، لا كحكم على المعتقد.",
 "education-1":"تقسيم يُستخدم في قراءة التعلّم والدراسة والمعرفة.",
 "cycles-1":"يحدّد الكوكب صاحب الفترة الرئيسية من دورة فيمشوتاري.",
 "cycles-2":"يقسّم الفترة الرئيسية حسب ترتيب حكامها الفرعيين.",
 "cycles-3":"يقسّم الفترة الفرعية إلى نطاقات زمنية أدق.",
 "cycles-5":"يتتبّع عبور زحل في برج القمر الميلادي والبرجين المجاورين.",
 "saturn-1":"دورة عبور زحل في برج القمر الميلادي والبرجين المجاورين.",
 "cycles-9":"طريقة توقيت تعتمد على فترات الأبراج؛ ليست مفعّلة هنا.",
 "cycles-10":"نظام فترات مستقل عن فيمشوتاري؛ ليس مفعّلًا هنا.",
 "traditional-1":"توافق تقليدي من ثمانية معايير مرتبطة بموضع القمر.",
 "traditional-2":"منهج تاميلي يقارن عشرة معايير تقليدية، منفصل عن الأشتاكوتا.",
 "traditional-3":"يفحص موضع المريخ في خريطة كل طرف وعوامل التخفيف المتاحة.",
 "annual-1":"خريطة تُحسب عند عودة الشمس إلى موضعها الميلادي في السنة المختارة.",
 "annual-3":"يبيّن انتقالات الأبراج ومحطات التراجع في السنة المختارة.",
 "annual-7":"نقطة سنوية تتحرّك من الطالع الميلادي، ويُقرأ بيتها في خريطة السنة.",
 "annual-8":"منهج يقرأ اتصالات الكواكب وحكام السنة في العودة الشمسية.",
 "annual-events":"تواريخ دخول الأبراج وتغيّر اتجاه الكواكب خلال السنة.",
 "monthly-2":"انتقالات الكواكب ومحطات التراجع في الشهر المختار.",
 "range-events":"تواريخ انتقالات الأبراج ومحطات التراجع في الفترة المحددة."
};
const mapPurposes={
 1:"نقطة البداية: الكواكب والبيوت وقت الميلاد.",2:"قراءة المال وطبيعة الموارد.",3:"الإخوة والمبادرة وطريقة التصرّف.",4:"السكن والممتلكات والاستقرار.",5:"الحضور والنفوذ في القراءة.",6:"الضغوط والالتزامات اليومية.",7:"الأبناء والأبوة والأمومة والإبداع.",8:"التحوّلات والتغيّرات الكبيرة.",9:"الشراكة والزواج، مع الخريطة الميلادية.",10:"العمل والمسؤولية والمكانة المهنية.",11:"المكاسب في قراءة التقسيم المتاح.",12:"علاقة الشخص بالوالدين والجذور العائلية.",16:"الراحة والانتفاع بالممتلكات.",20:"الاهتمام الروحي والممارسة.",24:"التعلّم والدراسة والمعرفة.",27:"القوة والقدرة على التحمّل.",30:"العقبات ومجالات الضغط في القراءة.",40:"أحد التقسيمات المستخدمة لقراءة الموروث.",45:"تقسيم يُستخدم هنا للموروث والاختيارات.",60:"مرجع للأنماط العميقة، مشروط بدقة وقت الميلاد.",
 moon:"المشاعر والاستجابة الداخلية؛ تبدأ البيوت من برج القمر.",
 sun:"الهوية والإرادة؛ تبدأ البيوت من برج الشمس.",
 return:"قراءة السنة الفيدية من لحظة عودة الشمس إلى درجتها وقت الميلاد."
};
function chartPurpose(id){return mapPurposes[id]||"";}
const catalog=Object.fromEntries(Object.entries(raw).map(([mode,groups])=>{
 const base=groups.map(([id,title,icon,sources,topics])=>({id,title,icon,sources,topics:[...topics.map((title,i)=>({id:id+"-"+(i+1),title})),...(additions[id]||[])]}));
 const extra=extraGroups[mode].map(([id,title,icon,sources,topics])=>({id,title,icon,sources,topics}));
 // Put the new individual life domains before the existing summary, keeping its ID.
 if(mode==="individual")base.splice(base.findIndex(g=>g.id==="summary"),0,...extra);else base.push(...extra);
 return [mode,base.map(g=>({...g,topics:g.topics.map(t=>({...t,title:visibleTopicNames[t.id]||localizeTerm(traditionalTitles[t.id]||t.title),searchAliases:[t.title,traditionalTitles[t.id]||""],purpose:topicPurposes[t.id]||""}))}))];
}));
const chapterMapIndex={charts:maps,birth:[1,12],identity:[1,"moon","sun"],love:[1,9],karma:[1,12,40,45,60],dosha:[1,9],wealth:[1,2,4,11],career:[1,10],family:[1,3,7,12],spirit:[1,9,20],education:[1,24],cycles:[1,9],summary:[1],social:[1,10,11],travel:[1,4,9],wellbeing:[1,6,8,30],chemistry:[1,9],emotions:[1,"moon"],commitment:[1,9],pairkarma:[1,9],traditional:[1,9],pairtime:[1,9],socialpair:[1,10],annual:[1],monthly:[1],saturn:[1,"moon"],range:[1]};
const topicMapIndex={"range-love":[9],"range-work":[10],"range-money":[2],"annual-4":[2,10],"annual-5":[9]};
const chapterLabels={charts:"الخرائط الفيدية",birth:"الميلاد والطفولة والجذور",identity:"الشخصية والهوية",love:"الزواج والمصير العاطفي",karma:"الكارما والأجداد",dosha:"الدوشا واليوغات والعقبات",wealth:"المال والموارد",career:"المهنة والعمل",family:"العائلة والأبناء",spirit:"الروحانية والدارما",education:"التعليم والمواهب",cycles:"دورات العمر والداشا",summary:"الخلاصة الميلادية",social:"الأصدقاء والمجتمع",travel:"السفر والسكن",wellbeing:"العافية والعادات",chemistry:"الانجذاب والحميمية",emotions:"التوافق العاطفي",commitment:"الزواج والاستمرارية",pairkarma:"أنماط العلاقة والكارما",traditional:"التوافق الفيدي التقليدي",pairtime:"توقيت العلاقة",socialpair:"الصداقة والعائلة والعمل",annual:"التوقعات السنوية",monthly:"التوقعات الشهرية",saturn:"سادي ساتي ودورات زحل",range:"التوقعات للفترة المختارة"};
function chapterLabel(id){return chapterLabels[id]||"";}
function chapterMaps(id,selected=null){
 if(id==="charts"&&selected){const ids=new Set(selected.map(t=>t.id));return ids.has("charts-3")?maps.slice():[...new Set([1,...(ids.has("charts-2")?["moon","sun"]:[])])];}
 const base=chapterMapIndex[id]||[1];
 const topics=selected||Object.values(catalog).flat().find(g=>g.id===id)?.topics||[];
 return [...new Set([...base,...topics.flatMap(t=>topicMapIndex[t.id]||[])])];
}
// Display priority for an open chapter. This is only navigation; chart data
// always comes from createAdapter().chart(n) or the existing annual return.
const chapterPrimary={charts:1,birth:12,identity:1,love:9,karma:12,dosha:1,wealth:2,career:10,family:7,spirit:20,education:24,cycles:1,summary:1,social:1,travel:4,wellbeing:6,chemistry:1,emotions:"moon",commitment:9,pairkarma:1,traditional:9,pairtime:1,socialpair:10,annual:"return",monthly:1,saturn:"moon",range:1};
const chapterDisplayExtras={career:[5],family:[4],socialpair:[9]};
function chapterChartChoices(id){
 if(!Object.hasOwn(chapterPrimary,id))return [];
 const group=Object.values(catalog).flat().find(g=>g.id===id);
 const available=[...chapterMaps(id),...(chapterDisplayExtras[id]||[]),...(group?.topics||[]).flatMap(t=>t.evidence?.charts||[])];
 return [...new Set([chapterPrimary[id],...available.filter(n=>maps.includes(n))])];
}
function chartControlLabel(n){return n==="return"?"العودة الشمسية":chartArabic[n]||"";}
function chartLabel(id){
 if(id==="moon"||id==="sun")return chartArabic[id];
 if(!chartArabic[id])return "";
 const subjects={1:"خريطة الميلاد",2:"خريطة المال والموارد",9:"خريطة الزواج والشراكة",10:"خريطة المهنة والمكانة",12:"خريطة الوالدين والجذور",20:"خريطة الروحانية",24:"خريطة التعليم والمعرفة",60:"خريطة الأنماط العميقة"};
 return chartArabic[id]+": "+(subjects[id]||chartNames[id])+" · D"+id;
}
const clone=x=>JSON.parse(JSON.stringify(x));
function section(mode,id){return (catalog[mode]||[]).find(g=>g.id===id);}
function select(mode,ids){const set=new Set(ids);return (catalog[mode]||[]).flatMap(g=>g.topics.filter(t=>set.has(t.id)).map(t=>({...t,group:g.id,groupTitle:g.title,sources:g.sources})));}
// Capture only explicitly supplied fresh natal context; never read global cached client implicitly.
function capture(context){if(!context||!context.ch||!context.natal||context.ch.sidereal!==true||!Number.isFinite(context.natal.utcMs)||!Array.isArray(context.ch.bodies))throw Error("تحتاج بيانات ميلاد نجمية محسوبة من المحرك المعتمد");return clone(context);}
function createAdapter(engine,context){const C=capture(context),V=engine.AqVedic,VC=engine.AqVedicChart;const cache=new Map(),rejectedCharts=new Map();function cached(k,f){if(!cache.has(k))cache.set(k,f());return clone(cache.get(k));}
function required(obj,k){if(!obj||typeof obj[k]!=="function")throw Error("الحساب غير متاح: "+k);return obj[k].bind(obj);}
function chart(n){
 if(!maps.includes(n))throw Error("تقسيم غير مدعوم");
 if(!C.ch.known&&typeof n==="number"&&n!==1)throw Error("وقت الميلاد غير معروف");
 if(rejectedCharts.has(n))throw Error(rejectedCharts.get(n));
 return cached("chart:"+n,()=>{
  const m=required(VC,"build")(clone(C.ch),n);
  if([27,30,40,45,60].includes(n)){
   if(!C.ch.known||![0.5,1,2,5,10].includes(C.natal.birthMargin))throw Error("حدد هامش دقة وقت الميلاد لفحص استقرار التقسيم");
   const check=required(engine.AqVedicNarratives,"stability")(m,clone(C.natal),C.natal.birthMargin);
   if(check.status!=="stable"){const msg="التقسيم غير مستقر ضمن هامش الوقت؛ لا تستخدمه في القراءة";rejectedCharts.set(n,msg);throw Error(msg);}
  }
  if(!C.ch.known&&n===1){m.lagna=null;m.basis="unknown";m.items.forEach(x=>x.house=null);}
  return m;
 });
}
function doshas(){if(!C.ch.known)throw Error("تحتاج الدوشا المرتبطة بالبيوت وقت ميلاد معلومًا");return cached("doshas",()=>required(engine.AqDoshaCore,"compute")(clone(C.ch)));}
function dashas(){const moon=C.ch.bodies.find(x=>x.key==="moon");if(!C.ch.known||!moon||!Number.isFinite(moon.lon))throw Error("وقت معلوم وموضع قمر مطلوبان");return cached("dashas",()=>required(V,"dashas")(moon.lon,C.natal.utcMs));}
function active(ms){if(!Number.isFinite(ms)||ms<C.natal.utcMs)throw Error("تاريخ خارج مجال القراءة");const pick=a=>a.find(x=>ms>=x.s&&ms<x.e);const maha=pick(dashas());if(!maha)throw Error("خارج دورة الداشا المحسوبة");const antar=pick(required(V,"antars")(maha));const prat=antar?pick(required(V,"pratyantars")(antar)):null;return {maha,antar:antar||null,prat:prat||null};}
function shadbala(){return cached("shadbala",()=>required(engine.AqShadbala,"calculate")(clone(C.ch),clone(C.natal)));}
function ashtakavarga(){return cached("ashtakavarga",()=>required(engine.AqAshtakavarga,"calculate")(clone(C.ch)));}
function annual(year,loc){return cached("annual:"+year+":"+JSON.stringify(loc),()=>required(engine.AqVarshaphala,"calculate")(clone(C.ch),clone(C.natal),year,clone(loc)));}
return {chart,doshas,dashas,active,shadbala,ashtakavarga,annual,known:!!C.ch.known};}
// Production-facing integration: accept only an explicitly supplied fresh tropical natal
// result and the site's strict sidereal conversion, never a cached or pre-converted result.
function fromNatal(engine,natal){
  if(!engine?.AqEam||typeof engine.AqEam.siderealChart!=="function"||typeof engine.AqEam.vedicSky!=="function"||typeof engine.AqEam.siderealLongitudeAt!=="function")throw Error("محرك lahiri-mean-v2 المعتمد غير متاح");
  if(!natal?.ch||natal.ch.sidereal===true||!Number.isFinite(natal.utcMs)||!Array.isArray(natal.ch.bodies)||!["whole","whole-fallback"].includes(natal.ch.hs))throw Error("يلزم ناتج الميلاد الأصلي بنظام البيوت الكاملة");
  const input=clone(natal);
  const ch=engine.AqEam.siderealChart(input); // verifies the natal positions with Astro.vedicSky
  if(ch.known!==input.ch.known)throw Error("حالة وقت الميلاد غير متطابقة");
  return createAdapter(engine,{ch,natal:input});
}
return {catalog,names,reportNames,maps,section,select,capture,createAdapter,fromNatal,readingSlots,presets,presetTopics,chapterMaps,chapterChartChoices,chapterLabel,chartControlLabel,chartLabel,chartPurpose,localizeTerm,methodRows,normalizedSearch,taxonomyRefs};
});
