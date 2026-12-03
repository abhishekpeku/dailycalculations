import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { setRequestLocale } from 'next-intl/server';
import BreakdownCalculator from '@/components/BreakdownCalculator';
import AgeCalculator from '@/components/AgeCalculator';
import CurrencyConverter from '@/components/CurrencyConverter';
import TextToolsCalculator from '@/components/TextToolsCalculator';
import PomodoroTimer from '@/components/PomodoroTimer';
import TimeZonePlanner from '@/components/TimeZonePlanner';
import ScientificCalculator from '@/components/ScientificCalculator';
import FlamesCalculator from '@/components/FlamesCalculator';
import IbanCalculator from '@/components/IbanCalculator';
import PasswordStrengthChecker from '@/components/PasswordStrengthChecker';
import FaqSection from '@/components/FaqSection';
import Breadcrumb from '@/components/Breadcrumb';
import FormulaSection from '@/components/FormulaSection';
import WorkedExampleSection from '@/components/WorkedExampleSection';
import WatchOutSection from '@/components/WatchOutSection';
import RelatedCalculators from '@/components/RelatedCalculators';
import SolverCalculator from '@/components/SolverCalculator';
import ConceptSection from '@/components/ConceptSection';
import CommonValuesSection from '@/components/CommonValuesSection';
import ReferenceTableSection from '@/components/ReferenceTableSection';
import ReferencesSection from '@/components/ReferencesSection';
import TableOfContents from '@/components/TableOfContents';
import IconTile from '@/components/IconTile';
import SectionHeading from '@/components/SectionHeading';
import HowItWorksCard from '@/components/HowItWorksCard';
import { CARD, categoryTheme } from '@/lib/categoryTheme';
import { calculators, categories, findCalculator } from '@/data/calculators';
import { buildAliasSentence, buildBreadcrumbs, buildCalculatorMetadata, buildHowToSteps, buildPageJsonLd, buildRelatedLinks } from '@/lib/seo';
import { buildFlow, describeFlow } from '@/lib/howItWorks';
import { routing } from '@/i18n/routing';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return calculators.map((calculator) => ({ locale: routing.defaultLocale, slug: calculator.id }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  return buildCalculatorMetadata(resolvedParams.slug);
}

export default async function CalculatorPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const calculator = findCalculator(slug);
  if (!calculator) notFound();

  const { content, solver } = calculator;
  const jsonLd = buildPageJsonLd(slug);
  const t = await getTranslations({ locale, namespace: 'calculator' });

  const breadcrumbs = buildBreadcrumbs(slug);
  const howToSteps = buildHowToSteps(slug);
  const aliasSentence = buildAliasSentence(slug);
  const relatedLinks = buildRelatedLinks(slug);
  const faqTitle = `${calculator.title} FAQ`;

  // The table of contents only appears on v2 pages — the ones with a concept section.
  const tocItems = content?.concept
    ? [
        { id: 'concept', label: content.concept.title },
        { id: 'how-to-use', label: t('howToUse') },
        { id: 'formula', label: t('formulaTitle') },
        { id: 'worked-example', label: t('workedExampleTitle') },
        ...(content.commonValues ? [{ id: 'common-values', label: content.commonValues.title }] : []),
        ...(content.referenceTable ? [{ id: 'reference-table', label: content.referenceTable.title }] : []),
        ...(content.watchOut.length > 0 ? [{ id: 'watch-out', label: t('watchOutTitle') }] : []),
        { id: 'faq', label: t('faqTocLabel') },
        ...(content.references?.length ? [{ id: 'references', label: t('referencesTitle') }] : [])
      ]
    : null;
  const reviewedDate = content?.lastReviewed
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(content.lastReviewed))
    : null;

  // The "How it works" diagram, derived from the calculator's own solver/breakdown data — see
  // lib/howItWorks.ts. `null` for the handful of custom-component widgets (currency converter, etc.).
  const flow = buildFlow(calculator);
  const aliases = calculator.aliases.slice(0, 4); // same slice buildAliasSentence uses
  const moreInputsLabel = flow && flow.inputs.length > 5 ? t('moreInputs', { count: flow.inputs.length - 4 }) : null;
  const diagramSummary = flow ? t('diagramSummary', describeFlow(flow)) : null;
  const sourceCount = content?.references?.length ?? 0;
  const trust = [
    { text: t('byline') },
    ...(reviewedDate ? [{ icon: 'check' as const, text: t('reviewed', { date: reviewedDate }) }] : []),
    ...(sourceCount > 0 ? [{ icon: 'book' as const, text: t('sources', { count: sourceCount }), href: '#references' }] : [])
  ];

  // The hand-built (type C) widgets render as one box, not the inputs/result split — "How it
  // works"/contents go in a plain row below them (see the tocItems render below), not into the
  // belowInputs/belowResult slots SolverCalculator/BreakdownCalculator accept.
  const isCustomWidget = ['age-calculator', 'currency-converter', 'character-counter', 'hashtag-counter', 'word-counter-calculator', 'syllable-counter-calculator', 'pomodoro-timer', 'timezone-meeting-planner', 'scientific-calculator', 'love-calculator', 'iban-calculator', 'password-strength-checker'].includes(slug);

  const howItWorksCard = (
    <HowItWorksCard
      category={calculator.category}
      flow={flow}
      description={calculator.description}
      aliases={aliases}
      diagramSummary={diagramSummary}
      howItWorksLabel={t('howItWorksLabel')}
      orSolveAnyLabel={t('orSolveAnyField')}
      moreInputsLabel={moreInputsLabel}
      alsoCalledLabel={t('alsoCalledLabel')}
      trust={trust}
    />
  );
  const tableOfContents = tocItems ? <TableOfContents title={t('contentsTitle')} items={tocItems} /> : null;

  // Split widgets (Solver/Breakdown) get "How it works"/contents passed straight into their own
  // independent-height columns — directly under the calculator and under the result respectively
  // — rather than a separate row pinned to start below whichever column is taller.
  const widget = solver ? (
    <SolverCalculator calculatorId={calculator.id} belowInputs={tocItems ? howItWorksCard : undefined} belowResult={tocItems ? tableOfContents : undefined} />
  ) : slug === 'age-calculator' ? <AgeCalculator /> :
    slug === 'currency-converter' ? <CurrencyConverter /> :
    slug === 'character-counter' ? <TextToolsCalculator mode="character" /> :
    slug === 'hashtag-counter' ? <TextToolsCalculator mode="hashtag" /> :
    slug === 'word-counter-calculator' ? <TextToolsCalculator mode="word" /> :
    slug === 'syllable-counter-calculator' ? <TextToolsCalculator mode="syllable" /> :
    slug === 'pomodoro-timer' ? <PomodoroTimer /> :
    slug === 'timezone-meeting-planner' ? <TimeZonePlanner /> :
    slug === 'scientific-calculator' ? <ScientificCalculator /> :
    slug === 'love-calculator' ? <FlamesCalculator /> :
    slug === 'iban-calculator' ? <IbanCalculator /> :
    slug === 'password-strength-checker' ? <PasswordStrengthChecker /> :
    <BreakdownCalculator calculatorId={calculator.id} belowInputs={tocItems ? howItWorksCard : undefined} belowResult={tocItems ? tableOfContents : undefined} />;
  const categoryTitle = categories.find((category) => category.id === calculator.category)?.title ?? '';
  const related = (
    <RelatedCalculators
      title={t('relatedTitle')}
      items={relatedLinks}
      allLabel={t('relatedAll', { category: categoryTitle.toLowerCase() })}
      allHref={`/categories/${calculator.category}`}
    />
  );
  const example = <p className="text-sm text-slate-500 dark:text-slate-400">Example: {calculator.example}</p>;

  const intro = (
    <>
      {aliasSentence ? (
        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">{aliasSentence}</p>
      ) : null}
      <p className="text-base leading-7 text-slate-700 dark:text-slate-300">{calculator.description}</p>
      {reviewedDate ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t('byline')} · <time dateTime={content?.lastReviewed}>{t('lastReviewed', { date: reviewedDate })}</time>
        </p>
      ) : null}
    </>
  );

  return (
    <div className={`mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 ${tocItems ? 'max-w-6xl' : 'max-w-5xl'}`}>
      <div className="space-y-8">
        {/* Deliberately not a card: the hero is compressed so the widget stays above the fold. */}
        <header className="space-y-2">
          <Breadcrumb items={breadcrumbs} />
          <div className="flex items-center gap-3">
            <IconTile icon={categoryTheme(calculator.category).icon} color={categoryTheme(calculator.category).color} size="md" />
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">{calculator.title}</h1>
          </div>
          {tocItems ? null : <div className="max-w-3xl space-y-3">{intro}</div>}
        </header>

        {tocItems ? (
          // v2 pages: SolverCalculator/BreakdownCalculator already render "How it works"/contents
          // inside their own belowInputs/belowResult slots — directly under the calculator and
          // under the result, each column free to be a different height (see WIDGET_SPLIT and the
          // belowInputs/belowResult props in CalculatorWidget.tsx / SolverCalculator.tsx /
          // BreakdownCalculator.tsx). The hand-built (type C) widgets render as one box with no
          // such slots, so only for those does this still render an explicit row below.
          <div>
            {widget}
            {isCustomWidget ? (
              <div className={`mt-3 grid grid-cols-1 gap-6 print:hidden ${slug === 'age-calculator' ? 'lg:grid-cols-1' : 'lg:grid-cols-2'}`}>
                {slug === 'age-calculator' ? null : howItWorksCard}
                {tableOfContents}
              </div>
            ) : null}
          </div>
        ) : (
          widget
        )}

        {/* Print shows only the header above and the widget (inputs/result) — everything below
            is long-form content a printed result doesn't need. */}
        <div className="space-y-8 print:hidden">
          {example}
          {related}

          {content?.concept ? <ConceptSection concept={content.concept} /> : null}

          <section id="how-to-use" className={CARD}>
            <SectionHeading section="how-to-use" title={t('howToUse')} />
            <div className="mt-5 space-y-5 text-base leading-7 text-slate-600 dark:text-slate-300">
              <p>{content ? content.howTo.intro : t('howToUseDesc1')}</p>
              <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-slate-50 dark:divide-slate-800 dark:bg-slate-950/60">
                {howToSteps.map((step, index) => (
                  <li key={step.name} className="flex gap-4 px-4 py-3.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#28A745] text-xs font-bold text-white">{index + 1}</span>
                    <p className="text-sm leading-6">
                      <span className="font-semibold text-slate-900 dark:text-white">{step.name}.</span>{' '}
                      {step.text}
                    </p>
                  </li>
                ))}
              </ol>
              <p>{content ? content.howTo.outro ?? t('howToUseDesc2') : t('howToUseDesc2')}</p>
            </div>
          </section>

          {content ? <FormulaSection title={t('formulaTitle')} formula={content.formula} /> : null}
          {content ? <WorkedExampleSection title={t('workedExampleTitle')} example={content.workedExample} /> : null}
          {content?.commonValues ? <CommonValuesSection title={content.commonValues.title} commonValues={content.commonValues} /> : null}
          {content?.referenceTable ? <ReferenceTableSection title={content.referenceTable.title} referenceTable={content.referenceTable} /> : null}
          {content ? <WatchOutSection title={t('watchOutTitle')} items={content.watchOut} /> : null}

          <FaqSection
            title={faqTitle}
            description={`Common questions about using the ${calculator.title.toLowerCase()} and understanding the results.`}
            items={calculator.seo.faq}
          />

          {content?.references ? <ReferencesSection title={t('referencesTitle')} references={content.references} /> : null}
        </div>

      </div>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}
    </div>
  );
}
