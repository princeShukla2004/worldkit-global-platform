import {
  AgeCalculatorTool,
  CalendarTool,
  CountdownTimerTool,
  DateCalculatorTool,
  MeetingPlannerTool,
  TimezoneConverterTool,
  WorldClockTool,
} from './TimeDateTools';
import {
  CurrencyConverterTool,
  DataStorageConverterTool,
  LengthConverterTool,
  SpeedConverterTool,
  TemperatureConverterTool,
  TimeUnitConverterTool,
  WeightConverterTool,
} from './CurrencyUnitTools';
import {
  BasicCalculatorTool,
  CompoundInterestCalculatorTool,
  DiscountCalculatorTool,
  LoanEmiCalculatorTool,
  PercentageCalculatorTool,
  ScientificCalculatorTool,
  TipCalculatorTool,
} from './CalculatorTools';
import {
  CharacterCounterTool,
  JsonFormatterTool,
  PasswordGeneratorTool,
  QrCodeGeneratorTool,
  RemoveDuplicateLinesTool,
  TextCaseConverterTool,
  TextCompareTool,
  UrlEncoderDecoderTool,
  WordCounterTool,
} from './TextProductivityTools';
import {
  ImageCompressorTool,
  ImageToPdfTool,
  PdfMergerTool,
  PdfSplitterTool,
  PdfToImageTool,
} from './DocumentTools';

export function ToolRenderer({ slug }: { slug: string }) {
  switch (slug) {
    case 'world-clock':
      return <WorldClockTool />;
    case 'timezone-converter':
      return <TimezoneConverterTool />;
    case 'meeting-planner':
      return <MeetingPlannerTool />;
    case 'date-calculator':
      return <DateCalculatorTool />;
    case 'age-calculator':
      return <AgeCalculatorTool />;
    case 'countdown-timer':
      return <CountdownTimerTool />;
    case 'calendar':
      return <CalendarTool />;
    case 'currency-converter':
      return <CurrencyConverterTool />;
    case 'length-converter':
      return <LengthConverterTool />;
    case 'weight-converter':
      return <WeightConverterTool />;
    case 'temperature-converter':
      return <TemperatureConverterTool />;
    case 'speed-converter':
      return <SpeedConverterTool />;
    case 'data-storage-converter':
      return <DataStorageConverterTool />;
    case 'time-unit-converter':
      return <TimeUnitConverterTool />;
    case 'basic-calculator':
      return <BasicCalculatorTool />;
    case 'scientific-calculator':
      return <ScientificCalculatorTool />;
    case 'percentage-calculator':
      return <PercentageCalculatorTool />;
    case 'discount-calculator':
      return <DiscountCalculatorTool />;
    case 'tip-calculator':
      return <TipCalculatorTool />;
    case 'loan-emi-calculator':
      return <LoanEmiCalculatorTool />;
    case 'compound-interest-calculator':
      return <CompoundInterestCalculatorTool />;
    case 'word-counter':
      return <WordCounterTool />;
    case 'character-counter':
      return <CharacterCounterTool />;
    case 'text-case-converter':
      return <TextCaseConverterTool />;
    case 'remove-duplicate-lines':
      return <RemoveDuplicateLinesTool />;
    case 'text-compare':
      return <TextCompareTool />;
    case 'password-generator':
      return <PasswordGeneratorTool />;
    case 'qr-code-generator':
      return <QrCodeGeneratorTool />;
    case 'json-formatter':
      return <JsonFormatterTool />;
    case 'url-encoder-decoder':
      return <UrlEncoderDecoderTool />;
    case 'pdf-merger':
      return <PdfMergerTool />;
    case 'pdf-splitter':
      return <PdfSplitterTool />;
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'image-compressor':
      return <ImageCompressorTool />;
    default:
      return <p className="text-sm text-slate-500">Select a tool from the directory.</p>;
  }
}
