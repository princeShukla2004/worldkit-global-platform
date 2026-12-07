export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ja' | 'ar';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  locale: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', locale: 'en-US', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', locale: 'es-ES', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', locale: 'fr-FR', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', locale: 'de-DE', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', locale: 'hi-IN', dir: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', locale: 'ja-JP', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', locale: 'ar-SA', dir: 'rtl' },
];

export const TRANSLATIONS: Record<
  SupportedLanguage,
  {
    navHome: string;
    navTools: string;
    navWorld: string;
    navAI: string;
    navResources: string;
    navPricing: string;
    navAbout: string;
    signIn: string;
    heroBadge: string;
    heroTitle: string;
    heroDesc: string;
    searchPlaceholder: string;
    quickWeather: string;
    quickCurrency: string;
    quickClock: string;
    quickTranslate: string;
    quickAI: string;
    exploreToolsCta: string;
    openAssistantCta: string;
  }
> = {
  en: {
    navHome: 'Home',
    navTools: 'Tools',
    navWorld: 'World Info',
    navAI: 'AI Assistant',
    navResources: 'Resources',
    navPricing: 'Free Stack',
    navAbout: 'About',
    signIn: 'Sign In',
    heroBadge: 'Your Global Digital Companion',
    heroTitle: 'One World. One Platform.',
    heroDesc:
      'Explore powerful digital tools, real-time information, and intelligent AI assistance — all in one place, for everyone, everywhere.',
    searchPlaceholder: 'Search tools, information or anything you need...',
    quickWeather: 'Weather',
    quickCurrency: 'Currency',
    quickClock: 'World Clock',
    quickTranslate: 'Translate',
    quickAI: 'AI Assistant',
    exploreToolsCta: 'Explore 35+ Tools',
    openAssistantCta: 'Open AI Assistant',
  },
  es: {
    navHome: 'Inicio',
    navTools: 'Herramientas',
    navWorld: 'Mundo',
    navAI: 'Asistente IA',
    navResources: 'Recursos',
    navPricing: 'Plan Gratuito',
    navAbout: 'Acerca de',
    signIn: 'Iniciar sesión',
    heroBadge: 'Tu Compañero Digital Global',
    heroTitle: 'Un Mundo. Una Plataforma.',
    heroDesc:
      'Explora herramientas digitales, información en tiempo real y asistencia inteligente con IA en un solo lugar, para todos en cualquier parte.',
    searchPlaceholder: 'Busca herramientas, información o lo que necesites...',
    quickWeather: 'Clima',
    quickCurrency: 'Divisas',
    quickClock: 'Reloj Mundial',
    quickTranslate: 'Traducir',
    quickAI: 'Asistente IA',
    exploreToolsCta: 'Explorar 35+ Herramientas',
    openAssistantCta: 'Abrir Asistente IA',
  },
  fr: {
    navHome: 'Accueil',
    navTools: 'Outils',
    navWorld: 'Info Monde',
    navAI: 'Assistant IA',
    navResources: 'Ressources',
    navPricing: 'Offre Gratuite',
    navAbout: 'À propos',
    signIn: 'Connexion',
    heroBadge: 'Votre Compagnon Numérique Mondial',
    heroTitle: 'Un Monde. Une Plateforme.',
    heroDesc:
      'Accédez à des outils pratiques, des données mondiales en temps réel et un assistant IA intelligent au même endroit, partout dans le monde.',
    searchPlaceholder: 'Rechercher des outils, des infos ou tout ce dont vous avez besoin...',
    quickWeather: 'Météo',
    quickCurrency: 'Devises',
    quickClock: 'Horloge Mondiale',
    quickTranslate: 'Traduire',
    quickAI: 'Assistant IA',
    exploreToolsCta: 'Explorer 35+ Outils',
    openAssistantCta: 'Ouvrir Assistant IA',
  },
  de: {
    navHome: 'Start',
    navTools: 'Werkzeuge',
    navWorld: 'Welt-Daten',
    navAI: 'KI-Assistent',
    navResources: 'Wissen',
    navPricing: 'Kostenlos',
    navAbout: 'Über uns',
    signIn: 'Anmelden',
    heroBadge: 'Ihr Globaler Digitaler Begleiter',
    heroTitle: 'Eine Welt. Eine Plattform.',
    heroDesc:
      'Entdecken Sie leistungsstarke digitale Werkzeuge, Echtzeit-Weltinformationen und intelligente KI-Unterstützung an einem Ort.',
    searchPlaceholder: 'Tools, Weltinformationen oder Hilfe suchen...',
    quickWeather: 'Wetter',
    quickCurrency: 'Währung',
    quickClock: 'Weltuhr',
    quickTranslate: 'Übersetzen',
    quickAI: 'KI-Assistent',
    exploreToolsCta: '35+ Werkzeuge öffnen',
    openAssistantCta: 'KI-Assistent starten',
  },
  hi: {
    navHome: 'होम',
    navTools: 'उपकरण',
    navWorld: 'विश्व जानकारी',
    navAI: 'AI सहायक',
    navResources: 'संसाधन',
    navPricing: 'निःशुल्क स्टैक',
    navAbout: 'परिचय',
    signIn: 'साइन इन',
    heroBadge: 'आपका वैश्विक डिजिटल साथी',
    heroTitle: 'एक दुनिया। एक मंच।',
    heroDesc:
      'शक्तिशाली डिजिटल उपकरण, लाइव वैश्विक जानकारी और बुद्धिमान AI सहायता — सब कुछ एक ही स्थान पर, हर किसी के लिए।',
    searchPlaceholder: 'उपकरण, जानकारी या जो आपको चाहिए वह खोजें...',
    quickWeather: 'मौसम',
    quickCurrency: 'मुद्रा',
    quickClock: 'विश्व घड़ी',
    quickTranslate: 'अनुवाद',
    quickAI: 'AI सहायक',
    exploreToolsCta: '35+ उपकरण देखें',
    openAssistantCta: 'AI सहायक खोलें',
  },
  ja: {
    navHome: 'ホーム',
    navTools: 'ツール',
    navWorld: '世界情報',
    navAI: 'AIアシスタント',
    navResources: 'リソース',
    navPricing: '無料プラン',
    navAbout: '概要',
    signIn: 'ログイン',
    heroBadge: 'グローバルデジタルコンパニオン',
    heroTitle: 'ひとつの世界。ひとつのプラットフォーム。',
    heroDesc:
      '実用的なデジタルツール、リアルタイムの世界情報、インテリジェントなAI支援をひとつの場所で提供します。',
    searchPlaceholder: 'ツール、世界情報、必要なものを検索...',
    quickWeather: '天気',
    quickCurrency: '通貨',
    quickClock: '世界時計',
    quickTranslate: '翻訳',
    quickAI: 'AIアシスタント',
    exploreToolsCta: '35+ツールを見る',
    openAssistantCta: 'AIアシスタントを開く',
  },
  ar: {
    navHome: 'الرئيسية',
    navTools: 'الأدوات',
    navWorld: 'معلومات العالم',
    navAI: 'مساعد الذكاء',
    navResources: 'المصادر',
    navPricing: 'الباقة المجانية',
    navAbout: 'عن المنصة',
    signIn: 'تسجيل الدخول',
    heroBadge: 'رفيقك الرقمي العالمي',
    heroTitle: 'عالم واحد. منصة واحدة.',
    heroDesc:
      'استكشف أدوات رقمية قوية ومعلومات عالمية فورية ومساعدة ذكية بالذكاء الاصطناعي — في مكان واحد للجميع في كل مكان.',
    searchPlaceholder: 'ابحث عن الأدوات أو المعلومات أو أي شيء تحتاجه...',
    quickWeather: 'الطقس',
    quickCurrency: 'العملات',
    quickClock: 'الساعة العالمية',
    quickTranslate: 'ترجمة',
    quickAI: 'مساعد الذكاء',
    exploreToolsCta: 'استكشف 35+ أداة',
    openAssistantCta: 'افتح المساعد الذكي',
  },
};

export function getLocaleCode(lang: SupportedLanguage): string {
  return LANGUAGES.find((l) => l.code === lang)?.locale || 'en-US';
}

export function formatLocaleDate(isoOrDate: string | Date, lang: SupportedLanguage): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat(getLocaleCode(lang), {
    dateStyle: 'medium',
  }).format(d);
}

export function formatLocaleDateTime(isoOrDate: string | Date, lang: SupportedLanguage): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat(getLocaleCode(lang), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function formatLocaleNumber(num: number, lang: SupportedLanguage, maxFrac = 2): string {
  return new Intl.NumberFormat(getLocaleCode(lang), {
    maximumFractionDigits: maxFrac,
  }).format(num);
}

export function formatLocaleCurrency(
  amount: number,
  currencyCode: string,
  lang: SupportedLanguage,
): string {
  try {
    return new Intl.NumberFormat(getLocaleCode(lang), {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 4,
    }).format(amount);
  } catch {
    return `${formatLocaleNumber(amount, lang, 4)} ${currencyCode}`;
  }
}
