export type ToolCategoryId = 'time' | 'currency' | 'calculators' | 'text' | 'pdf';

export interface ToolDefinition {
  slug: string;
  name: string;
  category: ToolCategoryId;
  categoryLabel: string;
  description: string;
  popular?: boolean;
}

export const TOOL_CATEGORIES: Array<{
  id: ToolCategoryId;
  route: string;
  label: string;
  description: string;
}> = [
  {
    id: 'time',
    route: '/tools/time',
    label: 'Time & Date',
    description: 'World clocks, IANA timezone conversions, meeting planners, timers, and calendars.',
  },
  {
    id: 'currency',
    route: '/tools/currency',
    label: 'Currency & Converters',
    description: 'Live global exchange rates and high-precision engineering unit converters.',
  },
  {
    id: 'calculators',
    route: '/tools/calculators',
    label: 'Calculators',
    description: 'Scientific math, percentages, discounts, loan EMIs, and compound interest.',
  },
  {
    id: 'text',
    route: '/tools/text',
    label: 'Text & Productivity',
    description: 'Counters, text diffs, QR code generation, JSON formatting, and password security.',
  },
  {
    id: 'pdf',
    route: '/tools/pdf',
    label: 'Document & Image Tools',
    description: 'Private, in-browser PDF merging, splitting, image conversion, and compression.',
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  // Category A: Time & Date (7)
  {
    slug: 'world-clock',
    name: 'World Clock',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Track real-time local clocks across global cities with automatic IANA DST handling.',
    popular: true,
  },
  {
    slug: 'timezone-converter',
    name: 'Time Zone Converter',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Convert any specific date and time accurately between any two world timezones.',
  },
  {
    slug: 'meeting-planner',
    name: 'Meeting Time Planner',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Find overlapping working hours across up to five international team locations.',
  },
  {
    slug: 'date-calculator',
    name: 'Date Calculator',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Calculate exact day counts between dates or add and subtract days cleanly.',
  },
  {
    slug: 'age-calculator',
    name: 'Age Calculator',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Compute exact chronological age in years, months, days, and next birthday countdown.',
  },
  {
    slug: 'countdown-timer',
    name: 'Countdown Timer',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Run precision duration countdowns or target-date timers with optional audio alert.',
  },
  {
    slug: 'calendar',
    name: 'Global Calendar',
    category: 'time',
    categoryLabel: 'Time & Date',
    description: 'Browse any month and year with ISO week numbers and locale-aware formatting.',
  },

  // Category B: Currency & Converters (7)
  {
    slug: 'currency-converter',
    name: 'Currency Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert 150+ world currencies using live synchronized exchange feeds.',
    popular: true,
  },
  {
    slug: 'length-converter',
    name: 'Length Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert metric, imperial, and nautical distances instantly.',
  },
  {
    slug: 'weight-converter',
    name: 'Weight Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert milligrams, grams, kilograms, metric tons, ounces, pounds, and stones.',
  },
  {
    slug: 'temperature-converter',
    name: 'Temperature Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert Celsius, Fahrenheit, Kelvin, and Rankine scales accurately.',
  },
  {
    slug: 'speed-converter',
    name: 'Speed Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert m/s, km/h, mph, knots, and Mach velocity units.',
  },
  {
    slug: 'data-storage-converter',
    name: 'Data Storage Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert decimal (KB, MB, GB, TB) and binary (KiB, MiB, GiB) storage sizes.',
  },
  {
    slug: 'time-unit-converter',
    name: 'Time Unit Converter',
    category: 'currency',
    categoryLabel: 'Currency & Converters',
    description: 'Convert milliseconds, seconds, minutes, hours, days, weeks, and years.',
  },

  // Category C: Calculators (7)
  {
    slug: 'basic-calculator',
    name: 'Basic Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Fast everyday arithmetic calculator with keyboard input and calculation history.',
  },
  {
    slug: 'scientific-calculator',
    name: 'Scientific Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Trigonometry, logarithms, exponents, factorials, and DEG/RAD mode.',
    popular: true,
  },
  {
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Compute percentage of values, ratios, and percentage increases or decreases.',
  },
  {
    slug: 'discount-calculator',
    name: 'Discount Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Calculate markdown savings, optional sales tax, and final checkout price.',
  },
  {
    slug: 'tip-calculator',
    name: 'Tip Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Calculate gratuity percentages and split bills evenly across any group size.',
  },
  {
    slug: 'loan-emi-calculator',
    name: 'Loan EMI Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Calculate monthly loan installments, total interest cost, and yearly payoff.',
    popular: true,
  },
  {
    slug: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Project investment compounding with recurring contributions and yearly schedules.',
  },

  // Category D: Text & Productivity (9)
  {
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Count words, sentences, paragraphs, reading time, and top terms in real time.',
  },
  {
    slug: 'character-counter',
    name: 'Character Counter',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Measure characters with/without spaces, UTF-8 byte sizes, and line counts.',
  },
  {
    slug: 'text-case-converter',
    name: 'Text Case Converter',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Transform text between Title, Sentence, camelCase, snake_case, and kebab-case.',
  },
  {
    slug: 'remove-duplicate-lines',
    name: 'Remove Duplicate Lines',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Clean lists by stripping repeated lines with optional sorting and trimming.',
  },
  {
    slug: 'text-compare',
    name: 'Text Compare Tool',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Inspect line-by-line additions and removals between two versions of text.',
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Generate cryptographically random high-entropy passwords in your browser.',
    popular: true,
  },
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Create crisp scannable QR codes with custom colors and PNG/SVG downloads.',
    popular: true,
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Validate, pretty-print, and minify JSON payloads with clear syntax diagnostics.',
  },
  {
    slug: 'url-encoder-decoder',
    name: 'URL Encoder / Decoder',
    category: 'text',
    categoryLabel: 'Text & Productivity',
    description: 'Encode, decode, and inspect URL parameters cleanly.',
  },

  // Category E: Document & Image Tools (5)
  {
    slug: 'pdf-merger',
    name: 'PDF Merger',
    category: 'pdf',
    categoryLabel: 'Document & Image Tools',
    description: 'Combine and reorder multiple PDF files privately in your browser.',
    popular: true,
  },
  {
    slug: 'pdf-splitter',
    name: 'PDF Splitter',
    category: 'pdf',
    categoryLabel: 'Document & Image Tools',
    description: 'Extract specific page ranges or split every page into a ZIP archive.',
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    category: 'pdf',
    categoryLabel: 'Document & Image Tools',
    description: 'Convert PNG and JPEG images into a clean A4, Letter, or custom PDF.',
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to Image',
    category: 'pdf',
    categoryLabel: 'Document & Image Tools',
    description: 'Render PDF pages into high-resolution PNG images locally with ZIP export.',
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    category: 'pdf',
    categoryLabel: 'Document & Image Tools',
    description: 'Compress and resize JPEG, WebP, or PNG images locally with size comparison.',
    popular: true,
  },
];
