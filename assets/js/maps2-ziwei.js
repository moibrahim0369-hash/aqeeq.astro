/* عقيق أسترو · واجهة زي وي دو شو (تعتمد على ziwei-engine.js) */
(function () {
  "use strict";
  var Z = window.AqZiwei; if (!Z) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var ANIMAL = ["الفأر", "الثور", "النمر", "الأرنب", "التنين", "الأفعى", "الحصان", "الماعز", "القرد", "الديك", "الكلب", "الخنزير"];
  var ELN = ["الخشب", "النار", "الأرض", "المعدن", "الماء"];
  var ST = {
    "紫微": ["زي وي", "الإمبراطور: قيادة ومسؤولية",
      "نجمة الإمبراطور. تحب الصدارة والترتيب وتحس بمسؤولية تجاه الناس اللي حواليك. كرامتك مهمة عندك، وغالبًا يراك الناس قائدًا حتى لو ما قلت.",
      "تشتغل أحسن لما يكون عندك قرار ومساحة، وتتعب من الأوامر بدون منطق.", "تحب شريكًا يحترمك ويقدّرك، وتعطي حماية وثقة.", "تتعامل مع المال كأمان ومكانة وتحب الحساب المنظم."],
    "天机": ["تيان جي", "الحكيم: تفكير وتخطيط",
      "نجمة العقل والتخطيط. تفكر كثيرًا وتلاحظ التفاصيل وتغيّر خطتك بسرعة لما ترى طريقًا أحسن. فضولك ما يقف.",
      "مناسب للتحليل والاستشارة والتعلم السريع، ويتعبك الروتين الجامد.", "تحب الحوار الذكي وتحس بالأمان مع من يفهم كلامك، وقلقك الزائد قد يتعب القريبين منك.", "تدبّر أمورك بخطط وبدائل وتحب تعرف التفاصيل قبل القرار."],
    "太阳": ["تاي يانغ", "الشمس: عطاء وحضور",
      "نجمة الشمس. كرم وحضور وطاقة تظهر للناس. تحب تعطي وتُرى، وتفرح لما تفيد غيرك.",
      "تلمع في الأدوار التي فيها ظهور وتأثير، وتتعب من جهد لا يراه أحد.", "عطاؤك كبير ويحتاج تقديرًا، ولو ما اتقدّر تنطفئ.", "قد تصرف بسخاء على من حولك، فتحتاج توازنًا بين العطاء ونفسك."],
    "武曲": ["وو تشيو", "الحاسم: انضباط وإنجاز",
      "نجمة الحسم والانضباط. صريح وعملي وتحب النتائج الواضحة. كلمتك ثابتة ولا تحب الدوران.",
      "قوي في الإدارة والتنفيذ والمالية والأعمال التي تحتاج التزامًا.", "تعبّر بالأفعال أكثر من الكلام، وأسلوبك قد يبدو جافًا وهو في الحقيقة اهتمام.", "علاقتك بالمال جدية: حساب ودقة وشطارة في الإنجاز."],
    "天同": ["تيان تونغ", "المسالم: راحة وطيبة",
      "نجمة الراحة والطيبة. مزاجك هادئ وتحب تعيش بسلام وتتجنب الصدام. فيك جانب طفولي يحب الاستمتاع.",
      "تنجح في بيئة ودودة، وتنفر من الضغط والمنافسة الحادة وقد تؤجل لما تتعب.", "لطيف ومتسامح، وتحب الراحة المشتركة.", "لا تحب المخاطرة وتفضل دخلًا مريحًا ومستقرًا."],
    "廉贞": ["ليان جين", "العاطفي: حدة وجاذبية",
      "نجمة العاطفة والجاذبية. فيك حدة ومبدأ وتأثر قوي، وتميل للشيء بكل قلبك أو ترفضه.",
      "قوي في الأعمال التي فيها حس وتأثير: القانون والفن والقيادة والتفاوض.", "عاطفتك عميقة وغيرتك واضحة، وتبحث عن علاقة صادقة وقوية.", "تحب المكسب الذي يأتي من جهد وتأثير شخصي."],
    "天府": ["تيان فو", "الخزنة: أمان واستقرار",
      "نجمة الخزنة والأمان. صبور ومنظم وتحب الاستقرار والحفظ. تشيل المسؤولية وتحمي ناسك.",
      "ممتاز في الإدارة والمحاسبة والإشراف وكل ما يتطلب استمرارًا.", "وفي وثابت، وتفضل علاقة آمنة ومستقرة.", "تميل للادخار والحفظ والتخطيط بعيد المدى."],
    "太阴": ["تاي ين", "القمر: حساسية وذوق",
      "نجمة القمر. حساسية وحدس وذوق راقٍ، وتحب الهدوء والتأمل. مشاعرك عميقة وتهتم بالتفاصيل.",
      "تفيد في الرعاية والفن والتصميم والكتابة والعمل الهادئ المنظم.", "رقة وحنان، وتحتاج أمانًا عاطفيًا.", "تدير أمورك بهدوء وتجمع الأشياء تدريجيًا."],
    "贪狼": ["تان لانغ", "الشغوف: طموح وجاذبية",
      "نجمة الرغبة والطموح والجاذبية. فضول وتجريب وشغف بالجديد، وتحب المتعة والعلاقات.",
      "تنجح في المجالات الاجتماعية والإبداع والتسويق والترفيه والبيع.", "جاذبية قوية وحماس، وتحتاج وضوحًا في رغبتك بالالتزام.", "تتحرك بنشاط وتفتح أكثر من باب، وتحتاج ضبطًا حتى لا تتشتت."],
    "巨门": ["جو من", "المحلل: كلام ونقد",
      "نجمة الكلام والتحليل. عقلك ناقد ودقيق وتسأل «ليه» كثيرًا. لسانك قوي، وكلامك قد يوضح وقد يجرح.",
      "مناسب للتعليم والقانون والإعلام والبحث وكل ما يحتاج كلامًا وتحليلًا.", "تحب الصراحة والنقاش، وسوء الفهم بالكلام هو أكبر تحدٍّ لك.", "يأتي دخلك غالبًا من لسانك وخبرتك."],
    "天相": ["تيان شيانغ", "الوزير: دعم وتوازن",
      "نجمة الوزير والمساعد. لطيف ومرتب وتحب المساعدة، وتعرف تساند غيرك وتوازن الأمور. تهتم بالعدل والمظهر.",
      "ممتاز في التنسيق والإدارة والمساندة والتوفيق بين الناس.", "تهتم بالقرب والمساعدة، وتحتاج شريكًا يقدّر اهتمامك.", "تحسن التنظيم والتوازن بين المصروف والمدخل."],
    "天梁": ["تيان ليانغ", "الحامي: حكمة ونصيحة",
      "نجمة الحماية والحكمة. تحب تنصح وتحمي وتشيل عن الناس، وفيك وقار يظهر مبكرًا. تفضل الصدق على المجاملة.",
      "مناسب للتعليم والاستشارة والقانون والرعاية وأدوار الإرشاد.", "حنون وحامٍ، وقد تتصرف كأخ أكبر أكثر من حبيب.", "ما تجري ورا المكسب السريع."],
    "七杀": ["تشي شا", "المقاتل: جرأة وحسم",
      "نجمة المقاتل. شجاعة وحسم وحب للتحدي. تكره التردد وتتحرك بسرعة، وحياتك فيها تغييرات كبيرة.",
      "تنجح في الأدوار الصعبة: قيادة الأزمات، العمل الميداني، المشاريع الجديدة.", "قوي ومستقل، ولا تحب الارتباط الخانق.", "تتحرك بسرعة لما ترى فرصة وتحسب خطواتك."],
    "破军": ["بو جون", "المجدد: تغيير وبداية",
      "نجمة التغيير والتجديد. تكسر القديم لتبني الجديد وتكره الجمود. حياتك فيها تحولات كبيرة وبدايات جديدة.",
      "مناسب للتغيير والتطوير والابتكار وبناء المشاريع من الصفر.", "علاقاتك قد تمر بتحولات، وتحتاج شريكًا يفهم حاجتك للتجديد.", "حركتك مع المال متغيرة، وتحتاج انضباطًا حتى لا يضيع ما بنيته."]
  };
  var MN = { "左辅": ["زوو فو", "مُعين يأتي من الأصدقاء والزملاء"], "右弼": ["يو بي", "مساعدة وتعاون من المحيطين"], "文昌": ["ون تشانغ", "ذكاء كتابي ودقة ودراسة"], "文曲": ["ون تشيو", "موهبة في الكلام والفن"],
    "天魁": ["تيان كوي", "كبير أو صاحب خبرة يفتح لك باب"], "天钺": ["تيان يوي", "دعم هادئ وفرصة تأتي بالعلاقات"], "禄存": ["لو تسون", "ثبات وحفظ لما تملكه"],
    "擎羊": ["تشينغ يانغ", "حدة وجرأة وصراحة قد تتحول لصدام"], "陀罗": ["توو لو", "إصرار وبطء وتمسك بالأمور"], "火星": ["هو شينغ", "انفعال سريع وحماس"], "铃星": ["لينغ شينغ", "غضب مكتوم وتركيز"],
    "地空": ["دي كونغ", "تفكير غير تقليدي وتخلٍّ"], "地劫": ["دي جيه", "يجعل الأشياء تُعاد وتُبنى من جديد"], "天马": ["تيان ما", "حركة وسفر وتنقل"] };
  var HELP = ["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存", "天马"];
  var BRN = { M: "في أقوى حالاتها", W: "قوية", D: "جيدة", L: "مفيدة", P: "معتدلة", B: "ضعيفة نسبيًا", X: "خافتة وتحتاج جهدًا" };
  /* نصوص عميقة اختيارية: تُحمّل من zw-texts.js، وإن غابت يعود النص القديم كما هو */
  var W = window.AQ_ZW || {};
  function wx(d, k) { return (d && k != null && d[k]) || null; }
  var PAL = { "命宫": ["النفس", "ذاتك وشخصيتك وكيف تظهر للعالم"], "兄弟": ["الإخوة", "الإخوة والأقران والعلاقات المتكافئة"], "夫妻": ["الشريك", "الزواج والعلاقة الأقرب والشريك"],
    "子女": ["الأبناء", "الأبناء والإبداع وما تنتجه"], "财帛": ["المال", "طريقة كسبك وتعاملك مع المال"], "疾厄": ["الراحة الجسدية", "عاداتك مع التعب والضغط وكيف ترتاح"],
    "迁移": ["الخارج", "السفر والأماكن الجديدة وكيف يراك الناس خارج بيتك"], "仆役": ["الأصدقاء", "الأصدقاء وفريق العمل والمساندون"], "官禄": ["العمل", "العمل والمسار المهني والطموح"],
    "田宅": ["البيت", "البيت والملكية والأساس الذي تقف عليه"], "福德": ["الراحة الداخلية", "راحة بالك وهواياتك وكيف تستمتع"], "父母": ["الوالدان", "الوالدان والرؤساء والتوجيه الذي تتلقاه"] };
  var HUA_T = { "禄": ["الوفرة", "فرص وخير يتدفق هنا، ومكان تجد فيه سهولة"], "权": ["السلطة", "قوة وإصرار وسعي للتحكم هنا"], "科": ["الوضوح", "سمعة طيبة وفهم ودعم يأتي هنا"], "忌": ["التعلّق", "نقطة تعلق وقلق تحتاج انتباهًا، ومكان تتعلم فيه الكثير"] };
  var STEMN = "جاب أول بينغ جونغ مو غي غيونغ شين إيم غيه".split(" ");
  var COLORS = {"禄":["#4e7659","#e1eee2"],"权":["#9c693b","#f2e7d4"],"科":["#537c8a","#e1edf0"],"忌":["#923f58","#f4e2e8"]};
  // Noto Sans CJK SC glyph outlines (SIL OFL 1.1, https://github.com/notofonts/noto-cjk/blob/main/LICENSE), embedded so PNG downloads retain traditional stem/branch characters.
  var ZW_GLYPHS = {"甲":"M462 705V539H203V705ZM541 705H797V539H541ZM462 468V305H203V468ZM541 468H797V305H541ZM126 777V178H203V233H462V-80H541V233H797V181H877V777Z","乙":"M95 758V681H633C116 251 90 176 90 101C90 13 160 -40 307 -40H758C884 -40 925 8 938 217C916 222 883 233 862 244C855 73 836 37 764 37H298C221 37 171 58 171 107C171 160 205 233 795 713C802 717 807 721 811 725L758 762L740 758Z","丙":"M105 549V-79H180V478H452C441 370 394 243 200 150C219 136 244 109 256 92C386 160 456 244 494 328C584 259 683 170 734 111L787 168C729 232 613 327 518 397C525 425 530 452 533 478H822V20C822 4 817 -1 798 -1C779 -2 711 -3 642 0C652 -22 664 -54 667 -76C756 -76 816 -75 851 -63C887 -51 897 -27 897 20V549H536V552V699H932V773H68V699H455V552V549Z","丁":"M60 748V671H487V43C487 21 478 14 453 13C426 12 336 12 242 15C257 -9 273 -46 279 -71C395 -71 469 -70 513 -56C556 -43 573 -18 573 43V671H939V748Z","戊":"M668 788C730 754 805 703 843 667L890 716C851 752 775 801 713 832ZM503 836C506 769 511 704 516 642H140V398C140 267 129 92 31 -33C47 -42 78 -68 90 -82C197 52 214 254 214 398V570H522C538 418 561 284 597 177C511 95 408 29 292 -19C308 -33 336 -63 347 -78C450 -30 543 31 625 106C674 2 741 -65 834 -78C913 -97 952 -33 968 128C949 137 922 153 907 167C896 55 881 -9 852 -6C778 3 723 64 682 161C765 248 834 351 886 471L814 494C774 397 720 312 655 237C627 330 608 444 595 570H940V642H589C584 705 580 769 578 836Z","己":"M153 454V81C153 -32 205 -58 366 -58C402 -58 706 -58 745 -58C907 -58 939 -11 957 169C934 173 901 186 881 199C869 46 853 16 746 16C678 16 415 16 363 16C252 16 230 28 230 81V381H751V318H830V781H140V705H751V454Z","庚":"M803 364V264H591C593 287 594 311 594 334V364ZM521 650V581H270V520H521V429H227V364H521V334C521 311 520 287 517 264H261V202H504C474 112 396 29 197 -21C213 -37 232 -65 241 -80C438 -26 527 59 565 155C629 27 739 -49 909 -82C919 -62 939 -33 955 -17C782 9 671 80 616 202H876V364H958V429H876V581H594V650ZM803 429H594V520H803ZM467 824C481 799 496 769 508 741H126V467C126 316 119 102 35 -51C54 -57 88 -73 102 -85C188 74 201 307 201 467V672H948V741H597C583 773 562 814 544 845Z","辛":"M424 823C443 790 462 748 477 712H125V643H883V712H560C544 752 518 805 494 846ZM684 640C668 585 638 508 612 455H334L387 473C376 516 346 585 317 637L248 615C275 565 301 498 312 455H55V385H459V228H103V157H459V-80H536V157H904V228H536V385H946V455H687C712 504 740 566 762 620Z","壬":"M797 827C639 770 349 727 99 702C107 685 118 654 121 634C230 644 346 657 458 674V421H50V348H458V27H119V-46H892V27H537V348H951V421H537V687C658 708 771 733 861 763Z","癸":"M890 700C853 663 793 615 743 579C716 605 692 634 669 664C718 698 775 743 820 786L760 829C729 794 680 749 635 714C610 754 588 797 570 842L504 821C555 694 630 582 724 495H289C365 568 428 662 464 773L417 794L404 790H119V726H370C346 675 315 628 278 586C242 618 182 658 133 685L87 642C136 612 195 570 230 537C169 480 100 436 30 409C45 396 65 369 74 351C135 378 195 414 250 460V424H461V324L459 288H109V217H443C409 133 315 46 62 -21C79 -36 101 -65 110 -82C338 -18 447 65 498 151C637 80 809 -18 896 -80L939 -12C845 51 664 147 526 214L527 217H894V288H539L540 323V424H749V473C800 429 857 393 917 365C929 384 951 413 969 428C903 454 842 492 787 538C840 572 900 617 948 659Z","子":"M465 540V395H51V320H465V20C465 2 458 -3 438 -4C416 -5 342 -6 261 -2C273 -24 287 -58 293 -80C389 -80 454 -78 491 -66C530 -54 543 -31 543 19V320H953V395H543V501C657 560 786 650 873 734L816 777L799 772H151V698H716C645 640 548 579 465 540Z","丑":"M134 419V344H328C317 226 305 112 292 23H46V-50H956V23H774C791 221 807 538 815 776H112V701H356C351 615 344 517 335 419ZM433 701H734C732 612 728 515 723 419H411C419 516 427 614 433 701ZM371 23C382 111 393 225 404 344H718C711 226 703 113 695 23Z","寅":"M591 46C705 3 822 -47 892 -82L950 -29C873 6 751 54 636 96ZM346 95C285 50 152 1 45 -24C59 -40 79 -66 89 -81C201 -54 333 -4 413 51ZM178 458V99H827V458H535V542H780V605H216V542H461V458ZM251 251H461V159H251ZM535 251H752V159H535ZM251 397H461V308H251ZM535 397H752V308H535ZM437 832C447 809 460 780 469 755H79V568H153V686H845V568H922V755H554C544 783 528 818 514 845Z","卯":"M564 743V-79H637V673H838V192C838 178 834 173 820 173C804 172 756 172 702 174C713 152 725 119 729 98C797 98 844 99 874 112C903 125 911 149 911 191V743ZM117 131C134 146 165 158 360 222C329 128 257 42 95 -23C111 -37 133 -64 142 -81C419 33 453 212 453 392V650H382V392C382 359 381 327 376 295L194 240V673C284 699 394 737 478 777L413 827C339 787 212 737 119 711V261C119 220 100 201 84 193C95 178 111 149 117 132Z","辰":"M291 610V540H862V610ZM319 -79C339 -64 373 -52 607 23C605 39 603 70 605 92L394 30V358H513C582 150 711 5 915 -61C926 -40 948 -11 964 4C865 31 783 79 718 143C782 184 856 239 915 291L849 333C806 289 737 232 677 189C638 238 607 295 584 358H948V428H216L217 493V715H923V789H140V493C140 333 131 111 34 -46C54 -54 88 -73 103 -86C179 39 205 209 213 358H318V60C318 16 296 -7 279 -18C292 -32 312 -62 319 -79Z","巳":"M132 781V115C132 -22 182 -55 346 -55C384 -55 694 -55 736 -55C893 -55 926 -1 944 161C922 166 889 179 869 192C854 52 838 19 734 19C669 19 394 19 340 19C229 19 209 37 209 114V380H760V319H837V781ZM760 454H209V707H760Z","午":"M54 381V305H462V-81H539V305H947V381H539V632H871V706H288C304 744 319 784 332 824L254 843C213 706 142 573 56 489C75 479 109 456 124 443C170 494 214 559 252 632H462V381Z","未":"M459 839V676H133V602H459V429H62V355H416C326 226 174 101 34 39C51 24 76 -5 89 -24C221 44 362 163 459 296V-80H538V300C636 166 778 42 911 -25C924 -5 949 25 966 40C826 101 673 226 581 355H942V429H538V602H874V676H538V839Z","申":"M186 420H458V267H186ZM186 490V636H458V490ZM816 420V267H536V420ZM816 490H536V636H816ZM458 840V708H112V138H186V195H458V-79H536V195H816V143H893V708H536V840Z","酉":"M60 773V700H355V576H116V-77H186V-26H814V-77H887V576H642V700H942V773ZM186 42V141H814V42ZM186 205V287C200 273 213 256 220 243C395 300 426 387 427 507H567V372C567 297 590 279 669 279C686 279 786 279 803 279H814V205ZM186 303V507H355C354 420 330 349 186 303ZM427 576V700H567V576ZM642 507H814V346L796 344C776 344 693 344 679 344C646 344 642 349 642 373Z","戌":"M680 788C742 756 816 707 852 672L899 722C862 757 787 803 726 832ZM545 839C548 778 551 719 555 662H139V399C139 268 129 92 39 -34C55 -43 87 -69 100 -83C176 20 203 166 212 293H512V365H215V399V590H560C573 430 594 288 627 176C552 94 463 27 361 -23C377 -38 404 -68 414 -84C504 -35 584 26 655 98C697 1 754 -62 833 -75C909 -96 949 -34 965 131C946 139 918 156 903 170C894 60 879 -5 853 -1C791 7 745 66 710 160C788 254 852 365 900 493L827 513C791 413 743 324 684 245C660 341 644 459 634 590H946V662H629C625 719 623 779 621 839Z","亥":"M797 430C653 211 384 65 58 -8C76 -28 94 -58 103 -79C282 -35 443 30 579 117C681 56 798 -22 859 -75L927 -22C862 31 745 106 645 162C733 228 808 304 867 391ZM183 369C207 378 245 383 506 401C390 313 243 246 87 204C105 185 124 156 133 136C385 210 607 346 737 532L667 567C645 534 619 503 590 474L316 460C366 512 427 580 475 637H946V710H559L574 715C559 750 527 806 500 846L424 823C446 789 470 745 485 710H58V637H378C328 579 255 500 229 478C207 460 180 452 162 448C168 431 179 389 183 369Z","紫":"M628 92C710 50 816 -17 872 -60L933 -18C876 22 771 85 690 128ZM283 119C226 68 135 17 53 -17C70 -28 97 -52 110 -65C190 -27 286 33 349 93ZM187 283C206 291 235 296 434 313C353 273 285 244 252 232C194 208 152 194 119 191C127 172 137 137 140 122C167 132 205 136 472 156V1C472 -11 469 -14 453 -15C438 -16 387 -16 328 -14C339 -33 351 -60 355 -80C428 -80 476 -79 507 -69C539 -58 547 -40 547 -1V161L800 179C831 150 857 122 875 99L940 131C893 189 797 272 718 329L657 300C684 280 713 256 741 232L343 208C472 259 602 323 729 401L678 452C639 426 597 400 555 377L347 361C407 389 468 423 525 461L470 503C388 441 279 387 245 373C214 359 189 351 167 348C175 330 184 297 187 283ZM110 767V522L41 514L49 445C169 463 343 488 508 513L506 574L348 553V669H504V731H348V840H275V543L178 531V767ZM861 779C805 749 710 718 619 694V840H546V575C546 498 570 478 668 478C689 478 823 478 846 478C921 478 944 505 953 609C932 613 903 624 886 634C883 555 875 542 839 542C809 542 696 542 675 542C627 542 619 547 619 576V632C722 656 837 689 919 725Z","微":"M198 840C162 774 91 693 28 641C40 628 59 600 68 584C140 644 217 734 267 815ZM327 318V202C327 132 318 42 253 -27C266 -36 292 -63 301 -76C376 3 392 116 392 200V258H523V143C523 103 507 87 495 80C505 64 518 33 523 16C537 34 559 53 680 134C674 147 665 171 661 189L585 141V318ZM737 568H859C845 446 824 339 788 248C760 333 740 428 727 528ZM284 446V381H617V392C631 378 647 359 654 349C666 370 678 393 688 417C704 327 724 243 752 168C708 88 649 23 570 -27C584 -40 606 -68 613 -82C684 -34 740 25 784 94C819 22 863 -36 919 -76C930 -58 953 -30 969 -17C907 21 859 84 822 164C875 274 906 407 925 568H961V634H752C765 696 775 762 783 829L713 839C697 684 670 533 617 428V446ZM303 759V519H616V759H561V581H490V840H432V581H355V759ZM219 640C170 534 92 428 17 356C30 340 52 306 60 291C89 320 118 354 147 392V-78H216V492C242 533 266 575 286 617Z","斗":"M237 722C318 684 422 625 475 585L520 648C467 688 360 744 281 780ZM123 492C213 453 328 392 386 350L431 415C373 455 255 512 167 548ZM59 191 69 117 624 198V-80H703V210L945 245L934 316L703 283V839H624V272Z","数":"M443 821C425 782 393 723 368 688L417 664C443 697 477 747 506 793ZM88 793C114 751 141 696 150 661L207 686C198 722 171 776 143 815ZM410 260C387 208 355 164 317 126C279 145 240 164 203 180C217 204 233 231 247 260ZM110 153C159 134 214 109 264 83C200 37 123 5 41 -14C54 -28 70 -54 77 -72C169 -47 254 -8 326 50C359 30 389 11 412 -6L460 43C437 59 408 77 375 95C428 152 470 222 495 309L454 326L442 323H278L300 375L233 387C226 367 216 345 206 323H70V260H175C154 220 131 183 110 153ZM257 841V654H50V592H234C186 527 109 465 39 435C54 421 71 395 80 378C141 411 207 467 257 526V404H327V540C375 505 436 458 461 435L503 489C479 506 391 562 342 592H531V654H327V841ZM629 832C604 656 559 488 481 383C497 373 526 349 538 337C564 374 586 418 606 467C628 369 657 278 694 199C638 104 560 31 451 -22C465 -37 486 -67 493 -83C595 -28 672 41 731 129C781 44 843 -24 921 -71C933 -52 955 -26 972 -12C888 33 822 106 771 198C824 301 858 426 880 576H948V646H663C677 702 689 761 698 821ZM809 576C793 461 769 361 733 276C695 366 667 468 648 576Z"};
  var STEMA = ["جيا","يي","بينغ","دينغ","وو","جي","غنغ","شين","رن","غوي"];
  function keyOf(pl) {return "house-"+pl.branch;}
  function labelOf(pl) {return "بيت "+PAL[pl.name][0];}
  function branchOf(pl) {return STEMA[pl.stem]+" · "+ANIMAL[pl.branch];}
  function details(key,t,inner,extra) { return '<details class="zw-acc zw-reading'+(extra?' '+extra:'')+'" id="zw-reading-'+key+'"><summary><span>'+t+'</span><span class="zw-show">عرض التفاصيل <span aria-hidden="true">⌄</span></span></summary><div class="zw-reading-body">'+inner+'<button type="button" class="zw-close">إغلاق التبويب</button></div></details>'; }
  function sec(key,t,inner) { return details(key,t,inner); }
  function p(t) { return '<p class="sj-p">' + t + '</p>'; }
  function sn(id) { return (ST[id] || MN[id] || [id])[0]; }
  function brOf(s) { return s.br ? " (" + BRN[s.br] + ")" : ""; }
  function palName(pl) { return PAL[pl.name][0]; }
  /* Traditional 12 palaces in the fixed 4×4 perimeter. */
  var GRID = [[5, 6, 7, 8], [4, null, null, 9], [3, null, null, 10], [2, 1, 0, 11]];
  function unknown(c) {return "لم يُدخل وقت الميلاد؛ استُخدم فرع الفأر (子، 23:00–01:00) افتراضيًا. مواضع البيوت ونجومها ودورات العمر تقريبية وغير مؤكدة؛ أدخل وقت الميلاد الدقيق لتحديدها.";}
  function board(c) {
    var ink="#392b2c", gold="#a9813d", teal="#5b8a7b", muted="#776954", L=c.lunar, ming=c.palaces[c.ming],body=c.palaces[c.shen],z=c.palaces[c.ziwei];
    function rect(x,y,w,h,fill,stroke,r,sw){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+(stroke||"none")+'" stroke-width="'+(sw||1)+'"/>';}
    function txt(x,y,v,size,fill,weight,ltr,max){return '<text x="'+x+'" y="'+y+'" fill="'+(fill||ink)+'" font-size="'+size+'" font-weight="'+(weight||400)+'" text-anchor="middle" direction="'+(ltr?"ltr":"rtl")+'"'+(max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(v)+'</text>';}
    function glyphs(x,y,str,size,fill){return '<g aria-label="'+esc(str)+'">'+Array.from(str).map(function(ch,i){return '<path fill="'+fill+'" d="'+ZW_GLYPHS[ch]+'" transform="translate('+(x+i*size)+' '+y+') scale('+(size/1000)+' '+(-size/1000)+')"/>';}).join("")+'</g>';}
    function group(key,label,inside,extra){return '<g role="button" tabindex="0" data-zw-reading="'+key+'" aria-label="'+esc(label)+'" style="cursor:pointer" '+(extra||"")+'><title>'+esc(label)+'</title>'+inside+'</g>';}
    function badge(x,y,hua,major){var color=COLORS[hua],height=major?18:13;return rect(x,y-height+4,55,height,color[1],color[0],5,.6)+txt(x+27.5,y,HUA_T[hua][0],major?10.5:9.5,color[0],650);}
    function starLine(s,x,y,major){var nm=sn(s.id),size=major?17:12, max=s.hua?115:175;return '<g data-zw-star="'+esc(s.id)+'" data-zw-star-kind="'+(major?"major":"minor")+'"'+(s.hua?' data-zw-hua="'+esc(s.hua)+'"':'')+'>'+txt(x+(s.hua?33:0),y,nm,size,major?ink:muted,major?650:400,false,nm.length*size*.57>max?max:0)+(s.hua?badge(x-90,y,s.hua,major):"")+'</g>';}
    var summary = ELN[c.bureau.el]+" "+c.bureau.n, lunar=L.year+"/"+L.month+"/"+L.day+(L.leap?" (كبيس)":"");
    var out='<svg class="aq-zw-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1160" role="group" aria-label="خريطتك زي وي دو شو" data-zw-bureau="'+esc(summary)+'" data-zw-lunar="'+esc(lunar)+'" data-zw-ming="'+esc(branchOf(ming))+'" data-zw-body="'+esc(labelOf(body))+'" data-zw-ziwei="'+esc(labelOf(z))+'" data-zw-time="'+(c.hasTime?"محدد":"فرع الفأر افتراضي")+'" style="display:block;width:100%;height:auto;max-width:900px;margin:auto;font-family:Cairo,Arial,sans-serif"><defs><pattern id="zw-gold-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" stroke="#c9ad73" stroke-width=".65" opacity=".18" fill="none"/></pattern></defs>';
    out+=rect(4,4,892,1152,"#ffffff","#cdb481",25,1.2)+rect(14,14,872,1132,"url(#zw-gold-grid)","#e5d8bd",18)+txt(450,58,"خريطة زي وي دو شو",35,"#67223c",700)+txt(410,87,"ZI WEI DOU SHU",14,muted,500,true)+glyphs(490,88,"紫微斗数",14,gold)+txt(450,116,"لوحة البيوت الاثنا عشر · عقيق أسترو",15,muted,500);
    GRID.forEach(function(row,ri){row.forEach(function(b,ci){
      if(b==null)return;
      var pl=c.palaces[b],x=26+216*ci,y=150+216*ri,isM=b===c.ming,isB=b===c.shen;
      var fill=isM?"#fcf5e6":isB?"#eff7f3":"#fff",stroke=isM?gold:isB?teal:"#a58d62";
      var cell=rect(x,y,200,200,fill,stroke,6,isM||isB?3:2.1);
      if(isM&&isB)cell+=rect(x+4,y+4,192,192,"none",teal,4,1.8);
      cell+=rect(x+6,y+6,188,28,isM?"#f2e7d4":isB?"#e1eee2":"#f6f3ee","none",4)+txt(x+100,y+26,palName(pl),19,isM?gold:isB?teal:"#67223c",700,false, palName(pl).length>18?176:0)+glyphs(x+14,y+51,Z.STEMS.charAt(pl.stem)+Z.BRANCHES.charAt(b),15,gold)+txt(x+145,y+51,pl.decade.join(" – "),13,muted,500,true)+txt(x+100,y+65,branchOf(pl),11,muted,400);
      cell+='<path d="M'+(x+12)+' '+(y+70)+'h176" stroke="#d9c5a0" stroke-width="1"/>';
      var major=pl.major,minor=pl.minor,top=y+87;
      if(!major.length)cell+=txt(x+100,top,"بلا نجمة رئيسية",13,muted,500);
      major.forEach(function(s,i){cell+=starLine(s,x+100,top+i*19,true);});
      var minTop=top+Math.max(1,major.length)*19, available=y+176-minTop;
      var step=Math.min(14,available/Math.max(1,minor.length-1));
      // Maximum 6 minors in real engine; always display every one.
      minor.forEach(function(s,i){cell+=starLine(s,x+100,minTop+i*step,false);});
      if(isM||isB)cell+=txt(x+100,y+193,isM&&isB?"النفس · الجسد":isM?"النفس":"الجسد",13,isM?gold:teal,700);
      out+=group(keyOf(pl),labelOf(pl),cell,'data-zw-house="'+b+'" data-zw-major="'+major.length+'" data-zw-minor="'+minor.length+'"');
    });});
    var center=rect(242,366,416,416,"#fff","#c2a775",6,2.1)+txt(450,410,"ملخص خريطتك",27,"#67223c",700)+txt(450,443,"الدورة العنصرية",15,muted,500)+txt(450,470,summary,26,gold,700)+txt(450,510,"تاريخ الميلاد القمري",15,muted,500)+txt(450,537,lunar,20,ink,600,true)+txt(450,576,"بيت النفس · "+branchOf(ming),17,gold,650)+txt(450,607,"بيت الجسد · "+palName(body),17,teal,650)+txt(450,638,"زي وي · "+palName(z),17,ink,650);
    center+=txt(450,686,c.hasTime?"وقت الميلاد محدد":"وقت الميلاد غير معروف",16,c.hasTime?muted:"#923f58",600)+(!c.hasTime?txt(450,713,"فرع الفأر افتراضي · النتائج تقريبية",15,"#923f58",600):"")+txt(450,754,"اضغط لعرض التفاصيل",14,muted,500);
    out+=group("summary","خريطتك بإيجاز",center,'data-zw-center="true"');
    Z.HUA_NAMES.forEach(function(h,i){var x=26+i*216,cx=x+100,color=COLORS[h];out+=group("transformations",HUA_T[h][0],rect(x,1026,200,43,color[1],color[0],20,1.2)+txt(cx,1053,HUA_T[h][0],20,color[0],650),'data-zw-legend="'+h+'"');});
    out+=txt(450,1103,"الذهبي: بيت النفس     ·     الأخضر المزرق: بيت الجسد",18,muted,500)+txt(450,1135,"العمر بالسنوات القمرية الصينية · الساحات تعرض النجوم الفعلية",15,muted,400)+"</svg>";
    return '<div class="zw-chart-wrap">'+out+'<p class="sj-board-note">خريطتك بتقسيم زي وي دو شو التقليدي. اضغط أي بيت أو الملخص أو أحد التحولات لفتح قراءته.</p></div>';
  }
  function bindReadings(box) {
    function open(key){var d=box.querySelector("#zw-reading-"+key);if(!d)return;var parent=d.parentElement.closest("details");while(parent){parent.open=true;parent=parent.parentElement.closest("details");}d.open=true;d.scrollIntoView({block:"start",behavior:"smooth"});}
    box.querySelector(".aq-zw-chart").addEventListener("click",function(e){var g=e.target.closest("[data-zw-reading]");if(g)open(g.dataset.zwReading);});
    box.querySelector(".aq-zw-chart").addEventListener("keydown",function(e){var g=e.target.closest("[data-zw-reading]");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();open(g.dataset.zwReading);}});
    box.querySelectorAll(".zw-close").forEach(function(b){b.addEventListener("click",function(){var d=b.closest("details");d.open=false;d.querySelector("summary").focus({preventScroll:true});d.scrollIntoView({block:"nearest",behavior:"smooth"});});});
  }
  function starsOf(pl) { return pl.major; }
  function palText(c, pl, key) {
    var pn = PAL[pl.name], src = pl, borrowed = false, segs = [];
    if (!pl.major.length) { src = c.palaces[(pl.branch + 6) % 12]; borrowed = true; }
    var idx = { "夫妻": 4, "官禄": 3, "财帛": 5 }[pl.name];
    function plain(h) { return String(h).replace(/<[^>]+>/g, " ").length; }
    function add(pri, html, must) { if (html) segs.push({ p: pri, h: html, m: !!must }); }
    add(1, p(wx(W.pal, pl.name) || pn[1] + "."), true);
    if (borrowed) {
      add(2, p(wx(W.empty, pl.name) || "البيت بلا نجمة رئيسية، فيُقرأ من البيت المقابل له."), true);
      add(2, p("ويُقرأ هنا من البيت المقابل: <b>" + palName(src) + "</b> — " + PAL[src.name][1] + "."));
    }
    src.major.forEach(function (s) {
      var d = ST[s.id], line = wx(W.star, s.id + "|" + pl.name);
      if (!line) { if (pl.name === "命宫") line = d[2]; else if (idx) line = d[idx]; else line = "هنا تظهر طاقة «" + d[0] + "» (" + d[1] + ")"; }
      var br = wx(W.br, s.br);
      add(1, '<p class="sj-p"><b>' + d[0] + " " + esc(s.id) + "</b>" + brOf(s) + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") + ": " + line + (br ? " " + br : "") + "</p>", true);
      if (s.hua) add(5, p("<b>تحول " + HUA_T[s.hua][0] + " في هذا البيت:</b> " + (wx(W.hua, s.hua) || "")));
    });
    if (src.major.length === 2) {
      var a = src.major[0].id, b2 = src.major[1].id;
      var pt = wx(W.pair, a + "+" + b2) || wx(W.pair, b2 + "+" + a);
      if (pt) add(3, p("<b>النجمتان معًا:</b> " + pt));
    }
    var mi = pl.minor.filter(function (s) { return MN[s.id]; });
    if (mi.length) {
      add(4, p("<b>نجوم مساعدة:</b> " + mi.map(function (s) { return MN[s.id][0] + " (" + MN[s.id][1] + ")" + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") }).join("، ") + "."));
      mi.forEach(function (s) { var mt = wx(W.minor, s.id); if (mt) add(7, p("<b>" + MN[s.id][0] + ":</b> " + mt)); });
    }
    var at = wx(W.act, pl.name);
    if (at) add(6, p(at));
    if (!segs.length) return "";
    var total = 0, out = "";
    segs.slice().sort(function (a, b) { return a.p - b.p; }).forEach(function (g) {
      var l = plain(g.h);
      if (g.m || total + l <= 1450) { out += g.h; total += l; }
    });
    return details(keyOf(pl),labelOf(pl)+" · "+branchOf(pl),out);
  }
  function render(c, box, name, now) {
    W = window.AQ_ZW || W;
    var ming = c.palaces[c.ming], body = c.palaces[c.shen];
    var out = (!c.hasTime ? '<p class="zw-warning" role="status">'+unknown(c)+'</p>' : "") + (name ? '<h3 class="sj-name">' + esc(name) + '</h3>' : "") + board(c);
    var L = c.lunar;
    out += '<div class="sj-plain">';
    out += sec("summary","خريطتك بإيجاز", p("ميلادك بالتقويم القمري الصيني: يوم <b>" + L.day + "</b> من الشهر <b>" + (L.leap ? "الكبيس " : "") + L.month + "</b> سنة <b>" + L.year + "</b>، وهي سنة " + Z.STEMS.charAt(c.yearStem) + Z.BRANCHES.charAt(c.yearBranch) + " (" + ANIMAL[c.yearBranch] + ").") +
      p("بيت نفسك في فرع <b>" + Z.BRANCHES.charAt(c.ming) + "</b>، ودورة عنصرك <b>" + ELN[c.bureau.el] + " " + c.bureau.n + "</b>، ونجمة زي وي عندك في بيت «<b>" + palName(c.palaces[c.ziwei]) + "</b>». " + (c.hasTime ? "" : unknown(c))) +
      p("بيت الجسد (مكان ثقلك العملي في الحياة) في <b>" + palName(body) + "</b>.") +
      p("وإذا أردت جملة واحدة تلخص خريطتك: ما يواجه به الناس فيك هو " + (ming.major.length ? "طبع «" + ST[ming.major[0].id][0] + "»" : "طبع البيت المقابل لبيت نفسك") + "، وثقل عملك اليومي يقع في " + PAL[body.name][1] + ".") +
      (function () {
        var ji = c.hua.filter(function (h) { return h.type === "忌"; })[0] || {}, lu = c.hua.filter(function (h) { return h.type === "禄"; })[0] || {};
        var jp = ji.branch == null ? null : c.palaces[ji.branch], lp = lu.branch == null ? null : c.palaces[lu.branch];
        return p("نجمة زي وي نفسها تحل في بيت «" + palName(c.palaces[c.ziwei]) + "»، وهذا يفسر أين تريد أن تكون لك الكلمة الأولى: " + PAL[c.palaces[c.ziwei].name][1] + ". راقب هذا المجال، فهو المكان الذي تطلب فيه الاعتراف أكثر من غيره.") +
        p("أطول درس في خريطتك يقع في " + (jp ? "بيت «" + palName(jp) + "»" : "أحد بيوتك") + "، لأن تحول التعلق يحل فيه: ما تتعلق به هناك يأخذ منك وقتًا أكثر من أي شيء آخر. وأسهل باب يُفتح لك هو " + (lp ? "بيت «" + palName(lp) + "»" : "حيث تحل الوفرة") + ". اعرف الاثنين، فهما يشرحان كثيرًا من إيقاع حياتك.");
      })() + (c.late ? p("وُلدت بعد الساعة 23:00، وهي ساعة «زي» التي يحسب لها اليوم التالي في هذه الطريقة.") : ""));
    out += palText(c, ming, false);
    out += sec("houses","البيوت الاثنا عشر", c.palaces.slice().sort(function (a, b) { return Z.PALACES.indexOf(a.name) - Z.PALACES.indexOf(b.name); }).filter(function (x) { return x.name !== "命宫"; }).map(function (x) { return palText(c, x, false); }).join(""));
    out += sec("transformations","التحولات الأربعة", p("تتحدد من جذع سنة ميلادك، وتبين أين تسهل أمورك وأين تحتاج تعلمًا:") + c.hua.map(function (h) {
      var pl = h.branch == null ? null : c.palaces[h.branch];
      return p("<b>" + HUA_T[h.type][0] + " (" + h.type + ")</b>: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " في بيت " + palName(pl) : "") + ". " + HUA_T[h.type][1] + ".") + (wx(W.huaUse, h.type) ? p(wx(W.huaUse, h.type)) : "");
    }).join(""));
    var by = c.lunar.year, cur = Z.toLunar(now.getFullYear(), now.getMonth() + 1, now.getDate()), age = cur ? cur.year - by + 1 : null;
    out += sec("decades","دورات عمرك", p("كل دورة عشر سنوات وتنتقل بين بيوتك" + (age ? ". عمرك الآن بالحساب الصيني <b>" + age + "</b>." : ".")) +
      c.palaces.filter(function (x) { return x.decade; }).sort(function (a, b) { return a.decade[0] - b.decade[0]; }).slice(0, 10).map(function (x) {
        var isNow = age && age >= x.decade[0] && age <= x.decade[1];
        var dec = isNow ? wx(W.dec, x.name) : null;
        return p((isNow ? "<b>◄ الآن: " : "<b>") + "من " + x.decade[0] + " إلى " + x.decade[1] + "</b>: بيت " + palName(x) + " (" + PAL[x.name][1] + ")" + (x.major.length ? " بنجوم " + x.major.map(function (s) { return ST[s.id][0]; }).join(" و") : "") + ".") + (dec ? p("<b>دورتك الحالية:</b> " + dec) : "");
      }).join(""));
    var fy = Z.flowYear(c, now.getFullYear(), now.getMonth() + 1, now.getDate());
    if (fy) {
      var fp = c.palaces[fy.branch];
      out += sec("year","سنتك الحالية", p("السنة القمرية الجارية <b>" + fy.lunarYear + "</b> (" + Z.STEMS.charAt(fy.stem) + Z.BRANCHES.charAt(fy.branch) + "، " + ANIMAL[fy.branch] + "). تتجه الأنظار فيها إلى بيت <b>" + palName(fp) + "</b> (" + PAL[fp.name][1] + ").") +
        fy.hua.map(function (h) { var pl = h.branch == null ? null : c.palaces[h.branch]; return p("<b>" + HUA_T[h.type][0] + "</b> هذه السنة: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " عندك في بيت " + palName(pl) : "") + "."); }).join("") +
        (wx(W.year, fp.name) ? p("<b>طابع السنة:</b> " + wx(W.year, fp.name)) : "") +
        p("اقرأ هذه السنة كتغيير في التركيز لا كحكم على النتيجة. البيت الذي تتجه إليه الأنظار هو ما ستحتاج أن تعطيه وقتًا وانتباهًا، وما تعطيه سيعطيك. وما تتجاهله هذا العام لا يختفي، ينتظر دورة أخرى.") +
        p("عمليًا: ضع هذه السنة هدفًا واحدًا يخص بيت «" + palName(fp) + "»، وهدفًا آخر لا علاقة له به، حتى لا تصير حياتك كلها في مكان واحد. وراجع بعد ستة أشهر: ما الذي تغير فعلًا؟ الجواب يقول لك هل تحركت مع السنة أم انتظرتها."));
    }
    out += sec("calculation","كيف حُسبت؟", p("الحساب فعلي من تقويم صيني قمري كامل لسنوات 1900 إلى 2100، فتاريخ ميلادك يتحول إلى يوم وشهر وسنة قمرية، وساعة ميلادك إلى واحد من اثني عشر فرعًا. من الشهر والساعة يتحدد بيت النفس، ومن جذع السنة وبيت النفس تتحدد دورة العنصر، ومنها موضع نجمة زي وي، وبقية النجوم تُوزّع حولها."));
    out += '</div>'; box.innerHTML = '<style>#zw-result .zw-reading{background:#fff;border:1px solid #d9c5a0;border-radius:15px;margin:14px 0;padding:0;scroll-margin-top:145px;box-shadow:0 3px 12px #9b7b4210;overflow:hidden}#zw-result .zw-reading>summary{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 14px;font-weight:700;color:#392b2c;list-style:none}#zw-result .zw-reading>summary::-webkit-details-marker{display:none}#zw-result .zw-show{font-size:12px;white-space:nowrap;color:#8b6732;border:1px solid #d6bb7d;border-radius:8px;padding:6px 9px;font-weight:600}#zw-result .zw-reading[open]>summary .zw-show span{display:inline-block;transform:rotate(180deg)}#zw-result .zw-reading-body{padding:0 14px 16px}#zw-result .zw-close{display:block;margin:14px auto 0;padding:8px 16px;border:1px solid #c8ad76;border-radius:8px;background:white;color:#67223c;font:inherit;cursor:pointer}#zw-result .aq-zw-chart [role=button]:focus-visible{outline:3px solid #67223c;outline-offset:2px}#zw-result .zw-warning{border:1px solid #c8ad76;border-radius:10px;background:#fff8e9;padding:12px;color:#67223c}</style>' +out; bindReadings(box);
  }
  function init() {
    var f = $("#zw-form"); if (!f) return;
    var out = $("#zw-result"), err = $("#zw-err"), nt = $("#zw-notime"), tm = $("#zw-time");
    if (nt && tm) nt.addEventListener("change", function () { tm.disabled = nt.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      try {
        var d = ($("#zw-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1901 || d[0] > 2099) throw new Error("التاريخ المتاح من 1901 إلى 2099.");
        var g = $("#zw-gender").value; if (!g) throw new Error("اختر الجنس، فاتجاه دورات العمر يتبعه.");
        var h = null; if (!(nt && nt.checked) && tm.value) h = Number(tm.value.split(":")[0]);
        var c = Z.compute({ year: d[0], month: d[1], day: d[2], hour: h, female: g === "female" });
        if (!c) throw new Error("تعذر تحويل التاريخ.");
        
        render(c, out, ($("#zw-name").value || "").trim(), new Date()); out.hidden = false; out.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  if (typeof window !== "undefined") window.AqZiweiUI = { render: render, palText: palText };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
