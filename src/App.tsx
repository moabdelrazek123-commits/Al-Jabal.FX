import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Search, 
  Moon, 
  Sun, 
  RefreshCw, 
  Check, 
  Copy, 
  AlertCircle, 
  ArrowLeft, 
  Layers, 
  Tv, 
  Users, 
  History, 
  Grid, 
  Settings, 
  Sliders,
  CheckCircle2,
  Trash2,
  HelpCircle,
  Megaphone
} from "lucide-react";
import { AppState, GeneratedResult } from "./types";
import { 
  CATEGORIES, 
  TOPICS, 
  ASPECTS, 
  COVER_ASSETS, 
  COVER_LAYOUTS, 
  TELEGRAM_BLOCK, 
  FIXED_HASHTAGS, 
  EXCLUSIVE_NEWS_OPTION, 
  RANDOM_OPTION, 
  MEDIA_COMBO_OPTION, 
  TG_RECOMMENDATIONS_TOPIC, 
  TG_CHAT_TOPIC, 
  YOUTUBE_COVER_CATEGORY,
  getFormatLine,
  getZoneRules,
  enforceExactSize,
  getBrandIdentity,
  getVisualPromptRules,
  getQuestionsVisualRules,
  GLOBAL_SMART_VISUAL_RULE,
  getInfographicVisualRules,
  getTelegramIconVisualRules,
  applyAspect,
  VISUAL_PROMPT_RULES_TEMPLATE
} from "./data";

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [mode, setMode] = useState<"list" | "custom">("list");
  const [topic, setTopic] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState<string>("");
  const [mediaComboInput, setMediaComboInput] = useState<string>("");
  const [aspect, setAspect] = useState<string>("portrait");
  const [coverAssets, setCoverAssets] = useState<string>("both");
  const [coverLayout, setCoverLayout] = useState<string>("sideAnchor");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [done, setDone] = useState<boolean>(false);
  const [history, setHistory] = useState<GeneratedResult[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [historySearch, setHistorySearch] = useState<string>("");
  const [copiedKeys, setCopiedKeys] = useState<Record<string, boolean>>({});

  // Initialize theme and history
  useEffect(() => {
    // Load theme
    const savedTheme = localStorage.getItem("aljabalfx:theme-preference");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
    }

    // Load history
    try {
      const savedHistory = localStorage.getItem("aljabalfx:gen-history");
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Update default topic when category or mode changes
  useEffect(() => {
    const list = TOPICS[category] || [];
    if (list.length > 0) {
      setTopic(RANDOM_OPTION);
    } else {
      setTopic(null);
    }
    setCustomInput("");
    setMediaComboInput("");
  }, [category]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("aljabalfx:theme-preference", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const handleTopicChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTopic(e.target.value);
  };

  const handleCustomInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCustomInput(e.target.value);
  };

  const handleMediaComboInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMediaComboInput(e.target.value);
  };

  // Helper to copy text
  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKeys(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setCopiedKeys(prev => ({ ...prev, [key]: false }));
      }, 2000);
    }).catch(err => {
      console.error("Failed to copy text", err);
    });
  };

  const getCustomModeHintText = () => {
    switch (category) {
      case "انفوجرافيك":
        return "🖼️ هيتطبق على وصفك القالب البصري الثابت الخاص بالانفوجرافيك (رسم تخطيطي مسطح + الفوتر الثابت) - بنفس شكل الانفوجرافيك تماماً.";
      case "أسئلة":
        return "❓ هيتطبق على وصفك أسلوب \"أسئلة\" السينمائي المخصص (المشهد البصري بيتغيّر حسب إجابة سؤالك تحديداً).";
      case "تفاعلي":
        return "🗳️ هيتطبق على وصفك أسلوب المحتوى التفاعلي (مشهد بصري واحد يمثل أربعة خيارات متفرعة).";
      case "مناسبات":
        return "🎉 هيتطبق على وصفك نفس أسلوب النوع العام، مع دمج رمز خاص بالمناسبة المذكورة في وصفك.";
      case "ميديا":
        return "📱 هيتطبق على وصفك أسلوب أيقونات منصات التواصل بألوانها الرسمية الحقيقية - اذكر اسم المنصة بوضوح في وصفك.";
      case "أغلفة يوتيوب":
        return "🎬 اكتب وصف غلاف/مصغرة قناة اليوتيوب اللي عاوزها، وهيتطبق عليها نفس هوية الوكالة السينمائية الداكنة. لو عايز صورة محاضر على الغلاف، هتتدمج في البرومبت.";
      default:
        return `✅ هيتطبق على وصفك نفس القواعد البصرية المعتمدة لنوع "${category}" بالضبط (نفس الأسلوب السينمائي الداكن).`;
    }
  };

  const markDoneAndSaveHistory = () => {
    if (!result || done) return;
    setDone(true);
    
    // Save to history list
    const updatedHistory = [result, ...history.filter(h => h.ts !== result.ts)].slice(0, 100);
    setHistory(updatedHistory);
    localStorage.setItem("aljabalfx:gen-history", JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    if (window.confirm("هل أنت متأكد من رغبتك في حذف السجل بالكامل؟")) {
      setHistory([]);
      localStorage.removeItem("aljabalfx:gen-history");
    }
  };

  const loadHistoryItem = (item: GeneratedResult) => {
    setResult(item);
    setCategory(item.category);
    setAspect(item.aspect || "portrait");
    setDone(true);
    setShowHistoryModal(false);
  };

  const resetAll = () => {
    setResult(null);
    setTopic(RANDOM_OPTION);
    setCustomInput("");
    setMediaComboInput("");
    setDone(false);
    setError("");
  };

  const generate = async () => {
    setError("");
    let topicText = mode === "list" ? topic : customInput.trim();
    const isMediaComboSelected = (category === "ميديا" && mode === "list" && topicText === MEDIA_COMBO_OPTION);
    
    let comboPlatformsText = "";
    if (isMediaComboSelected) {
      comboPlatformsText = mediaComboInput.trim();
      if (!comboPlatformsText) {
        setError("اكتب أسماء المنصات اللي عايز تجمع بينها أولاً.");
        return;
      }
      topicText = `مجمع: ${comboPlatformsText}`;
    }

    const needsRandomPick = (!topicText) || (mode === "list" && topicText === RANDOM_OPTION);
    let isAiInventedTopic = false;
    let aiInventInspiration: string[] = [];
    const AI_INVENT_UNSUPPORTED_CATEGORIES = ["ميديا", "مناسبات", "أخبار السوق"];

    if (needsRandomPick) {
      if (mode === "list") {
        const pool = (TOPICS[category] || []).filter(t => t !== RANDOM_OPTION && t !== MEDIA_COMBO_OPTION && t !== EXCLUSIVE_NEWS_OPTION);
        if (pool.length > 0) {
          const canAiInvent = !AI_INVENT_UNSUPPORTED_CATEGORIES.includes(category);
          if (canAiInvent) {
            isAiInventedTopic = true;
            const shuffled = [...pool].sort(() => Math.random() - 0.5);
            aiInventInspiration = shuffled.slice(0, 14);
            topicText = null;
          } else {
            const randomPick = pool[Math.floor(Math.random() * pool.length)];
            topicText = randomPick;
            setTopic(randomPick);
          }
        } else {
          setError("لا توجد مواضيع جاهزة لهذا النوع، جرّب \"أضف وصفاً\".");
          return;
        }
      } else {
        setError("اكتب وصفاً للموضوع أولاً.");
        return;
      }
    }

    setLoading(true);
    setResult(null);
    setLoadingText(topicText === EXCLUSIVE_NEWS_OPTION
      ? "جاري البحث في الويب باستخدام Google Search عن آخر الأخبار وتوليد المحتوى..."
      : "جاري توليد المحتوى بالذكاء الاصطناعي مع تدرج ألوان سينمائي..."
    );

    const needsAnswer = (category === "تفاعلي" || category === "أسئلة");
    const answerFieldSpec = needsAnswer ? `,
    "options": ["الخيار الأول", "الخيار الثاني", "الخيار الثالث", "الخيار الرابع"] — أربعة خيارات/سيناريوهات قصيرة ومحتملة كإجابات على السؤال أو نقطة التفاعل المطروحة,
    "answer": "الإجابة المباشرة والواضحة على السؤال/نقطة التفاعل المطروحة في الموضوع (يجب أن تكون أحد الخيارات الأربعة أعلاه أو توضيحاً مبنياً عليها)",
    "explanation": "تفسير موسّع ومبسّط للإجابة (3-5 جمل) يوضح السبب والمنطق وراءها بأسلوب تعليمي احترافي"` : "";

    const isQuestions = (category === "أسئلة");
    const isInfographic = (category === "انفوجرافيك");
    const isOccasion = (category === "مناسبات");
    const isMediaCombo = isMediaComboSelected;
    const isTgRecommendations = (category === "ميديا" && topicText === TG_RECOMMENDATIONS_TOPIC);
    const isTgChat = (category === "ميديا" && topicText === TG_CHAT_TOPIC);
    const isMedia = (category === "ميديا") && !isMediaCombo && !isTgRecommendations && !isTgChat;
    const isYoutubeCover = (category === YOUTUBE_COVER_CATEGORY);

    // Setup visual parameters and instruction injection
    const selectedAspect = ASPECTS[aspect] || ASPECTS.portrait;
    const margin = Math.round(selectedAspect.w * 0.037);
    const iconPx = Math.round(selectedAspect.w * 0.0315);
    const logoWidth = Math.round(selectedAspect.w * 0.08);

    const logoSpec = `قاعدة إلزامية بخصوص مكان وحجم اللوجو (موضع ثابت لا يتغير أبداً - هو نفس الموضع الثابت المستخدم في كل أنواع محتوى الوكالة الأخرى): يظهر شعار الوكالة حصرياً في أقصى الزاوية العلوية اليسرى من الإطار (top-left corner only)، بدون أي صندوق أو حدود أو إطار أو خلفية حوله إطلاقاً - أيقونة جبل رمادي بخط برتقالي متعرج صاعد (mountain peak icon with an orange upward arrow/chart line cutting through it)، وتحتها مباشرة اسم 'Al-Jabal.FX' بخط لاتيني برتقالي عريض صغير، عائمَين مباشرة فوق الخلفية الداكنة فقط دون أي شكل خلفية حولهما. المقاس الثابت: يشغل اللوجو الكامل (الأيقونة + الاسم تحتها) عرضاً حوالي 8% من عرض الكانفاس الكلي (تقريباً ${logoWidth}px من إجمالي عرض ${selectedAspect.w}px)، بحيث تكون الأيقونة نفسها مربعة تماماً بأبعاد متساوية تقريباً ${iconPx}x${iconPx}px (نسبة 1:1 دقيقة، ممنوع أن تكون مستطيلة أو ممطوطة أفقياً أو رأسياً)، ويبدأ اللوجو بهامش ثابت تقريباً ${margin}px من الحافة العلوية و${margin}px من الحافة اليسرى للكانفاس تماماً. اذكر هذا بالأرقام حرفياً بالإنجليزية داخل visual_prompt (مثال صياغة: small standalone logo fixed at the top-left corner only (icon + wordmark, NO box, NO border, NO background shape around it - floating directly on the dark background), fixed approximately ${margin}px margin from the top and left edges, mountain icon a perfect square approximately ${iconPx}x${iconPx}px, not stretched or distorted). هذا الموضع للوجو ثابت في كل الحالات ولا يتغير بغض النظر عن موقع أي عنصر آخر في التصميم، ولا يتقاطع أو يتلامس أبداً مع صورة المحاضر أو مساحة العنوان. تأكيد إضافي إلزامي: اللوجو ممنوع منعاً باتاً أن يوضع داخل أي مربع نص أو صندوق أو خلفية شكلية من أي نوع (never inside a text box, placeholder box, badge, or any background shape) - يظهر فقط عائماً بحرية فوق الخلفية الداكنة مباشرة تماماً كما هو موضح أعلاه.`;

    const speakerFarRightSpec = coverLayout === "behindCutout"
      ? `صورة المحاضر (لو موجودة) تُوضع دائماً في الجزء الأيمن من الإطار حصرياً (anchored to the right side of the frame only) كعنصر بارز في المقدمة، مقصوصة بدقة احترافية (clean, precise cutout, chest/shoulders upward) وموضوعة بحيث تشغل الجزء الأكبر من ارتفاع الإطار على الجانب الأيمن، مع ترك الثلث الأيسر من الإطار داكناً وفارغاً تماماً ومخصصاً حصرياً للعنوان (وليس المحاضر إطلاقاً - ممنوع أن يمتد المحاضر أو أي جزء منه إلى الجانب الأيسر). العنصر البصري/الديكوري (الشارت، الشموع، أي عنصر مالي متوهج) لا يظهر بجانب المحاضر أو أسفله، بل يظهر خلفه مباشرة في نفس الجانب الأيمن كهالة أو توهج خفيف (a subtle glowing halo/backdrop element directly behind the speaker's cutout silhouette on the right side, partially occluded by the speaker himself) بحيث يبدو المحاضر وكأنه يخرج من هذا التوهج البصري بشكل سينمائي أنيق (a chic, cinematic emergence effect) - وليس عنصراً منفصلاً بجانبه، ولا يمتد إلى مساحة العنوان اليسرى. يجب أن يبقى المحاضر هو العنصر الأوضح والأكثر بروزاً في المقدمة، بينما يبقى العنصر البصري خلفه ثانوياً ومنخفض الشفافية ولا يتقاطع أو يطغى على ملامح وجهه أو جسده.`
      : `صورة المحاضر (لو موجودة) تُوضع دائماً في أقصى يمين الإطار (anchored tightly to the far right edge of the frame, cropped cleanly from roughly chest/shoulders upward, filling the right portion of the frame vertically from top to bottom) - وليس في منتصف أو أسفل الإطار. المساحة اليسرى والوسطى من الإطار تبقى داكنة وفارغة تماماً مخصصة لمساحة العنوان، بينما يظهر المحاضر حصرياً كعنصر بصري واضح ومقصوص بدقة عند الحافة اليمنى للكادر. قاعدة إلزامية إضافية لسلامة الجسد (لا استثناء): يجب أن يظهر جسد المحاضر كاملاً وسليماً وطبيعياً تماماً ضمن الجزء الظاهر منه (chest/shoulders/head)، دون أي اقتطاع غير طبيعي أو "أكل" أو اختفاء لأي جزء من الجسد أو الملابس في منتصف الإطار (no unnatural cropping, no missing or partially erased body parts, no merging or blending of the body with the background or with any decorative element, clean single crop line only at the bottom/left edge of his visible portion). ممنوع ظهور أذرع أو أيدٍ أو أجزاء جسد مشوهة أو مضاعفة أو ناقصة (no distorted, duplicated, or missing limbs/hands/arms), ويجب أن تكون نسب الجسم والرأس طبيعية ومتناسقة تماماً كما في الصورة المرجعية الأصلية.`;

    const identityLockSpec = `بخصوص صورة المحاضر: يجب معاملة وجهه وجسده معاً كـ"بصمة هوية ثابتة غير قابلة للتعديل" (an unmodifiable identity and body lock) - ممنوع منعاً باتاً تغيير أو تجميل أو تنعيم أو تشويه أي من ملامحه الحقيقية (نفس شكل ولون العينين، الأنف، الفم، الفك، الحواجب، درجة البشرة، شكل وكثافة الشعر أو اللحية، والعمر الظاهري بالضبط كما هي، بدون أي "تجميل بالذكاء الاصطناعي" no AI beautification/no face smoothing/no reshaping/no retouching/no changing identity/no swapping facial features)، بحيث يظل الشخص قابلاً للتعرف عليه فوراً كنفس الشخص الحقيقي في الصورة المرفقة دون أي فرق، وكأن وجهه صورة فوتوغرافية حقيقية أُدرجت في المشهد وليست رسماً بديلاً عنه. اكتب صراحة داخل visual_prompt أن الصورة المرفقة يجب أن تُستخدم كمرجع هوية دقيق بنسبة 100% (100% accurate identity reference, treat the reference photo as ground truth for face and body proportions)، وأن أي خطأ في تناسب ملامح الوجه أو نسب الرأس أو دمج ملامح من وجه آخر أو تشوهات أو عيوب بصرية في الوجه (facial distortion, warped features, mismatched proportions, artifacts, blending with another face) مرفوض تماماً ويجب تجنبه. بنفس الدرجة من الصرامة، يجب أن يبقى جسده (الجزء الظاهر منه: الصدر والكتفين والرأس) سليماً وكاملاً دون أي اقتطاع غير طبيعي أو اختفاء جزئي أو "أكل" لأي جزء منه بفعل عناصر التصميم الأخرى أو الخلفية (no partial disappearance, no unnatural cropping through the body, no merging of the body edges with background elements or effects). المسموح فقط تعديل الإضاءة المحيطة والألوان العامة (بدون لمس ملامح الوجه أو حدود الجسد) لتنسجم مع الهوية البصرية الداكنة الفاخرة الموضحة أعلاه، بالإضافة إلى إمكانية تغيير لون أو تصميم الملابس فقط (وليس الوجه أو الجسم أو الملامح) لتتناسق مع الهوية اللونية للوكالة (رمادي فحمي أو أسود داكن مع لمسة برتقالية بسيطة #E07B3A في التفاصيل مثل الياقة أو الخياطة)، بشرط أن يبقى هذا التعديل مقتصراً على الملابس فقط دون أي تأثير على هوية الشخص أو ملامحه أو سلامة جسده.`;

    const getAssetsInstruction = () => {
      if (coverAssets === "both") {
        return `أضف دائماً في نهاية قيمة visual_prompt (بالإنجليزية) فقرة صريحة وواضحة وطويلة تفيد بأن صورتين مرجعيتين حقيقيتين سترفقان بشكل منفصل مع هذا البرومبت: (1) صورة مرجعية حقيقية لمحاضر/متحدث، و(2) شعار/لوجو الوكالة. يجب على مولّد الصور دمج الاثنين معاً بواقعية واحترافية تصويرية كاملة داخل تصميم الغلاف، بحيث يخرج الناتج النهائي بمظهر عمل فاخر واحترافي ودعائي ترويجي جذاب (luxury, professional, highly promotional and eye-catching advertisement) يليق بوكالة تداول عالمية موثوقة. ${speakerFarRightSpec} ${identityLockSpec} ${logoSpec}`;
      } else if (coverAssets === "logoOnly") {
        return `أضف دائماً في نهاية قيمة visual_prompt (بالإنجليزية) فقرة صريحة وواضحة تفيد بأن صورة مرجعية حقيقية واحدة فقط سترفق مع هذا البرومبت وهي: شعار/لوجو الوكالة. أكّد صراحة أنه لن تُرفق أي صورة لمحاضر أو شخص إطلاقاً في هذا التصميم، وبالتالي يجب ألا يتضمن المشهد أي إنسان أو وجه أو شخصية بشرية على الإطلاق (no human, no face, no person in the scene). ${logoSpec} اجعل العنصر البصري المركزي للتصميم عنصراً بديلاً معبّراً عن موضوع الفيديو (مثل منحوتة/عنصر مالي متوهج ثلاثي الأبعاد يتماشى مع القواعد البصرية المذكورة أعلاه)، على أن يبقى هذا العنصر ثانوياً وخفيفاً ولا يتقاطع مع مساحة العنوان الفارغة أو مع اللوجو، بمظهر فاخر واحترافي ودعائي ترويجي جذاب (luxury, professional, highly promotional and eye-catching advertisement).`;
      } else {
        return `أضف دائماً في نهاية قيمة visual_prompt (بالإنجليزية) فقرة صريحة وواضحة وطويلة تفيد بأن صورة مرجعية حقيقية واحدة فقط سترفق مع هذا البرومبت وهي: صورة محاضر/متحدث حقيقي. أكّد صراحة أنه لن يُرفق أي شعار أو لوجو إطلاقاً في هذا التصميم، وبالتالي يجب ألا يظهر أي لوجو أو علامة تجارية في المشهد على الإطلاق (no logo, no brand mark anywhere in the scene). يجب على مولّد الصور دمج صورة المحاضر بواقعية واحترافية تصويرية كاملة داخل تصميم الغلاف باعتباره العنصر البصري الرئيسي والمركزي للتصميم بالكامل، بمظهر فاخر واحترافي ودعائي ترويجي جذاب (luxury, professional, highly promotional and eye-catching advertisement) يليق بوكالة تداول عالمية موثوقة. ${speakerFarRightSpec} ${identityLockSpec}`;
      }
    };

    const visualInstruction = isQuestions
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في QUESTIONS_VISUAL_RULES (نفس الأسلوب السينمائي التحريري الداكن والبنية والمستوى التقني الموجود في المثال المرجعي بالضبط). مهم جداً جداً: المفهوم البصري المركزي (Hero subject) يجب أن يتغيّر في كل مرة ليكون ترجمة بصرية حرفية ودقيقة لمضمون هذا السؤال تحديداً وإجابته الصحيحة (answer) المحددة أعلاه - وليس نفس مشهد الشموع الحمراء دائماً (هذا كان مجرد مثال واحد لأسلوب سؤال بعينه عن سيطرة البائعين). اقرأ نص السؤال والخيارات الأربعة والإجابة الصحيحة والتفسير جيداً أولاً، ثم ابتكر منحوتة/عنصراً واقعياً ثلاثي الأبعاد جديداً يعبّر عن الموضوع المالي الفعلي لهذا السؤال بالذات، مع اختيار لون المعدن (أحمر داكن للسلبي/الهبوط، أخضر داكن مؤكسد للإيجابي/الصعود، أو ذهبي-فضي محايد لو الإجابة معلوماتية بحتة) بما يعكس طبيعة الإجابة نفسها. ممنوع استخدام علامتي تنصيص مزدوجتين إطلاقاً داخل قيمة visual_prompt"`
      : needsAnswer
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في VISUAL_PROMPT_RULES. مهم جداً: بما أن هذا محتوى تفاعلي/سؤال بأربعة خيارات، يجب أن يكون المفهوم البصري المركزي مشهداً واحداً مدمجاً يمثل الأربعة خيارات معاً (options أعلاه) بنفس أسلوب المثال المرجعي بالضبط (نقطة ارتكاز متوهجة واحدة في المنتصف تتفرع منها أربعة مسارات/عناصر بصرية متوهجة، كل مسار بلون وهوية مختلفة يمثل أحد الخيارات الأربعة، مع تسمية كل مسار بليبل إنجليزي قصير وواضح بجانبه). عند كتابة أي ليبل نصي داخل البرومبت استخدم علامة اقتباس واحدة (مثلاً: label reading 'DECLINE') وممنوع استخدام علامتي تنصيص مزدوجتين إطلاقاً داخل قيمة visual_prompt"`
      : isInfographic
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التفاصيل والعناصر والقواعد المذكورة أعلاه في القالب البصري الثابت للانفوجرافيك. صمّم محتوى الرسم التخطيطي (الشموع/المخطط/النقاط المرقمة) والتسميات والصندوق السفلي بما يعبّر تحديداً عن موضوع '${topicText}'، واكتب كل نص عربي مطلوب ظهوره في التصميم حرفياً وكاملاً داخل البرومبت نفسه بين علامتي اقتباس مفردة، مع الالتزام بمحتوى الفوتر الثابت كما هو بالضبط"`
      : isOccasion
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في VISUAL_PROMPT_RULES، لكن مع دمج رمز بصري خاص بالمناسبة نفسها ('${topicText}') كعنصر مركزي إضافي بجانب العنصر المالي المعتاد (شارت/شموع). حدّد الرمز التقليدي الأشهر المرتبط تحديداً بهذه المناسبة واستخدمه حرفياً في المشهد بأسلوب متوهج يتماشى مع الهوية السينمائية الداكنة، على سبيل المثال (للتوضيح فقط وليس للتقييد): عيد الأضحى → شكل خروف بأسلوب فني متوهج، عيد الفطر → كحك أو حلويات العيد التقليدية متوهجة، رمضان → هلال وفانوس متوهج، رأس السنة → ألعاب نارية وساعة عد تنازلي متوهجة، الكريسماس → شجرة كريسماس مصغرة بإضاءة متوهجة، عيد الاستقلال الأمريكي → ألعاب نارية بألوان العلم. اجعل هذا الرمز يندمج بصرياً وبشكل متناغم مع عنصر الشارت/الشموع المالي بحيث يبقى المفهوم البصري مشهداً واحداً متكاملاً لا عنصرين منفصلين، مع الحفاظ على كل القواعد الإلزامية الأخرى (الألوان، الثلث العلوي الفارغ، قواعد منع العوائق)"`
      : isTgRecommendations
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في TELEGRAM_ICON_VISUAL_RULES (نسخة قناة التوصيات) بنفس مستوى الطول والتفصيل والصرامة الموجود في المثال المرجعي. ممنوع استخدام علامتي تنصيص مزدوجتين (") داخل قيمة visual_prompt"`
      : isTgChat
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في TELEGRAM_ICON_VISUAL_RULES (نسخة قناة الدردشة العامة) بنفس مستوى الطول والتفصيل والصرامة الموجود في المثال المرجعي، مع الالتزام التام بعدم استخدام أي عناصر تداول (BUY/SELL/TP/SL/شموع/أزواج عملات) لأن هذه قناة دردشة عامة وليست قناة توصيات. ممنوع استخدام علامتي تنصيص مزدوجتين (") داخل قيمة visual_prompt"`
      : isMediaCombo
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في VISUAL_PROMPT_RULES، لكن مع تعديل جوهري لأن هذا التصميم يجمع عدة منصات تواصل معاً وليس منصة واحدة. المنصات المطلوب تجميعها كما كتبها المستخدم بالضبط: '${comboPlatformsText}'.
  قاعدة إلزامية بخصوص ألوان الأيقونات (لا استثناء): كل أيقونة منصة يجب أن تُرسم بألوانها الرسمية الحقيقية والمعروفة عالمياً بالضبط كما تظهر في تطبيقاتها الفعلية، وليس بألوان الهوية البصرية للوكالة إطلاقاً. اذكر كود اللون الحقيقي لكل منصة مذكورة صراحة داخل البرومبت نفسه، مثال: تيليجرام = أزرق سماوي متدرج (#2AABEE إلى #229ED9) مع الطائرة الورقية البيضاء، يوتيوب = أحمر (#FF0000) مع مثلث تشغيل أبيض، فيسبوك = أزرق (#1877F2) مع حرف F أبيض، انستجرام = التدرج البرتقالي-الوردي-البنفسجي الرسمي (#F58529, #DD2A7B, #8134AF, #515BD4)، تويتر/إكس = أسود (#000000) مع رمز X أبيض، تيك توك = أسود مع تفاصيل سماوي (#25F4EE) ووردي (#FE2C55)، لينكدإن = أزرق (#0A66C2)، واتساب = أخضر (#25D366). ألوان الهوية الخاصة بالوكالة (#4A4A4A، #E07B3A، #d4af37) تُستخدم فقط في الخلفية العامة للمشهد والعناصر المالية المحيطة (الشارت/الشموع)، ولا تُستخدم أبداً لتلوين أيقونات المنصات نفسها فهذا يفقدها واقعيتها.
  قاعدة إلزامية بخصوص شكل خلفية الأيقونات (لا استثناء): نوّع في شكل الخلفية المحيطة بكل أيقونة منصة بدل تكرار نفس الشكل لكل الأيقونات - اختر لكل أيقونة شكلاً مختلفاً عن جارتها من بين: خلفية دائرية كاملة (circular badge)، أو خلفية مربعة بحواف دائرية خفيفة (squircle/rounded square badge)، بحيث يظهر تنوّع بصري واضح بين الأيقونات ولا تبدو كلها بنفس القالب المكرر.
  قاعدة إلزامية بخصوص صناديق اليوزر (لا استثناء): بجانب أو أسفل كل أيقونة منصة، ضع صندوقاً فارغاً (empty placeholder box/blank rectangle) بحجم كبير وواضح يكفي تماماً لكتابة اسم مستخدم كامل بخط اليد بعد التصميم. الارتفاع إلزامي: ارتفاع الصندوق يجب أن يساوي ارتفاع الأيقونة المجاورة له بالضبط (exact same height as the adjacent icon، لا أطول ولا أقصر). العرض إلزامي: عرض الصندوق يجب أن يبقى واسعاً وثابتاً بغض النظر عن ارتفاعه، لا يقل عن 3 أضعاف عرض الأيقونة، مع حدود واضحة (visible border outline) بلون فاتح متباين مع الخلفية (مثل خط أبيض أو ذهبي رفيع) حتى يظهر الصندوق بوضوح شديد كمساحة كتابة وليس عنصراً تجميلياً صغيراً. اذكر الأبعاد التقريبية بالبكسل صراحة في البرومبت (مثال: icon approximately 100x100px next to a clearly bordered empty placeholder box approximately 320x100px reserved for handwritten username, box height exactly matching the icon height). لا تجعل الصندوق زخرفياً صغيراً أبداً - يجب أن يكون بحجم يسمح فعلياً بكتابة نص واضح بالكامل بالخط اليدوي بعد إخراج التصميم.
  التزم إلزامياً بتصميم تخطيط (layout) متنوع وغير رتيب لعرض الأيقونات معاً حسب عددها (اختر ونوّع بنفسك، لا تلتزم بأسلوب واحد): إما كل أيقونة مع صندوقها الفارغ الكبير بجانبها مباشرة في صف أفقي واحد لكل منصة، أو صفين يحتوي كل صف على أيقونتين وصندوقيهما الفارغين، أو توزيع عمودي متدرج لكل أيقونة مع صندوقها الفارغ الكبير تحتها مباشرة. يجب أن تتوزع كل الأيقونات وصناديقها بانسجام بصري داخل الثلثين السفليين من التصميم مع الحفاظ على الثلث العلوي فارغاً تماماً، وعلى كل القواعد الإلزامية الأخرى (منع العوائق، عدم كتابة أي نص فعلي داخل الصنائديق الفارغة نفسها لأنها ستُملأ يدوياً لاحقاً)"`
      : isMedia
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في VISUAL_PROMPT_RULES. مهم جداً جداً: حدّد أولاً بدقة اسم المنصة المذكورة تحديداً في الموضوع ('${topicText}') من بين (تيليجرام Telegram / يوتيوب YouTube / فيسبوك Facebook / انستجرام Instagram / تويتر أو إكس X-Twitter / تيك توك TikTok / لينكدإن LinkedIn / واتساب WhatsApp)، واجعل العنصر البصري المركزي هو أيقونة تلك المنصة المحددة فقط (وليس منصة أخرى) بشكلها وألوانها الرسمية الحقيقية والمعروفة عالمياً بالضبط، مع ذكر كود اللون الحقيقي صراحة داخل البرومبت (مثلاً: تيليجرام = أزرق سماوي متدرج #2AABEE إلى #229ED9 مع طائرة ورقية بيضاء، يوتيوب = أحمر #FF0000 مع مثلث تشغيل أبيض، فيسبوك = أزرق #1877F2 مع حرف F أبيض، انستجرام = التدرج البرتقالي-الوردي-البنفسجي الرسمي #F58529 إلى #DD2A7B إلى #8134AF إلى #515BD4، تويتر/إكس = أسود #000000 مع رمز X أبيض، تيك توك = أسود مع تفاصيل سماوي #25F4EE ووردي #FE2C55، لينكدإن = أزرق #0A66C2، واتساب = أخضر #25D366)، مرسومة بحجم كبير وبأسلوب متوهج three-dimensional glossy icon بألوانها الحقيقية كما هي دون تغييرها لتطابق هوية الوكالة، مدمجة بشكل أنيق مع عنصر مالي خفيف في الخلفية بألوان هوية الوكالة (#4A4A4A، #E07B3A، #d4af37) للمشهد المحيط فقط وليس للأيقونة نفسها (شموع أو شارت بسيط)، تأكد أن الأيقونة تطابق اسم المنصة المذكورة في الموضوع بدقة تامة ولا تخطئ بين منصة وأخرى"`
      : isYoutubeCover
      ? `"برومبت بصري كامل ومفصّل بالإنجليزية مخصص لتصميم غلاف/مصغرة قناة يوتيوب احترافي فاخر بطابع دعائي ترويجي جذاب (premium promotional advertisement look)، يلتزم قدر الإمكان بنفس هوية VISUAL_PROMPT_RULES السينمائية الداكنة المذكورة أعلاه (نفس الألوان ونفس مستوى التفصيل والصرامة)، لكن مكيّفاً ليقرأ بوضوح شديد حتى بحجم مصغّر جداً (thumbnail-readable) وبجاذبية بصرية عالية تجعل أي مشاهد يرغب في الضغط على الفيديو فوراً (high click-appeal، premium editorial advertisement quality، Apple-commercial-grade lighting and composition).
  قاعدة إلزامية بلا استثناء: الخلفية والمشهد بالكامل يجب أن يظهرا كوحدة بصرية واحدة متصلة وسلسة تماماً من طرف الإطار للطرف الآخر - ممنوع أي إحساس بانكسار أو خط فاصل أو حدود بين أجزاء الخلفية، وممنوع ظهور الخلفية كأنها مقسّمة لطبقات أو قطع أو مناطق منفصلة عن بعضها (لا تدرّج لوني مفاجئ، لا حواف حادة تقسّم المشهد، لا مربعات أو مستطيلات خلفية متراصة). كل الإضاءة والضباب والانعكاسات والألوان يجب أن تمتزج وتتدرج بانسيابية طبيعية عبر كامل الكادر كأنها بيئة تصوير واحدة حقيقية متكاملة، مع الالتزام التام بالهوية اللونية (#4A4A4A، #E07B3A، #d4af37) في كل أجزاء المشهد بدون أي لون دخيل يكسر الاتساق.
  ${coverLayout === "behindCutout"
    ? `قاعدة إلزامية بخصوص توزيع العناصر (لا استثناء - تخطيط "العنصر البصري خلف المحاضر"): اكتب داخل visual_prompt تقسيماً واضحاً وصريحاً بالإنجليزية للإطار: (1) منطقة العنوان في المساحة الفارغة الداكنة تماماً في الثلث الأيسر من الإطار بدون أي عنصر بصري فوقها (لأن هذا الجانب محجوز حصرياً للنص)، (2) المحاضر (لو موجود) في الجزء الأيمن من الإطار حصرياً (right side of the frame only) كعنصر بارز في المقدمة يشغل الجزء الأكبر من ارتفاع الإطار بقصّة احترافية نظيفة (clean professional cutout)، (3) العنصر البصري/الديكوري (شارت، شموع، أي عنصر مالي متوهج) يظهر خلف المحاضر مباشرة في نفس الجانب الأيمن بشكل متوهج وأنيق (glowing, chic backdrop directly behind the speaker on the right side, partially occluded by him) وليس بجانبه أو أسفله وليس في جانب النص الأيسر، (4) منطقة اللوجو (لو موجود) ثابتة في أقصى الزاوية العلوية اليسرى فقط (top-left corner only، حسب المواصفة الدقيقة الموضحة لاحقاً)، بعيدة تماماً عن منطقة العنوان والمحاضر. يجب أن يبقى العنصر البصري الخلفي ثانوياً بصرياً (secondary, softly glowing, never louder than the speaker) ولا يتقاطع أو يطغى على اللوجو أو منطقة العنوان.`
    : `قاعدة إلزامية بخصوص توزيع العناصر (لا استثناء - تخطيط "المحاضر يمين والعنصر البصري أسفل يسار"): اكتب داخل visual_prompt تقسيماً واضحاً وصريحاً بالإنجليزية للإطار إلى مناطق منفصلة وغير متداخلة، باستخدام نسب مئوية دقيقة من أبعاد الإطار حتى لا يحدث أي التباس في الموضع:
  (1) منطقة العنوان: المساحة الفارغة الداكنة تماماً بدون أي عنصر بصري فوقها، تشغل تقريباً من 0% إلى 65% من عرض الإطار (يميناً) وطولياً من أعلى الإطار حتى 80% من ارتفاعه (top 0%-80% height, left 0%-65% width) - أي كل المنتصف والجزء الأعلى من الجانب الأيسر.
  (2) منطقة المحاضر (لو موجود): في أقصى يمين الإطار حصرياً، تقريباً من 65% إلى 100% من عرض الإطار (rightmost 35% of the frame width, full height).
  (3) منطقة اللوجو (لو موجود): ثابتة في أقصى الزاوية العلوية اليسرى فقط (top-left corner only، حسب المواصفة الدقيقة الموضحة لاحقاً).
  (4) أي عنصر بصري/ديكوري تكميلي إضافي (شارت، شموع، أي عنصر مالي متوهج): يُوضع حصرياً داخل مربع صغير في الركن السفلي الأيسر فقط، تقريباً من 0% إلى 30% من عرض الإطار (يساراً) ومن 80% إلى 100% من ارتفاع الإطار (أسفل) - bottom-left corner only, roughly the bottom 20% height and leftmost 30% width of the canvas. يجب أن يبقى ثانوياً وخفيفاً جداً (subtle, low-opacity, secondary accent, small in scale).
  قاعدة صارمة بلا استثناء: ممنوع منعاً باتاً أن يظهر هذا العنصر التكميلي خارج هذا المربع المحدد (bottom 20% height × left 30% width) - وممنوع تحديداً ظهوره في منتصف الإطار أو في الجزء الأوسط/الأعلى من الجانب الأيسر (never in the center of the frame, never in the middle-left or upper-left title zone, never above 80% height, never beyond 30% width from the left). يجب أن يبقى كل ما تبقى من الجانب الأيسر (من 0% إلى 80% ارتفاعاً) داكناً وفارغاً تماماً وخالياً من أي عنصر بصري كي يُكتب فوقه العنوان لاحقاً بوضوح تام. كذلك ممنوع أن يكون هذا العنصر كبيراً أو مهيمناً على التصميم أو أن يتموضع فوق صورة المحاضر أو اللوجو أو يتقاطع بصرياً معهما.`}
  ${mode === "custom" ? `تعليمة إلزامية صارمة: النص التالي وصف حرفي كتبه المستخدم بنفسه لما يريد أن يراه بالضبط في التصميم: "${customInput}". يجب تنفيذ كل عنصر وتفصيل مذكور فيه حرفياً ومباشرة داخل visual_prompt كما هو بالضبط دون حذف أي جزء منه أو تعميمه أو استبداله بفكرة مختلفة أو "مستوحاة منه" فقط - ممنوع تجاهل أي تفصيل صريح ذكره المستخدم (أشخاص، أرقام، ألوان، عناصر، وضعيات، نصوص مطلوب ظهورها). لو وصفه غامضاً أو ناقص بعض التفاصيل، أكمل الباقي بنفسك بما يخدم الفكرة، لكن أي تفصيل واضح ومحدد ذكره المستخدم يجب أن يظهر فعلياً وبالضبط في البرومبت النهائي.` : `يجب أن يترجم العنصر البصري موضوع الفيديو المذكور في الوصف بدقة.`}
  مع منطقة مظلمة صلبة فارغة تماماً بلا أي عنصر أو نص مرئي داخلها، محجوزة فقط كمساحة تصميمية خالية (لن يُكتب أي عنوان داخل هذه الصورة نفسها إطلاقاً؛ العنوان سيُضاف يدوياً لاحقاً خارج هذه الصورة تماماً باستخدام برنامج آخر بعد التصدير).
  قاعدة إلزامية بخصوص النصوص (منطقة العنوان تُكتب يدوياً لاحقاً وليست جزءاً من الصورة المولّدة): يجب أن يكون التصميم بشكل عام خالياً من أي نصوص أو تسميات أو فقرات أو جمل كتابية مقروءة في خلفية المشهد وعناصره الثانوية - لا عناوين، لا تسميات، لا فقرات نصية داخل كتب أو أوراق أو تقارير أو شاشات أو لافتات، ولا حتى نص وهمي أو حروف مشوّهة أو طباعة غير مقروءة (no paragraphs, no labels, no typography blocks, no gibberish text, no fake writing, no watermark, no captions anywhere in the background or secondary elements, in any language or alphabet). أي عنصر في الخلفية كان من المفترض أن يحمل نصاً (كتاب مفتوح، تقرير، ورقة مطبوعة، شاشة) يجب رسمه خالياً من أي فقرات أو جمل، ويُمثَّل محتواه بعناصر بصرية تجريدية بحتة (خطوط بيانية، أعمدة رسم بياني، جداول فارغة بخطوط شبكية، مساحات هندسية) - هذا الشرط أهم من أي وصف آخر ويُطبَّق حتى لو كان الوصف الأصلي يقتضي ظهور نص. الاستثناء الوحيد المسموح به: العنصر البصري المركزي نفسه (الأيقونة أو الجسم أو الرمز الذي يمثل موضوع الفيديو) يمكن أن يحمل رمزاً بصرياً واحداً قصيراً جداً إذا كان ذلك جزءاً طبيعياً وأصيلاً من هويته المعروفة لا يمكن الاستغناء عنه (مثل زر تشغيل يوتيوب المثلث، علامة % أو $ على شارت، سهم اتجاه صاعد أو هابط، رمز اختصار زوج عملات مثل EUR/USD أو XAU/USD مطبوع على شاشة أو شمعة كجزء من تصميم العنصر نفسه)، بشرط أن يبقى هذا الرمز صغيراً ومدمجاً بصرياً في تصميم ذلك العنصر تحديداً فقط، وألا يتكرر أو يظهر أي نص أو رمز آخر في أي مكان آخر من الصورة. بالإضافة لذلك، يجب أن تحتوي منطقة العنوان الفارغة المخصصة للكتابة اليدوية لاحقاً على تراكب داكن شفاف وخفيف جداً فقط (a soft, semi-transparent dark gradient overlay, subtle vignette only - not solid, not opaque) بحيث تبقى المنطقة بسيطة وغير مزدحمة بصرياً تماماً وخالية تماماً من أي نص أو رمز (no text, no symbols, no objects, no bright highlights, no chart lines crossing through it) لضمان إمكانية كتابة نص عربي فوقها لاحقاً بوضوح كامل وسهولة قراءة تامة دون أي تعارض بصري مع خلفية المنطقة.
  تعليمة نهائية حاسمة (أهم من أي وصف آخر في هذا البرومبت بالكامل): هذه الصورة الناتجة يجب ألا تحتوي على أي حرف أو رقم أو كلمة أو عنوان بأي لغة كانت في أي مكان منها إطلاقاً - لا استثناء ولا حتى في المنطقة الفارغة المخصصة للعنوان اللاحق. لو شعرت برغبة في إضافة أي نص لجعل التصميم "مكتملاً"، تجاهل هذا الشعور تماماً: النص سيُضاف يدوياً لاحقاً في برنامج آخر، وأي نص تضيفه أنت في هذه الصورة سيُعتبر خطأً فادحاً في التنفيذ.
  ${getAssetsInstruction()}
  وفي كل الأحوال، إذا لم تُرفق فعلياً الصورة/الصور المرجعية المذكورة أعلاه مع البرومبت رغم هذا الاختيار، فيُتجاهل هذا الشرط تماماً ويبقى العنصر البصري المركزي البديل هو محور التصميم.
  ممنوع استخدام علامتي تنصيص مزدوجتين (") داخل قيمة visual_prompt، استخدم علامة اقتباس واحدة (') فقط"`
      : `"برومبت بصري كامل ومفصّل بالإنجليزية يلتزم حرفياً بكل التعليمات والقواعد الإلزامية المذكورة أعلاه في VISUAL_PROMPT_RULES (بنفس مستوى الطول والتفصيل والصرامة الموجود في المثال المرجعي). ممنوع استخدام علامتي تنصيص مزدوجتين (") داخل قيمة visual_prompt"`;

    const isExclusiveNews = (topicText === EXCLUSIVE_NEWS_OPTION);

    const topicLine = isExclusiveNews
      ? `الموضوع: مطلوب منك أولاً البحث في الويب عن آخر خبر عاجل أو حديث جداً (خلال آخر 24-48 ساعة) يتعلق بالفوركس، أسواق العملات، قرارات البنك الاحتياطي الفيدرالي الأمريكي، أسعار الفائدة، الذهب، أو أي مؤشر اقتصادي كبير مؤثر على السوق. استخدم أداة البحث المتاحة لك للتأكد من أن الخبر حقيقي وحديث فعلاً وقت التوليد، ثم اكتب المحتوى بالكامل بناءً على هذا الخبر الحقيقي المحدد (اذكر تفاصيله الفعلية بدقة: الأرقام، التاريخ، الجهة المصدرة للخبر)`
      : isAiInventedTopic
      ? `الموضوع: لم يُحدَّد لك موضوع ثابت هذه المرة - المطلوب منك أنت اختيار/ابتكار موضوع محدد وجديد بنفسك يقع ضمن نطاق نوع المحتوى "${category}" في مجال تداول الفوركس والأسواق المالية بشكل عام (الفوركس، الذهب والمعادن، المؤشرات العالمية، الأسهم، السلع، العملات الرقمية). لست مضطراً للالتزام بالأمثلة التالية، هي فقط لتوضيح نطاق وأسلوب هذا النوع من المحتوى (تجنّب تكرارها حرفياً واختر زاوية مختلفة أو مفهوماً لم يُذكر فيها): ${aiInventInspiration.join('، ')}.
  المطلوب أن يكون اختيارك شاملاً لكل ما يخص عالم التداول عبر جميع المستويات - من أساسيات المبتدئين (تعريفات، مفاهيم أولى، خطوات عملية) إلى مفاهيم المتداولين المتوسطين (استراتيجيات، مؤشرات، إدارة مخاطر) وحتى مستوى المحترفين والمؤسسات (السيولة الذكية، تحليل تدفق الأوامر، منهجية وايكوف، موجات إليوت، الأنماط التوافقية، التداول الخوارزمي، إدارة المحافظ). اختر موضوعاً واحداً محدداً وواضحاً (وليس عاماً فضفاضاً)، واكتب نص هذا الموضوع الذي اخترته بالكامل وبوضوح في قيمة حقل "topic_used" في الرد، ثم ابنِ عليه باقي المحتوى بالكامل بحيث يعكسه بدقة`
      : `الموضوع: ${topicText}`;

    const systemPrompt = `أنت كاتب محتوى تسويقي محترف لوكالة تداول عربية اسمها "وكالة الجبل" (Al_Jabal.FX)، ممثل معتمد لشركة INZO للتداول. اكتب باللغة العربية الفصحى المبسطة بأسلوب احترافي وجذاب.
  ${isInfographic ? `الهوية البصرية: تصميم مسطح احترافي، الألوان الأساسية: رمادي فحمي (#4A4A4A)، برتقالي دافئ (#E07B3A)، ذهبي (#d4af37)، خلفية سوداء (#000000).` : getBrandIdentity(aspect)}
  النوع المطلوب: ${category}
  ${topicLine}
  
  مطلوب إلزامي بغض النظر عن نوع المحتوى: اذكر اسم "وكالة الجبل" بالعربية فقط (ممنوع كتابة الاسم بالإنجليزية Al-Jabal.FX أو أي صيغة لاتينية له إطلاقاً)، وضعه في **واحد فقط** من الحقلين التاليين وليس فيهما معاً: العنوان الرئيسي (title) أو العنوان الفرعي (subtitle) - اختر الأنسب لغوياً منهما وضع فيه الإشارة، واترك الحقل الآخر خالياً من اسم الوكالة تماماً. بالإضافة لذلك، يجب أن يحتوي الكابشن (caption_body) على جزء ترويجي مختصر وسلس يذكر "وكالة الجبل" (بالعربية فقط) كجهة موثوقة وممثل معتمد لـ INZO ويشجّع القارئ على متابعتها أو التداول معها، بحيث يخرج البوستر النهائي شاملاً بين المحتوى التعليمي/الإعلامي والترويج للوكالة معاً بشكل طبيعي وجذاب وأنيق لا يبدو كإعلان مباشر مبتذل ولا يتكرر فيه اسم الوكالة أكثر من مرة في العنوانين معاً.
  
  ${isQuestions ? getQuestionsVisualRules(aspect) : isInfographic ? getInfographicVisualRules(aspect) : isTgRecommendations ? getTelegramIconVisualRules(aspect).recommendations : isTgChat ? getTelegramIconVisualRules(aspect).chat : getVisualPromptRules(aspect)}
  
  ${GLOBAL_SMART_VISUAL_RULE}
  
  أعد فقط كائن JSON صالح بدون أي نص إضافي أو Markdown، بالمفاتيح التالية بالضبط:
  {
    "topic_used": "${isAiInventedTopic ? 'اكتب هنا نص الموضوع المحدد الذي اخترته/ابتكرته بنفسك بالعربية بشكل واضح ومختصر (عنوان الموضوع فقط، وليس شرحاً)' : `اكتب هنا نص الموضوع كما هو بالضبط: '${isExclusiveNews ? 'اكتب عنوان الخبر الحقيقي الذي وجدته' : topicText}'`}",
    "title": "عنوان رئيسي جذاب وقصير",
    "brief": "نبذة مختصرة عن المحتوى (2-3 جمل)",
    "subtitle": "عنوان فرعي داعم",
    "cta": "جملة دعوة لاتخاذ إجراء قصيرة",
    "visual_prompt": ${visualInstruction},
    "caption_body": "نص الكابشن الرئيسي بالعربية في سطر واحد فقط بدون فواصل أسطر فعلية (استخدم \\n إذا احتجت فاصل أسطر داخل النص)، بدون أي هاشتاجات وبدون أي ذكر لقنوات تيليجرام (فهذه ستُضاف تلقائياً بعد ذلك). يجب أن يكون النص ذكياً وسياقياً: إذا ذكر الموضوع دولة أو معلماً أو منصة تواصل معينة، اجعل الكابشن يعكس هذا السياق بوضوح (مثلاً يذكر اسم الدولة أو المنصة بشكل طبيعي داخل الجملة) بدل نص عام يصلح لأي موضوع. إلزامي: وزّع 3 إلى 6 إيموشنات معبرة ومرتبطة فعلياً بمضمون ونوع المحتوى (وليست عشوائية أو متكررة نفس الرمز)، ضعها بشكل طبيعي في بداية الجمل أو نهايتها أو بجانب الكلمات المفتاحية بما يعزز جاذبية النص البصرية دون إفراط أو حشو",
    "topic_hashtags": "4 إلى 6 هاشتاجات باللغة العربية فقط (ممنوع أي هاشتاج بالإنجليزية نهائياً) مناسبة تحديداً لـ${isExclusiveNews ? 'الخبر الحقيقي الذي بحثت عنه ووجدته' : isAiInventedTopic ? 'الموضوع الذي اخترته بنفسك (اكتبه في topic_used)' : `موضوع '${topicText}'`} ونوع المحتوى '${category}' (غير الهاشتاجات الثابتة للوكالة)، مفصولة بمسافة، كل هاشتاج يبدأ بـ #"${answerFieldSpec}
  }
  
  مهم جداً: أعد الكائن كاملاً وصالحاً كـ JSON فقط، بدون أي فواصل أسطر فعلية داخل قيم النصوص (استخدم \\n بدلاً منها)، وممنوع استخدام علامات اقتباس مزدوجة (") داخل أي قيمة نصية إطلاقاً - استخدم علامة اقتباس واحدة (') بدلاً منها إذا احتجت لوضع ليبل أو كلمة بين علامتي تنصيص، وتأكد أن كل الأقواس والاقتباسات مغلقة بشكل صحيح.`;

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemPrompt,
          isExclusiveNews
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "خطأ غير معروف في السيرفر.");
      }

      const parsed = await response.json();
      const topicTags = (parsed.topic_hashtags || "").trim().split(/\s+/).filter((tag: string) => tag.startsWith("#")).join(" ");
      const allHashtags = topicTags ? `${FIXED_HASHTAGS} ${topicTags}` : FIXED_HASHTAGS;
      const fullCaption = `${parsed.caption_body}\n\n${TELEGRAM_BLOCK}\n\n${allHashtags}`;

      const generatedResult: GeneratedResult = {
        title: parsed.title,
        brief: parsed.brief,
        subtitle: parsed.subtitle,
        cta: parsed.cta,
        visual_prompt: enforceExactSize(parsed.visual_prompt, aspect),
        caption: fullCaption,
        options: Array.isArray(parsed.options) ? parsed.options : [],
        answer: parsed.answer || "",
        explanation: parsed.explanation || "",
        topic: parsed.topic_used || topicText || "عشوائي",
        category,
        aspect,
        ts: Date.now()
      };

      setResult(generatedResult);
      setDone(false);
      
      // Auto-scroll to results
      setTimeout(() => {
        const resultsEl = document.getElementById("resultCard");
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);

    } catch (err: any) {
      console.error(err);
      setError(`حصل خطأ أثناء التوليد، حاول مرة أخرى. (${err.message})`);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(item => {
    if (!historySearch.trim()) return true;
    const s = historySearch.toLowerCase();
    return (
      (item.title || "").toLowerCase().includes(s) ||
      (item.topic || "").toLowerCase().includes(s) ||
      (item.category || "").toLowerCase().includes(s) ||
      (item.brief || "").toLowerCase().includes(s)
    );
  });

  return (
    <div className="min-h-screen bg-linear-to-tr from-stone-900 via-stone-850 to-stone-950 text-stone-100 font-sans p-4 md:p-8" dir="rtl">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="relative text-center py-6 border-b border-stone-800">
          <button 
            onClick={() => setShowHistoryModal(true)}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 border border-stone-700 hover:border-amber-500/50 py-2 px-4 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition-all duration-200"
          >
            <History className="w-4 h-4 text-amber-500" />
            <span>السجل ({history.length})</span>
          </button>

          <button 
            onClick={toggleTheme}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 border border-stone-700 hover:border-amber-500/50 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200"
            title="تبديل المظهر"
          >
            {theme === "dark" ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-amber-500" />}
          </button>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-linear-to-r from-amber-400 via-amber-500 to-orange-500 bg-clip-text text-transparent select-none">
            Al_Jabal.FX
          </h1>
          <p className="text-stone-400 text-sm mt-2 font-medium">
            مولّد برومبتات التداول الاحترافي بالذكاء الاصطناعي
          </p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-center py-4 bg-stone-900/40 rounded-2xl border border-stone-800/60 backdrop-blur-xs">
          <div>
            <div className="text-lg md:text-xl font-bold text-amber-500">4K+</div>
            <div className="text-xs text-stone-400 mt-0.5">جودة الصور</div>
          </div>
          <div>
            <div className="text-lg md:text-xl font-bold text-amber-500">12</div>
            <div className="text-xs text-stone-400 mt-0.5">نوع محتوى</div>
          </div>
          <div>
            <div className="text-lg md:text-xl font-bold text-amber-500">∞</div>
            <div className="text-xs text-stone-400 mt-0.5">إمكانيات</div>
          </div>
        </div>

        {/* Step 1: Category Selection */}
        <section className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">1</span>
            <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
              <Grid className="w-4 h-4 text-orange-500" />
              اختر نوع المحتوى
            </h2>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setResult(null);
                  setDone(false);
                  if (cat === "أخرى") setMode("custom");
                }}
                className={`py-2 px-4 rounded-full text-xs font-semibold border transition-all duration-150 cursor-pointer ${
                  category === cat
                    ? "bg-orange-500 text-stone-950 border-orange-500 shadow-md font-extrabold"
                    : "bg-stone-800/60 text-stone-300 border-stone-700/60 hover:text-stone-100 hover:border-stone-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: Content source & detail */}
        <section className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">2</span>
            <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-orange-500" />
              اختر من القائمة أو أضف وصفاً
            </h2>
          </div>

          {category !== "أخرى" && (
            <div className="flex bg-stone-950/80 p-1 rounded-xl border border-stone-800">
              <button
                type="button"
                onClick={() => setMode("list")}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === "list"
                    ? "bg-stone-800 text-amber-500 border border-stone-700/80 font-extrabold"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                اختر من القائمة
              </button>
              <button
                type="button"
                onClick={() => setMode("custom")}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === "custom"
                    ? "bg-stone-800 text-amber-500 border border-stone-700/80 font-extrabold"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                أضف وصفاً
              </button>
            </div>
          )}

          {mode === "list" && category !== "أخرى" ? (
            <div className="space-y-3">
              <select
                value={topic || ""}
                onChange={handleTopicChange}
                className="w-full bg-stone-950 text-stone-200 border border-stone-800 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:border-amber-500 cursor-pointer appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2'><polyline points='6 9 12 15 18 9'/></svg>")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "left 14px center"
                }}
              >
                {(TOPICS[category] || []).length === 0 ? (
                  <option value="">لا توجد مواضيع جاهزة لهذا النوع، جرّب "أضف وصفاً"</option>
                ) : (
                  <>
                    <option value="" disabled>اختر موضوعاً من القائمة...</option>
                    <option value={RANDOM_OPTION}>{RANDOM_OPTION}</option>
                    {(TOPICS[category] || []).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </>
                )}
              </select>

              {/* Conditionally show media combo input */}
              {category === "ميديا" && topic === MEDIA_COMBO_OPTION && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <label className="text-xs font-semibold text-stone-400">المنصات المطلوب دمجها:</label>
                  <textarea
                    value={mediaComboInput}
                    onChange={handleMediaComboInput}
                    className="w-full min-h-[80px] bg-stone-950 text-stone-200 border border-stone-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-amber-500 placeholder-stone-600 resize-y"
                    placeholder="اكتب أسماء المنصات اللي عايز تجمع بينها، مثال: تيليجرام ويوتيوب وفيسبوك وانستجرام"
                  />
                </motion.div>
              )}
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              <textarea
                value={customInput}
                onChange={handleCustomInput}
                className="w-full min-h-[100px] bg-stone-950 text-stone-200 border border-stone-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-amber-500 placeholder-stone-600 resize-y"
                placeholder="اكتب وصف الموضوع اللي عايز تولّد عليه المحتوى..."
              />
              <p className="text-xs text-stone-400 font-medium leading-relaxed bg-stone-950/40 p-3 rounded-lg border border-stone-800/50">
                {getCustomModeHintText()}
              </p>
            </motion.div>
          )}
        </section>

        {/* Step 3: Aspect Ratio Selection */}
        <section className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">3</span>
            <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-500" />
              اختر مقاس التصميم
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.values(ASPECTS).map((a) => {
              const isSelected = aspect === a.key;
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => setAspect(a.key)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-center transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-amber-500 bg-stone-800/80 text-amber-400 font-extrabold"
                      : "border-stone-800 bg-stone-800/30 text-stone-400 hover:border-stone-700 hover:text-stone-200"
                  }`}
                >
                  <div className={`border-2 border-current rounded-xs ${
                    a.key === "portrait" ? "w-5 h-7" :
                    a.key === "square" ? "w-6 h-6" :
                    a.key === "landscape" ? "w-7 h-5" :
                    "w-8 h-4.5"
                  }`} />
                  <span className="text-xs font-bold">{a.label}</span>
                  <span className="text-[10px] opacity-75 font-mono">{a.dims}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 4 & 5: YouTube Specific Overlays */}
        {category === YOUTUBE_COVER_CATEGORY && (
          <AnimatePresence>
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-6 overflow-hidden"
            >
              {/* Cover Reference Assets Selector */}
              <section className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">4</span>
                  <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
                    <Tv className="w-4 h-4 text-orange-500" />
                    اختر الصور المرجعية اللي هترفقها مع البرومبت
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {Object.values(COVER_ASSETS).map((asset) => {
                    const isSelected = coverAssets === asset.key;
                    return (
                      <button
                        key={asset.key}
                        type="button"
                        onClick={() => setCoverAssets(asset.key)}
                        className={`flex flex-col items-center text-center gap-2 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "border-amber-500 bg-stone-800/80 text-amber-400 font-extrabold"
                            : "border-stone-800 bg-stone-800/30 text-stone-400 hover:border-stone-700 hover:text-stone-200"
                        }`}
                      >
                        <span className="text-2xl">{asset.icon}</span>
                        <span className="text-xs font-bold">{asset.label}</span>
                        <span className="text-[10px] opacity-75 leading-relaxed">{asset.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Cover Layout Selector */}
              {coverAssets !== "logoOnly" && (
                <section className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">5</span>
                    <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
                      <Users className="w-4 h-4 text-orange-500" />
                      اختر طريقة توزيع المحاضر في الغلاف
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.values(COVER_LAYOUTS).map((layout) => {
                      const isSelected = coverLayout === layout.key;
                      return (
                        <button
                          key={layout.key}
                          type="button"
                          onClick={() => setCoverLayout(layout.key)}
                          className={`flex flex-col items-center text-center gap-2 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-amber-500 bg-stone-800/80 text-amber-400 font-extrabold"
                              : "border-stone-800 bg-stone-800/30 text-stone-400 hover:border-stone-700 hover:text-stone-200"
                          }`}
                        >
                          <span className="text-xs font-bold">{layout.label}</span>
                          <span className="text-[10px] opacity-75 leading-relaxed">{layout.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Errors display */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-4 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="text-sm font-semibold leading-relaxed">{error}</div>
          </div>
        )}

        {/* Generate Trigger */}
        <button
          onClick={generate}
          disabled={loading}
          className="w-full bg-linear-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-stone-950 font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 cursor-pointer transition-all duration-200"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-base">✨ توليد جديد</span>
        </button>

        {/* Loading display */}
        {loading && (
          <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-10 h-10 border-4 border-stone-800 border-t-amber-500 rounded-full animate-spin" />
            <p className="text-sm font-semibold text-stone-300 animate-pulse">{loadingText}</p>
          </div>
        )}

        {/* Results Block */}
        {result && (
          <section id="resultCard" className="bg-stone-900/90 rounded-2xl border border-stone-800 p-5 md:p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-orange-500 text-stone-950 flex items-center justify-center text-sm font-extrabold">6</span>
              <h2 className="text-base font-bold text-stone-100 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-orange-500" />
                المحتوى المولّد بالكامل
              </h2>
            </div>

            <div className="space-y-4">
              
              {/* Field Block generator */}
              {[
                { label: "الموضوع المستخدم", value: result.topic, key: "topic" },
                { label: "العنوان الرئيسي", value: result.title, key: "title" },
                { label: "نبذة مختصرة عن المحتوى", value: result.brief, key: "brief" },
                { label: "العنوان الفرعي", value: result.subtitle, key: "subtitle" },
                { label: "الدعوة لاتخاذ إجراء (CTA)", value: result.cta, key: "cta" },
                ...(result.options && result.options.length ? [{
                  label: "الخيارات الأربعة",
                  value: result.options.map((o, i) => `${i + 1}. ${o}`).join("\n"),
                  key: "options"
                }] : []),
                ...(result.answer ? [{ label: "الإجابة", value: result.answer, key: "answer" }] : []),
                ...(result.explanation ? [{ label: "التفسير", value: result.explanation, key: "explanation" }] : []),
                { label: "البرومبت البصري (Visual Prompt)", value: result.visual_prompt, key: "visual" },
                { label: "الكابشن بالهاشتاجات", value: result.caption, key: "caption" }
              ].map((item) => (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-amber-500">{item.label}</span>
                    <button
                      onClick={() => copyToClipboard(item.value, item.key)}
                      className={`flex items-center gap-1 py-1 px-3 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
                        copiedKeys[item.key]
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : "bg-stone-800/80 text-stone-400 border-stone-700/80 hover:text-amber-500 hover:border-amber-500/30"
                      }`}
                    >
                      {copiedKeys[item.key] ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-stone-950 border border-stone-850 rounded-xl p-3.5 text-stone-200 text-sm leading-relaxed whitespace-pre-wrap select-all font-sans">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions block */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-stone-800">
              <button
                onClick={resetAll}
                className="flex-1 py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 rounded-xl text-sm font-bold cursor-pointer transition-all text-center"
              >
                إعادة تعيين
              </button>
              <button
                onClick={generate}
                className="flex-1 py-3 px-4 bg-stone-800 hover:bg-stone-750 text-amber-500 border border-amber-500/40 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all text-center"
              >
                <RefreshCw className="w-4 h-4" />
                <span>🔄 توليد جديد</span>
              </button>
              <button
                onClick={markDoneAndSaveHistory}
                disabled={done}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-all text-center ${
                  done
                    ? "bg-emerald-500 text-stone-950 cursor-default"
                    : "bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/40"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{done ? "✅ تم بنجاح" : "✅ تم التصميم"}</span>
              </button>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center text-stone-500 text-xs py-8 border-t border-stone-900">
          © 2026 Al_Jabal.FX · وكالة الجبل للتداول
        </footer>
      </div>

      {/* History Dialog/Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl p-5 md:p-6 shadow-2xl mt-10 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-amber-500 flex items-center gap-2">
                  <History className="w-5 h-5" />
                  سجل المحتوى المولّد
                </h3>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="text-stone-400 hover:text-stone-100 text-sm font-bold bg-stone-800 py-1 px-3 rounded-lg border border-stone-700 cursor-pointer"
                >
                  إغلاق ✕
                </button>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    className="w-full bg-stone-950 text-stone-200 border border-stone-800 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:border-amber-500 placeholder-stone-600"
                    placeholder="ابحث في السجل..."
                  />
                </div>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="p-2.5 bg-stone-800 hover:bg-red-950/30 text-stone-400 hover:text-red-400 border border-stone-700 hover:border-red-500/20 rounded-xl transition-all cursor-pointer"
                    title="مسح السجل بالكامل"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="max-h-[350px] overflow-y-auto space-y-2 rounded-xl pr-1">
                {filteredHistory.length === 0 ? (
                  <div className="text-center py-10 text-stone-500 text-xs">لا توجد نتائج محفوظة بعد</div>
                ) : (
                  filteredHistory.map((item, idx) => (
                    <div
                      key={item.ts + "-" + idx}
                      onClick={() => loadHistoryItem(item)}
                      className="bg-stone-950/60 hover:bg-stone-950 border border-stone-850 hover:border-amber-500/30 rounded-xl p-3.5 cursor-pointer transition-all space-y-1 group"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-amber-500 group-hover:text-amber-400">{item.category}</span>
                        <span className="text-stone-500 font-mono">
                          {new Date(item.ts).toLocaleString("ar-EG", {
                            dateStyle: "short",
                            timeStyle: "short"
                          })}
                        </span>
                      </div>
                      <h4 className="text-stone-200 font-extrabold text-sm">{item.title}</h4>
                      <p className="text-stone-400 text-xs line-clamp-1">{item.topic}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
