/* عقيق أسترو · واجهة تسع النجوم اليابانية (تعتمد على kigaku-engine.js وastronomy.min.js) */
(function () {
  "use strict";
  var K = window.AqKigaku; if (!K) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  /* نصوص عميقة اختيارية: تُحمّل من kg-texts.js، وإن غابت يعود النص القديم كما هو */
  var KW = window.AQ_KG || {};
  function kx(d, k) { return (d && k != null && d[k]) || null; }
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var EL = ["الخشب", "النار", "الأرض", "المعدن", "الماء"], ELCLS = ["wood", "fire", "earth", "metal", "water"];
  var DIRN = { center: "المركز", NW: "الشمال الغربي", W: "الغرب", NE: "الشمال الشرقي", S: "الجنوب", N: "الشمال", SW: "الجنوب الغربي", E: "الشرق", SE: "الجنوب الشرقي" };
  var HOME = { 1: "N", 2: "SW", 3: "E", 4: "SE", 5: "center", 6: "NW", 7: "W", 8: "NE", 9: "S" };
  var S = {
    1: { n: "الماء الأبيض", el: 4, col: "الأبيض والأسود والأزرق الداكن", tri: "الماء العميق",
      t: "هادئ من برّه وعميق من جوّه. تسمع أكتر ما تتكلم، وتعرف تتأقلم مع أي مكان زي الماء ما بياخد شكل الإناء. عندك قدرة على الصبر والمرور من الضيق.",
      s: "حدس قوي، مرونة، قدرة على كتمان الأسرار، وعمق في الفهم.", w: "العزلة وتكرار التفكير. لما تنغلق على نفسك الأمور تكبر في رأسك أكتر من حجمها.",
      work: "تنجح في الأعمال التي تحتاج صبرًا وتركيزًا وفهمًا للناس: البحث، الاستشارة، الكتابة، التحليل.", love: "تحب علاقة هادئة فيها أمان، وتفتح قلبك ببطء. محتاج شريك يحترم صمتك.",
      inner: "من الداخل تميل للتفكير الطويل والانسحاب وقت الضغط، وتحتاج وقتًا لوحدك لتعيد ترتيب مشاعرك." },
    2: { n: "الأرض السوداء", el: 2, col: "الأسود والبني والأصفر الترابي", tri: "الأرض الأم",
      t: "شخص يعتني ويحتمل ويخدم. تشتغل بصمت وتلاحظ التفاصيل اللي غيرك يفوتها. الناس ترتاح لك لأنك ثابت وتعطي بدون ضجة.",
      s: "صبر، التزام، دقة، وقدرة على احتواء الآخرين.", w: "إنك تتحمل أكتر من طاقتك، وتقلق على كل شيء. تعلم تقول لا.",
      work: "مناسب للعمل المنظم والتفصيلي والخدمي: الإدارة، الرعاية، التعليم، الحرف.", love: "تعطي الاهتمام بالأفعال، وتحب شريكًا يقدّر تعبك ويشاركك الحمل.",
      inner: "من الداخل تقلق وتفكر في واجباتك تجاه الناس، وتحس بالراحة لما تكون مفيدًا." },
    3: { n: "الخشب الأخضر المزرق (الرعد)", el: 0, col: "الأخضر الفاتح والأزرق", tri: "الرعد",
      t: "طاقة تبدأ بسرعة وتتحمس فجأة. عندك صوت واضح وحماس معدٍ، وتحب البدايات والمشاريع الجديدة. تقول اللي في قلبك بسرعة.",
      s: "حماس، جرأة، سرعة في البدء، وصدق مباشر.", w: "الاندفاع وسرعة الملل، وإنك تبدأ أكتر ما تكمل.",
      work: "أنسب مجالات البدء والتجربة: المشاريع الجديدة، الإعلام، الموسيقى، البيع، كل ما فيه حركة وطاقة.", love: "تحب بحماس وتزعل بسرعة وتصالح بسرعة. محتاج شريكًا يتحمل طاقتك.",
      inner: "من الداخل متقلب الحماس: فرحة كبيرة ثم هدوء مفاجئ، وتحتاج حرية في الحركة." },
    4: { n: "الخشب الأخضر (الريح)", el: 0, col: "الأخضر الغامق والأزرق الفاتح", tri: "الريح",
      t: "لطيف ومرن ويحب التواصل. تتحرك بين الناس والأماكن بسهولة وتبني الثقة بالكلمة الطيبة. تقدر تقنع بدون ضغط.",
      s: "لباقة، علاقات واسعة، مرونة، وحسن تقدير للأجواء.", w: "التردد وتأجيل القرار، وإنك تحاول إرضاء الجميع.",
      work: "مناسب للتواصل والسفر والتجارة والتسويق والتدريب والعمل مع الناس.", love: "رومانسي وحساس للكلمة، ويحتاج وضوحًا من الطرف الآخر.",
      inner: "من الداخل تفكر كثيرًا في رأي الناس وتخاف من الصدام، فتأخذ وقتًا في الحسم." },
    5: { n: "الأرض الصفراء (المركز)", el: 2, col: "الأصفر والذهبي والبني", tri: "مركز اللوح",
      t: "نجمة المركز، قوية ومؤثرة. الناس تلاحظ وجودك وتتأثر بقراراتك. تحب تمسك الدفة وتعيش بكل أو لا شيء، ومشاعرك قوية.",
      s: "قيادة، حضور، قدرة على التحمّل والبدء من جديد بعد الانهيار.", w: "العناد والسيطرة، والمرور بدورات هدم وبناء.",
      work: "تنجح في القيادة والإدارة والأعمال التي تحتاج قوة قرار وتحمل مسؤولية.", love: "علاقاتك عميقة وقوية، ومحتاج شريكًا لا يخاف من شخصيتك.",
      inner: "من الداخل قوي الإحساس، ولا ترضى بنصف الشيء، وتواجه نفسك بصدق." },
    6: { n: "المعدن الأبيض (السماء)", el: 3, col: "الأبيض والفضي والذهبي", tri: "السماء",
      t: "شخص مبدئي ومسؤول. تحب النظام والاحترام وتعرف تقود بوضوح. الناس تحس منك بالجدية والثقة.",
      s: "قيادة، التزام، رؤية بعيدة، وكرامة.", w: "الكبرياء والكمال الزائد، وصعوبة قبول الخطأ.",
      work: "مناسب للقيادة والإدارة العليا والقانون والتخطيط والأعمال التي تحتاج مسؤولية.", love: "وفي ومحافظ، ويحتاج شريكًا يحترم مبادئه.",
      inner: "من الداخل تحاسب نفسك بقسوة وتحمل هم المسؤولية، وتحتاج تعلم تسامح نفسك." },
    7: { n: "المعدن الأحمر (البحيرة)", el: 3, col: "الأحمر والذهبي والوردي", tri: "البحيرة",
      t: "ظريف وجذاب ويحب المتعة والكلام الطيب. تحب الحياة الحلوة والأجواء المرحة وتنشر السعادة بسهولة.",
      s: "جاذبية، حس فكاهة، ذوق، ومهارة في الكلام.", w: "الإسراف في الراحة والكسل، وتأجيل الجد.",
      work: "مناسب للضيافة والفن والمبيعات والإعلام والتواصل.", love: "رومانسي ويحب الاهتمام والأجواء الجميلة، ويحتاج شريكًا مرحًا.",
      inner: "من الداخل تحب الراحة والمتعة وتقلق إذا غاب التقدير." },
    8: { n: "الأرض البيضاء (الجبل)", el: 2, col: "الأبيض والبيج والأصفر الفاتح", tri: "الجبل",
      t: "ثابت وصبور وحياتك فيها تحولات كبيرة تقف عندها كالجبل. تحب الاستقرار وتبني ببطء، وإذا قررت لا تتراجع بسهولة.",
      s: "ثبات، عزيمة، قدرة على التحول، وحس عملي.", w: "العناد والتمسك الزائد بالماضي.",
      work: "مناسب للعقارات والإدارة والتخزين والتخطيط طويل الأمد والعمل التنظيمي.", love: "جاد وصادق، ويحتاج وقتًا ليثق، وإذا وثق صار سندًا.",
      inner: "من الداخل لا تحب التغيير المفاجئ لكنك تصل لقرارات حاسمة عند الحاجة." },
    9: { n: "النار البنفسجية", el: 1, col: "البنفسجي والأحمر والبرتقالي", tri: "النار",
      t: "شخص لامع وحماسي وعنده رؤية. تضيء المكان وتلفت الأنظار، وعاطفتك قوية وتحب الحقيقة الواضحة. ذكاؤك سريع في التقاط الصورة الكبيرة.",
      s: "رؤية، تألق، شغف، وسرعة بديهة.", w: "الانفعال والتسرع، والاحتراق من كثرة الحماس.",
      work: "مناسب للفن والإعلام والتعليم والقيادة الملهمة وكل ما فيه ظهور وإلهام.", love: "عاطفي ودافئ، ويحتاج شريكًا يفهم حماسه وتقلبه.",
      inner: "من الداخل تشتعل بسرعة وتحتاج تعبّر عن مشاعرك قبل أن تتراكم." }
  };
  var PAL = { center: "سنة الثقل والتركيز: القرارات الكبيرة والمسؤولية، وفرصة لإعادة ترتيب الأساسيات.", NW: "سنة الدعم والفرص: علاقات مع أصحاب الخبرة والمسؤولية، وطريق للتقدم.",
    W: "سنة المتعة والمكافأة: تستمتع بثمار جهدك وتفتح اجتماعيًا.", NE: "سنة التغيير: تغلق صفحة وتبدأ أخرى، وقرارات عن وضعك وحياتك.",
    S: "سنة الوضوح والظهور: تُرى أكثر ويتضح ما كان مخفيًا.", N: "سنة العمق: تراجع نفسك وتتعامل مع ما كان مؤجلًا بهدوء.",
    SW: "سنة العمل والصبر: جهد منتظم وأساسات تبنيها خطوة خطوة.", E: "سنة الانطلاق: بدايات جديدة وطاقة نشاط وتحرك.", SE: "سنة التواصل: علاقات وسفر وتعاملات تتوسع." };
  var REL_GEN = [1, 2, 3, 4, 0]; /* خشب->نار->أرض->معدن->ماء->خشب: ما يولده العنصر */
  function starsOfEl(e) { var r = []; for (var i = 1; i <= 9; i++) if (S[i].el === e) r.push(i); return r; }
  function nums(a) { return a.map(function (x) { return "<b>" + x + "</b>"; }).join(" و"); }
  var ROWS = [["SE", "S", "SW"], ["E", "center", "W"], ["NE", "N", "NW"]], PSTAR = { SE: 4, S: 9, SW: 2, E: 3, center: 5, W: 7, NE: 8, N: 1, NW: 6 };

  // The fixed south-up Lo Shu, personal stars, and rotating annual palace
  // are distinct layers. Values are the same as the reading below.
  var SHORT=["","الماء الأبيض","الأرض السوداء","الخشب الأزرق","الخشب الأخضر","الأرض الصفراء","المعدن الأبيض","المعدن الأحمر","الأرض البيضاء","النار البنفسجية"];
  var JP=["","一白水星","二黒土星","三碧木星","四緑木星","五黄土星","六白金星","七赤金星","八白土星","九紫火星"];
  var TINT=["","#eef4f7","#ece9e5","#e6f0f1","#e7f0e4","#faf1d9","#f2f3f5","#f6e8e8","#f7f3ea","#f0e9f4"];
  var INK=["","#5f7f91","#4e4b49","#4c7c91","#547c5b","#b39750","#969aa6","#a35f60","#b5a88d","#825d91"];
  // Noto Sans CJK JP outlines: SIL Open Font License 1.1. Vector outlines
  // are independent of installed fonts in the detached PNG export.
  var CJK={"学":"M463 347V275H60V204H463V11C463 -3 458 -8 438 -9C417 -10 349 -10 272 -8C285 -29 299 -60 305 -81C396 -81 453 -80 490 -69C527 -57 539 -36 539 10V204H945V275H539V301C628 343 721 407 784 470L735 506L719 502H228V436H644C602 404 551 371 502 347ZM406 820C436 776 467 717 480 674H276L308 690C292 729 250 786 212 828L149 799C180 761 214 712 234 674H80V450H152V606H853V450H928V674H772C806 714 843 762 874 807L795 834C771 786 726 720 688 674H512L553 690C540 733 505 797 471 845Z","土":"M458 837V518H116V445H458V38H52V-35H949V38H538V445H885V518H538V837Z","黒":"M343 90C354 37 360 -32 360 -74L433 -65C433 -24 424 44 411 96ZM546 88C568 36 591 -32 599 -74L672 -57C663 -15 639 52 615 102ZM749 92C798 39 854 -35 879 -81L952 -52C925 -5 867 67 818 117ZM169 118C145 52 101 -14 51 -51L119 -83C172 -41 215 32 240 100ZM236 591H460V492H236ZM535 591H767V492H535ZM236 745H460V648H236ZM535 745H767V648H535ZM55 213V148H947V213H535V298H872V359H535V432H842V805H164V432H460V359H140V298H460V213Z","火":"M201 637C186 526 151 416 70 356L135 312C224 380 258 502 276 621ZM829 639C795 551 733 431 683 357L746 327C798 399 862 513 910 607ZM496 826H455V501C455 385 386 110 49 -18C65 -35 90 -65 100 -81C384 36 476 258 495 356C515 259 613 29 903 -81C914 -60 938 -29 954 -12C607 111 536 387 536 502V826Z","五":"M159 448V375H351C328 257 303 141 280 49H56V-25H946V49H780V448H446L488 669H875V743H120V669H404C393 600 380 524 366 448ZM364 49C384 140 409 255 432 375H703V49Z","星":"M242 594H758V504H242ZM242 739H758V651H242ZM169 799V444H835V799ZM233 443C193 355 123 268 50 212C68 201 99 179 113 165C148 195 184 234 217 277H462V182H182V121H462V12H65V-54H937V12H540V121H832V182H540V277H874V341H540V422H462V341H262C279 367 294 395 307 422Z","白":"M446 844C434 796 411 731 390 680H144V-80H219V-7H780V-75H858V680H473C495 725 519 778 539 827ZM219 68V302H780V68ZM219 376V604H780V376Z","赤":"M734 334C797 253 867 144 896 76L969 111C937 180 864 286 801 363ZM193 358C164 279 101 182 32 122C49 113 77 93 92 79C164 144 230 248 268 338ZM157 719V648H460V505H58V433H361V375C361 252 345 90 159 -32C178 -44 204 -69 215 -86C415 48 436 231 436 373V433H586V14C586 0 581 -3 565 -4C550 -5 498 -6 442 -4C453 -25 465 -57 468 -79C543 -79 592 -78 624 -66C654 -53 664 -31 664 13V433H946V505H537V648H866V719H537V839H460V719Z","気":"M252 591V528H831V591ZM254 842C212 701 135 572 38 492C57 481 92 456 106 443C168 501 224 579 269 669H926V734H299C311 763 322 794 332 825ZM137 448V383H713C719 108 741 -80 874 -81C936 -80 951 -35 958 91C942 101 921 119 905 136C904 51 899 -7 879 -7C803 -7 789 188 788 448ZM161 276C223 241 290 199 353 154C269 78 170 15 64 -30C82 -44 109 -73 120 -88C224 -37 325 30 412 111C483 57 546 2 587 -44L646 12C603 59 538 113 466 166C515 219 558 278 594 341L522 365C491 308 452 255 407 207C343 250 276 291 215 324Z","七":"M339 823V489L49 442L62 367L339 411V108C339 -13 376 -45 501 -45C529 -45 734 -45 763 -45C886 -45 911 13 924 178C902 184 868 199 847 214C838 65 828 30 761 30C717 30 539 30 504 30C432 30 419 44 419 106V424L954 509L942 586L419 502V823Z","水":"M55 584V508H317C267 308 161 158 29 76C48 65 77 35 90 17C237 116 359 304 410 567L359 587L345 584ZM863 678C804 598 707 498 625 428C591 499 563 576 541 655V838H462V26C462 7 455 1 435 0C415 -1 351 -1 278 1C290 -21 305 -59 309 -81C402 -81 459 -78 493 -65C527 -51 541 -27 541 26V457C621 251 741 82 914 -3C928 19 953 50 972 65C839 123 735 232 657 367C744 436 852 541 932 629Z","木":"M460 839V594H67V519H425C335 345 182 174 28 90C46 75 71 46 84 27C226 113 364 267 460 438V-80H539V439C637 273 775 116 913 29C926 50 952 79 970 94C819 178 663 349 572 519H935V594H539V839Z","九":"M80 584V508H345C326 280 261 89 34 -20C53 -34 78 -62 90 -80C332 43 403 257 424 508H653V51C653 -41 678 -65 756 -65C772 -65 858 -65 875 -65C949 -65 969 -21 977 120C955 126 924 139 906 154C902 32 898 8 869 8C851 8 780 8 767 8C735 8 731 15 731 50V584H429C433 663 434 745 434 829H353C353 745 353 663 350 584Z","三":"M123 743V667H879V743ZM187 416V341H801V416ZM65 69V-7H934V69Z","碧":"M576 554H829V455H576ZM576 708H829V610H576ZM57 448 63 385C169 396 320 412 466 428V489L301 472V572H438V631H301V724H456V784H75V724H230V631H84V572H230V465ZM56 336V274H305C237 184 136 109 30 62C45 48 69 16 78 1C132 30 186 65 236 106V-82H312V-44H772V-77H851V187H322C347 214 369 243 389 274H946V336ZM312 16V127H772V16ZM507 768V395H901V768H731L758 829L677 840C673 820 665 793 657 768Z","二":"M141 697V616H860V697ZM57 104V20H945V104Z","六":"M292 389C236 235 144 79 43 -19C63 -31 100 -57 116 -71C215 35 312 200 376 367ZM619 357C714 223 819 41 859 -70L942 -34C897 80 789 256 693 387ZM457 835V604H61V527H940V604H537V835Z","黄":"M592 40C704 0 818 -46 887 -80L942 -30C868 4 747 51 636 87ZM352 87C288 46 161 -3 59 -29C75 -43 98 -67 110 -83C212 -55 339 -6 420 43ZM163 446V104H844V446H538V519H948V588H700V684H882V752H700V840H624V752H379V840H304V752H127V684H304V588H55V519H461V446ZM379 588V684H624V588ZM236 249H461V160H236ZM538 249H769V160H538ZM236 391H461V303H236ZM538 391H769V303H538Z","緑":"M888 387C859 343 808 280 770 242L817 208C856 244 906 299 945 349ZM434 346C474 304 517 245 535 206L591 244C573 283 528 340 488 381ZM365 43 403 -21C466 21 543 74 615 125L591 185C508 131 422 76 365 43ZM296 255C320 197 341 121 346 71L405 90C398 139 377 214 351 271ZM89 268C77 181 59 91 26 30C42 24 71 11 84 2C115 66 139 163 152 258ZM401 498V434H638V0C638 -11 635 -15 623 -15C612 -15 574 -15 534 -14C543 -33 552 -62 555 -80C613 -80 651 -79 676 -68C702 -57 708 -38 708 0V230C748 131 814 32 922 -28C931 -9 954 19 968 33C803 110 736 278 708 420V434H951V498H861V798H455V736H789V649H477V588H789V498ZM28 398 37 331 195 341V-80H261V345L340 350C349 326 357 304 361 285L421 313C406 367 366 454 324 519L269 497C285 471 300 442 314 412L170 405C237 490 314 604 371 696L308 726C280 672 242 606 201 543C186 564 168 586 147 609C184 665 228 747 262 815L196 840C175 784 139 708 107 651L76 679L37 631C82 588 132 531 162 485C140 455 119 426 99 401Z","金":"M202 217C242 160 282 83 294 33L359 61C346 111 304 186 263 241ZM726 243C700 187 654 107 618 57L674 33C712 79 758 152 797 215ZM73 18V-48H928V18H535V268H880V334H535V468H750V530C805 490 862 454 917 426C930 448 949 475 967 493C810 562 637 697 530 841H454C376 716 210 568 37 481C54 465 74 438 84 421C141 451 197 487 249 526V468H456V334H119V268H456V18ZM496 768C555 690 645 606 743 535H262C359 609 443 692 496 768Z","八":"M286 571C259 360 195 112 40 -28C58 -41 87 -67 101 -83C264 68 334 328 371 559ZM260 761V683H607C640 358 710 71 888 -80C906 -61 938 -34 960 -21C776 122 708 421 678 761Z","紫":"M635 81C717 38 823 -31 878 -74L944 -32C887 9 782 74 700 118ZM281 118C225 64 134 11 51 -23C69 -35 98 -61 112 -75C192 -35 289 28 352 90ZM661 301C693 279 728 253 761 226L445 222C537 277 636 345 713 408L641 441C587 394 511 337 434 286C408 302 375 322 341 341C393 377 453 425 500 470L431 501C395 461 337 410 284 371C260 383 236 395 213 405L159 361C226 329 311 281 368 244L329 221L52 219L55 149L460 156V-80H536V158L831 165C854 143 874 122 889 104L957 139C907 196 806 277 725 332ZM110 767V525L41 516L49 448C168 465 341 491 506 515L505 577L339 554V677H499V740H339V840H269V545L176 533V767ZM859 787C803 758 709 727 619 703V840H546V570C546 490 570 469 668 469C689 469 823 469 845 469C921 469 944 497 953 602C933 606 902 617 886 628C883 548 875 536 838 536C809 536 696 536 675 536C627 536 619 541 619 570V641C722 664 837 697 918 734Z","一":"M44 431V349H960V431Z","四":"M90 748V-51H166V20H835V-43H913V748ZM166 93V676H353C344 489 318 349 181 272C198 259 219 234 228 217C383 307 415 464 426 676H558V388C558 327 565 310 583 298C599 285 626 280 649 280C663 280 703 280 717 280C738 280 764 283 779 289C795 296 807 307 813 325C819 343 822 391 824 432C805 438 780 450 766 463C765 419 764 386 761 371C758 356 752 350 746 346C740 344 725 343 712 343C699 343 675 343 666 343C654 343 645 344 639 347C633 351 631 362 631 382V676H835V93Z"};
  function japanese(value,x,y,fs,fill){
    var chars=Array.from(value),scale=fs/1000;
    return '<g aria-label="'+esc(value)+'" fill="'+fill+'" transform="translate('+(x-fs*chars.length/2)+' '+y+')">'+chars.map(function(c,i){
      return '<path d="'+CJK[c]+'" transform="translate('+(i*fs)+' 0) scale('+scale+' '+(-scale)+')"/>';
    }).join("")+'</g>';
  }
  function txt(x,y,value,fs,weight,fill,anchor,dir){
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||"middle")+'" direction="'+(dir||"rtl")+'" font-size="'+fs+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(value)+'</text>';
  }
  function rect(x,y,w,h,rx,fill,stroke,sw){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(sw||1)+'"':'')+'/>';
  }
  function circ(x,y,r,n,fill,stroke){
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2"/>'+txt(x,y+12,n,r<34?37:40,500,stroke,"middle","ltr");
  }
  function sec(t,inner,key){
    return '<details class="kg-reading" id="kg-reading-'+key+'"><summary><span class="kg-reading-title">'+t+'</span><span class="kg-reading-toggle" aria-hidden="true"><span class="kg-show">عرض التفاصيل</span><span class="kg-hide">إغلاق</span><span class="kg-chevron">⌄</span></span></summary><div class="kg-reading-body">'+inner+'<button class="kg-close" type="button" data-kg-close>إغلاق التفاصيل</button></div></details>';
  }
  function p(t){return '<p class="sj-p">'+t+'</p>';}
  function board(pr,ch,annual){
    var g='<svg class="aq-kg-chart" xmlns="http://www.w3.org/2000/svg" width="720" height="1010" viewBox="0 0 720 1010" role="group" aria-label="خريطة تسع النجوم اليابانية" font-family="Noto Sans Arabic,Cairo,Arial,sans-serif" data-kg-principal="'+pr+'" data-kg-character="'+ch+'" data-kg-year="'+annual.year+'" data-kg-center="'+annual.center+'" data-kg-palace="'+esc(DIRN[annual.palace])+'"><defs><pattern id="aq-kg-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#c6a56f" stroke-width=".5" opacity=".15"/></pattern></defs>';
    function link(key,label,content,star){
      return '<g class="kg-chart-target" role="button" tabindex="0" data-kg-reading="'+key+'"'+(star?' data-kg-star="'+star+'"':'')+' aria-label="'+esc(label)+'" aria-controls="kg-reading-'+key+'">'+content+'</g>';
    }
    function personal(x,n,key,label,sub,accent){
      return link(key,label+": "+n+" "+SHORT[n],rect(x,128,324,118,16,TINT[n],accent,1.4)+circ(x+267,188,36,n,"#fff",INK[n])+txt(x+224,163,label,17,650,"#63253b","start")+txt(x+224,194,SHORT[n],20,650,"#403a34","start")+txt(x+224,220,sub,14,500,"#736962","start"));
    }
    g+=rect(4,4,712,1002,25,"#fff","#cdb481",1.2)+rect(14,14,692,982,18,"url(#aq-kg-grid)","#e5d8bd",1)+txt(360,55,"خريطة تسع نجومك اليابانية",29,750,"#63253b")+txt(337,82,"NINE STAR KI ·",13,500,"#987b4e","middle","ltr")+japanese("九星気学",413,82,12,"#987b4e")+txt(360,106,"نجمتا الميلاد واللوح السنوي",14,500,"#786b5f");
    g+=personal(32,pr,"principal","نجمة سنة الميلاد","الطبع الأساسي","#a9813d")+personal(364,ch,"character","نجمة شهر الميلاد","الطبع الداخلي","#507e83");
    g+=txt(360,278,"لوح النجوم التقليدي",23,700,"#33493a")+txt(360,302,"الجنوب في الأعلى · الشمال في الأسفل",14,500,"#786b5f");
    ROWS.forEach(function(row,i){row.forEach(function(k,j){
      var n=PSTAR[k],x=36+j*218,y=321+i*146,cx=x+106,year=n===pr,month=n===ch,both=year&&month;
      var key=both?"pair":year?"principal":month?"character":"star-"+n,accent=year?"#a9813d":month?"#507e83":INK[n];
      var c=rect(x,y,212,140,14,TINT[n],accent,year||month?2.6:1);
      if(both)c+=rect(x+4,y+4,204,132,10,"none","#507e83",1.5);
      c+=circ(cx,y+59,31,n,"#fff",INK[n])+txt(cx,y+20,DIRN[k],12,550,"#72675d")+txt(cx,y+107,SHORT[n],17,650,"#3b3030");
      if(both)c+=rect(x+18,y+115,86,20,10,"#e9d8b4")+rect(x+108,y+115,86,20,10,"#d6e7e9")+txt(x+61,y+130,"نجمة السنة",11,700,"#795727")+txt(x+151,y+130,"نجمة الشهر",11,700,"#426d73");
      else if(year||month)c+=rect(x+36,y+115,140,20,10,year?"#e9d8b4":"#d6e7e9")+txt(cx,y+130,year?"نجمة سنة الميلاد":"نجمة شهر الميلاد",11,700,year?"#795727":"#426d73");
      else c+=japanese(JP[n],cx,y+128,11,INK[n]);
      g+=link(key,n+" "+SHORT[n]+" · "+DIRN[k],c,n);
    });});
    var a=annual.center;
    g+=link("annual","دورة العام "+annual.year+" · "+DIRN[annual.palace],rect(36,780,648,175,17,"#fff","#dac59f",1)+txt(360,810,"دورة العام الحالية · "+annual.year,22,700,"#63253b")+txt(360,837,"مركز لوح العام",14,500,"#786b5f")+circ(200,888,38,a,TINT[a],INK[a])+txt(200,941,SHORT[a],15,650,"#3b3030")+txt(475,874,"موضع نجمتك",16,650,"#63253b")+txt(475,909,DIRN[annual.palace],27,700,"#33493a")+txt(475,937,"في لوح هذه السنة",14,500,"#786b5f"));
    g+=txt(360,980,"AQEEQ ASTRO",12,500,"#987b4e","middle","ltr")+'</svg>';
    return '<div class="kg-chart-frame">'+g+'<p class="kg-chart-note">اضغط على أي نجمة أو لوحة العام لعرض تفسيرها أدناه. اختلاف موضع النجمة في دورة العام لا يغيّر نجمة ميلادك.</p></div>';
  }
  function wireChart(box){
    function toggle(target){
      var d=box.querySelector("#kg-reading-"+target.getAttribute("data-kg-reading"));if(!d)return;
      var directory=box.querySelector("#kg-directory");if(directory&&directory.contains(d))directory.open=true;
      d.open=true;var summary=d.querySelector("summary");if(summary)summary.focus({preventScroll:true});d.scrollIntoView({behavior:"smooth",block:"start"});
    }
    box.querySelectorAll("[data-kg-reading]").forEach(function(node){node.addEventListener("click",function(){toggle(node);});node.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle(node);}});});
    box.querySelectorAll("[data-kg-close]").forEach(function(node){node.addEventListener("click",function(){var d=node.closest("details");if(!d)return;d.open=false;var s=d.querySelector("summary");if(s){s.focus({preventScroll:true});s.scrollIntoView({behavior:"smooth",block:"nearest"});}});});
  }
  function directory(){
    var h='<details class="kg-reading kg-directory" id="kg-directory"><summary><span class="kg-reading-title">دليل النجوم التسع</span><span class="kg-reading-toggle" aria-hidden="true"><span class="kg-show">عرض التفاصيل</span><span class="kg-hide">إغلاق</span><span class="kg-chevron">⌄</span></span></summary><div class="kg-reading-body"><p class="sj-p">هذا دليل عام لمعاني النجوم في النظام، وليس تفسيرًا شخصيًا لنجمة ميلادك. افتح أي نجمة للمقارنة.</p>';
    for(var n=1;n<=9;n++){var a=S[n];h+=sec(n+" · "+a.n,p("<b>العنصر:</b> "+EL[a.el]+" · "+DIRN[HOME[n]])+p(a.t)+p("<b>نقاط القوة:</b> "+a.s)+p("<b>ما ينتبه له صاحب النجمة:</b> "+a.w)+p("<b>في العمل:</b> "+a.work)+p("<b>في الحب:</b> "+a.love)+p("<b>الطبع الداخلي:</b> "+a.inner)+p("<b>الألوان:</b> "+a.col),"star-"+n);}
    return h+'<button class="kg-close" type="button" data-kg-close>إغلاق الدليل</button></div></details>';
  }
  function style(){
    if(document.getElementById("aq-kg-chart-style"))return;
    var s=document.createElement("style");s.id="aq-kg-chart-style";s.textContent="#kg-result .kg-chart-frame{width:100%;max-width:720px;margin:0 auto 20px;direction:rtl;padding:0;background:#fff;border-radius:20px}\n#kg-result .aq-kg-chart{display:block;width:100%;height:auto;overflow:visible;touch-action:manipulation}\n#kg-result .kg-chart-target{cursor:pointer;outline:none}\n#kg-result .kg-chart-target:focus-visible>rect:first-child{stroke:#63253b;stroke-width:4}\n#kg-result .kg-chart-note{font-size:.86rem;line-height:1.8;color:#77685a;text-align:center;margin:8px 12px 12px}\n#kg-result .kg-reading-group{width:100%;max-width:720px;margin:0 auto 18px;text-align:right;direction:rtl}\n#kg-result .kg-reading-group>h3{font-size:1.1rem;color:#63253b;padding:8px 4px;margin:0 0 4px}\n#kg-result .kg-reading{background:white;border:1px solid #d8c5a1;border-radius:16px;margin:9px 0;overflow:visible;scroll-margin-top:120px}\n#kg-result .kg-reading>summary{cursor:pointer;display:flex;list-style:none;align-items:center;justify-content:space-between;gap:9px;padding:14px 13px;color:#63253b;min-height:48px;line-height:1.55;box-sizing:border-box;outline-offset:3px}\n#kg-result .kg-reading>summary::-webkit-details-marker{display:none}\n#kg-result .kg-reading-title{font-weight:750;min-width:0;flex:1;font-size:clamp(.91rem,3.7vw,1.05rem)}\n#kg-result .kg-reading-toggle{flex:none;display:flex;align-items:center;gap:6px;color:#795727;background:#faf4e8;border:1px solid #eadbbd;padding:5px 7px;border-radius:9px;font-size:clamp(.68rem,2.8vw,.86rem);white-space:nowrap}\n#kg-result .kg-reading .kg-hide{display:none}\n#kg-result .kg-reading[open]>summary .kg-show{display:none}\n#kg-result .kg-reading[open]>summary .kg-hide{display:inline}\n#kg-result .kg-reading[open]>summary .kg-chevron{transform:rotate(180deg)}\n#kg-result .kg-reading-body{padding:4px 14px 14px;border-top:1px solid #eadfc9;line-height:1.9;color:#382c29}\n#kg-result .kg-reading-body .sj-p{text-align:right}\n#kg-result .kg-close{display:block;margin:12px auto 0;border:1px solid #d8c5a1;border-radius:10px;padding:8px 14px;background:#fffaf0;color:#63253b;font:inherit;font-size:.85rem;cursor:pointer}\n#kg-result .kg-directory .kg-reading{margin:9px 0;scroll-margin-top:120px}\n@media(max-width:390px){#kg-result .kg-reading>summary{padding:11px 8px;gap:5px}#kg-result .kg-reading-body{padding:4px 10px 12px}}";
    document.head.appendChild(s);
  }
  function render(r, box, name, now, astro) {
    KW = window.AQ_KG || KW;   /* النص المقفول ممكن يوصل بعد تحميل الملف */
    var a = S[r.principal], c = S[r.character], same = r.principal === r.character;
    var out = name ? '<h3 class="sj-name">' + esc(name) + '</h3>' : "";
    var cur=K.kiYear(astro,now), annual=K.yearBoard(cur,r.principal);
    out += board(r.principal,r.character,annual);
    var rel = "";
    if (same) rel = p("نجمتك الأساسية ونجمة شخصيتك هي نفسها، فشخصيتك الظاهرة وشخصيتك الداخلية متقاربتان. أنت واضح مع نفسك، وتأخذ طابع هذه النجمة بقوة أكبر.") + (kx(KW.pair, r.principal + "-" + r.character) ? p(kx(KW.pair, r.principal + "-" + r.character)) : "") + (kx(KW.relUse, 0) ? p(kx(KW.relUse, 0)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : "");
    else {
      var e1 = a.el, e2 = c.el, how;
      if (e1 === e2) how = "عنصراهما واحد، فتتفقان في الطابع ويقوي أحدهما الآخر.";
      else if (REL_GEN[e1] === e2) how = "عنصرك الأساسي يغذي عنصر شخصيتك، فتجد أن ما تعطيه للعالم يغذي حياتك الداخلية.";
      else if (REL_GEN[e2] === e1) how = "عنصر شخصيتك يغذي عنصرك الأساسي، فتجد دعمًا من داخلك لما تظهره للناس.";
      else how = "العنصران في علاقة ضغط، فيحصل أحيانًا شد بين ما تظهره وما تحس به، وهو ما يعطي شخصيتك عمقًا بقدر ما تفهمه.";
      var ri = (e1 === e2) ? 0 : (REL_GEN[e1] === e2 ? 1 : (REL_GEN[e2] === e1 ? 2 : 3));
      rel = p("تظهر للناس بطابع نجمة <b>" + r.principal + " (" + a.n + ")</b>، وتتصرف من الداخل بطابع نجمة <b>" + r.character + " (" + c.n + ")</b>. " + how) + (kx(KW.pair, r.principal + "-" + r.character) ? p(kx(KW.pair, r.principal + "-" + r.character)) : "") + (kx(KW.relUse, ri) ? p(kx(KW.relUse, ri)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : "");
    }
    out += '<section class="kg-reading-group" aria-label="قراءة النجمتين"><h3>قراءة نجمتَي الميلاد</h3>' +
      sec("نجمتك الأساسية: " + r.principal + " " + a.n, '<h4 class="sj-h4">أنت من الخارج</h4>' + (kx(KW.out, r.principal) ? p(kx(KW.out, r.principal)) : "") + p(a.t) + p("<b>نقاط قوتك:</b> " + a.s) + p("<b>ما تنتبه له:</b> " + a.w) + p("<b>في العمل:</b> " + a.work) + (kx(KW.work, r.principal) ? p(kx(KW.work, r.principal)) : "") + p("<b>في الحب:</b> " + a.love),"principal") +
      sec("نجمة شخصيتك: " + r.character + " " + c.n, '<h4 class="sj-h4">أنت من الداخل</h4>' + (kx(KW.in, r.character) ? p(kx(KW.in, r.character)) : "") + p(c.inner) + p("<b>في العلاقات القريبة:</b> " + c.love) + (kx(KW.love, r.character) ? p(kx(KW.love, r.character)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : ""),"character") +
      sec("الجمع بين النجمتين", rel,"pair") + '</section><section class="kg-reading-group" aria-label="العناصر والانسجام"><h3>العناصر والانسجام</h3>' +
      sec("العنصر واللون والاتجاه", (kx(KW.elem, r.principal) ? p(kx(KW.elem, r.principal)) : "") + p("عنصرك الأساسي <b>" + EL[a.el] + "</b> وهو من " + a.tri + ". ألوان نجمتك: " + a.col + ". موضع نجمتك على اللوح: " + DIRN[HOME[r.principal]] + ".") +
        p("العنصر الذي يغذيك هو <b>" + EL[REL_GEN.indexOf(a.el)] + "</b>، فألوانه وأجواؤه تريحك. والعنصر الذي تغذيه أنت هو <b>" + EL[REL_GEN[a.el]] + "</b>.") + (kx(KW.elemUse, r.principal) ? p(kx(KW.elemUse, r.principal)) : ""),"element") +
      sec("انسجامك مع النجوم", (function () {
        var gen = starsOfEl(REL_GEN.indexOf(a.el)), same_ = starsOfEl(a.el).filter(function (x) { return x !== r.principal; }), out_ = starsOfEl(REL_GEN[a.el]);
        var ctl = [0, 1, 2, 3, 4].filter(function (e) { return e !== a.el && REL_GEN[e] !== a.el && REL_GEN[a.el] !== e; });
        return (kx(KW.harmony, r.principal) ? p(kx(KW.harmony, r.principal)) : "") + p("<b>تدعمك طبيعيًا:</b> نجوم " + nums(gen) + " (عنصرها يغذيك).") + p("<b>تتقاربان بسهولة:</b> " + (same_.length ? "نجوم " + nums(same_) + " من نفس عنصرك." : "لا توجد نجمة أخرى بنفس عنصرك.")) +
          p("<b>تعطيها وتغذيها:</b> نجوم " + nums(out_) + ". علاقتك معها فيها عطاء منك، وتحتاج توازنًا حتى لا تتعب.") + p("<b>تحتاج فهمًا أكثر معها:</b> نجوم " + nums(ctl.reduce(function (z, e) { return z.concat(starsOfEl(e)); }, [])) + " لأن طبعها يختلف عن طبعك.") + (kx(KW.harmonyUse, r.principal) ? p(kx(KW.harmonyUse, r.principal)) : "");
      })(),"harmony") + '</section><section class="kg-reading-group" aria-label="الدورة السنوية"><h3>الدورة السنوية وطريقة الحساب</h3>' +
      sec("سنتك الحالية", (function () {
        var b1=annual, b2=K.yearBoard(cur+1,r.principal);
        return p("سنة النجوم الحالية (<b>" + cur + "</b>، تبدأ من ليتشون في 4 فبراير تقريبًا): نجمة المركز فيها <b>" + b1.center + "</b>، ونجمتك في <b>" + DIRN[b1.palace] + "</b>. " + PAL[b1.palace]) +
          (kx(KW.yearStar, b1.center) ? p("<b>طابع السنة:</b> " + kx(KW.yearStar, b1.center)) : "") +
          (kx(KW.yearPalace, b1.palace) ? p("<b>موقعك منها:</b> " + kx(KW.yearPalace, b1.palace)) : "") +
          p("السنة التالية (<b>" + (cur + 1) + "</b>): نجمة المركز <b>" + b2.center + "</b>، ونجمتك في <b>" + DIRN[b2.palace] + "</b>. " + PAL[b2.palace]) +
          p("اقرأ سنتك كاتجاه لا كحكم: الموضع يقول أين يقع انتباهك، والنجمة تقول بأي طبع تتعامل مع ما يأتي. لا تنتظر أن يحدث شيء، بل اعرف أين تضع جهدك هذه السنة، وما الذي يحتاج منك أن تصبر عليه حتى تأتي دورته.");
      })(),"annual") +
      sec("كيف حُسبت؟", p("الحساب فعلي بموضع الشمس: سنة النجوم تبدأ عند ليتشون لا عند 1 يناير، وشهرها يتبع المصطلحات الشمسية الاثني عشر. نجمتك الأساسية تُحسب من مجموع أرقام سنة الميلاد (11 ناقص المجموع المختزل، ثم إعادته إلى 1–9) بالطريقة اليابانية نفسها للجميع، ونجمة الشهر من مجموعة نجمة السنة وشهر الميلاد الشمسي.") +
        p("وُلدت ضمن سنة النجوم <b>" + r.kiYear + "</b>" + (r.hasTime ? "" : ". لم تُدخل وقت الميلاد، فحُسب آخر اليوم حسب التوقيت المدخل؛ قد تتغير النتيجة في يوم التحول إذا وُلدت قبل لحظة بدايته.") ),"calculation") + '</section><section class="kg-reading-group" aria-label="دليل النجوم">' + directory() + '</section>';
    style(); box.innerHTML = out; wireChart(box);
  }
  function init() {
    var f = $("#kg-form"); if (!f) return;
    var obsolete=$("#kg-gender",f); if(obsolete){obsolete.required=false;var field=obsolete.closest(".field");if(field)field.hidden=true;obsolete.disabled=true;}
    var out = $("#kg-result"), err = $("#kg-err"), tz = $("#kg-tz");
    if (tz && !tz.options.length) tz.innerHTML = [[2, "القاهرة (+2)"], [3, "الرياض / بغداد / الكويت (+3)"], [4, "الإمارات / مسقط (+4)"], [1, "تونس / الجزائر (+1)"], [0, "المغرب / لندن (0)"], [9, "كوريا / اليابان (+9)"], [8, "الصين (+8)"]].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
    var nt = $("#kg-notime"), tm = $("#kg-time"); if (nt && tm) nt.addEventListener("change", function () { tm.disabled = nt.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      try {
        if (!window.Astronomy) throw new Error("مكتبة الحساب لم تُحمّل بعد. أعد المحاولة بعد لحظات.");
        var d = ($("#kg-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1900 || d[0] > 2100) throw new Error("التاريخ المتاح من 1900 إلى 2100.");
        // Older generated forms may retain the obsolete gender control.
        var h = null, mi = 0; if (!(nt && nt.checked) && tm.value) { var t = tm.value.split(":").map(Number); h = t[0]; mi = t[1] || 0; }
        var r = K.compute(window.Astronomy, { year: d[0], month: d[1], day: d[2], hour: h, minute: mi, utcOffset: Number(tz.value) });
        render(r, out, ($("#kg-name").value || "").trim(), new Date(), window.Astronomy); out.hidden = false; out.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  if (typeof window !== "undefined") window.AqKigakuUI = { render: render };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
