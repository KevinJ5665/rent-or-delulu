import React from 'react';

interface LegalPageProps {
  page: 'terms' | 'privacy';
  onBack: () => void;
}

export const LegalPages: React.FC<LegalPageProps> = ({ page, onBack }) => {
  return (
    <article className="max-w-3xl mx-auto w-full rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-rule dark:border-forest-rule pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-pine dark:text-pine-light">
            Legal information
          </span>
          <h2 className="font-display text-3xl font-semibold text-ink-primary dark:text-forest-ink mt-0.5">
            {page === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
          </h2>
          <p className="text-xs text-ink-muted dark:text-forest-muted mt-1">
            Last updated: December 23, 2026
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3.5 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-xs font-semibold text-ink-primary dark:text-forest-ink hover:bg-stone-well dark:hover:bg-forest-well transition-colors"
        >
          Return to game
        </button>
      </div>

      {page === 'terms' ? (
        <div className="space-y-5 text-sm leading-relaxed text-ink-secondary dark:text-forest-secondary">
          <div className="rounded border border-verdict-midText/30 bg-verdict-midBg dark:bg-verdict-midDarkBg p-3.5 text-xs text-verdict-midText dark:text-verdict-midDarkText">
            <strong>Owner review notice:</strong> Operator legal name, contact email, and governing jurisdiction below are marked as placeholders and should be filled in and reviewed by qualified legal counsel before commercial use.
          </div>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              1. About this service
            </h3>
            <p>
              Rent or Delulu is a free browser-based geography and housing-cost guessing game operated by [Insert Operator Name / Legal Entity, Legal Review Needed]. By accessing or playing this site, you agree to these terms.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              2. Informational and entertainment purpose only
            </h3>
            <p>
              All monthly rent figures, salary anchors, currency conversions, and neighbourhood descriptions are curated estimates compiled for entertainment and general awareness. They are not live brokerage offers, appraisals, financial advice, or real estate listings available for lease. Property photographs are representative imagery of similar areas and housing types.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              3. Community rent submissions
            </h3>
            <p>
              If you submit a neighbourhood rent tip through the "Submit rent" form, you confirm that your submission does not contain personal contact details, private street numbers, copyrighted third-party photos, or defamatory claims. You grant Rent or Delulu a non-exclusive, royalty-free right to edit and incorporate anonymised rent data into future game rounds.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              4. Acceptable use
            </h3>
            <p>
              You agree not to disrupt the service, flood API endpoints with automated traffic, or attempt unauthorised access to the underlying Cloudflare Pages or D1 infrastructure.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              5. Disclaimer and limitation of liability
            </h3>
            <p>
              The service is provided "as is" without warranties of availability or market-price accuracy. To the maximum extent permitted under applicable law, the operator is not liable for decisions made in reliance on game figures. [Governing law and dispute venue: Legal Review Needed.]
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              6. Contact
            </h3>
            <p>
              Questions regarding these terms or takedown requests may be sent to: [Insert Contact Email Address].
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-5 text-sm leading-relaxed text-ink-secondary dark:text-forest-secondary">
          <div className="rounded border border-verdict-midText/30 bg-verdict-midBg dark:bg-verdict-midDarkBg p-3.5 text-xs text-verdict-midText dark:text-verdict-midDarkText">
            <strong>Owner review notice:</strong> This policy reflects the exact technical behaviour of the current codebase. Add your contact email and have a lawyer review compliance under India's DPDP Act, UK/EU GDPR, and US state privacy laws if you add ads or user accounts later.
          </div>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              1. Information we do not collect
            </h3>
            <p>
              Rent or Delulu requires no account registration, login, name, email address, phone number, or payment details to play. We do not run third-party advertising trackers or sell personal profiles.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              2. Data stored locally on your device
            </h3>
            <p>
              To preserve your experience between visits, the app stores four small keys in your browser's localStorage: your Day/Night theme choice (<code>rod_theme</code>), preferred reference currency (<code>rod_ref_currency</code>), today's daily round progress (<code>rod_daily_progress_v1</code>), and your daily streak count (<code>rod_streak_v1</code>). You can clear these anytime in your browser settings.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              3. Anonymous gameplay aggregates and voluntary submissions
            </h3>
            <p>
              When you finish a round, the browser sends your numeric rent estimate and error band to our Cloudflare D1 database to calculate aggregate play counts and mean guesses. No user identifier or IP address is stored in the gameplay tables. If you voluntarily use the "Submit rent" form, the country, city, neighbourhood, rent figure, specs, and notes you enter are stored in Cloudflare D1 for editorial review.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              4. Third-party infrastructure and assets
            </h3>
            <p>
              This website is hosted on Cloudflare Pages and uses Cloudflare D1 for aggregate score storage. Cloudflare processes standard technical connection data (such as IP address and request headers) to deliver content and mitigate abuse. Representative property photographs are loaded from Unsplash (<code>images.unsplash.com</code>), and typefaces are loaded from Google Fonts (<code>fonts.googleapis.com</code>). If Cloudflare Web Analytics is enabled by the site owner, it collects cookieless, aggregated traffic metrics.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-semibold text-base text-ink-primary dark:text-forest-ink">
              5. Your rights and contact
            </h3>
            <p>
              Because gameplay aggregates are anonymous and local progress stays on your own device, we cannot link gameplay stats back to an individual. If you submitted a rent entry that accidentally included personal data and wish to have it removed, contact [Insert Privacy Contact Email Address]. [Legal Review Needed for specific regional statutory disclosures.]
            </p>
          </section>
        </div>
      )}
    </article>
  );
};
