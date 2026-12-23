import React, { useState } from 'react';
import { postCommunitySubmission } from '../utils/api';
import { CloseMark } from './Icons';

interface SubmitModalProps {
  open: boolean;
  onClose: () => void;
}

export const SubmitModal: React.FC<SubmitModalProps> = ({ open, onClose }) => {
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [specs, setSpecs] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rentNum = Number(monthlyRent);
    if (!country.trim() || !city.trim() || !neighborhood.trim() || !Number.isFinite(rentNum) || rentNum <= 0) {
      setFeedback({ ok: false, message: 'Complete Country, City, Neighbourhood, and Monthly Rent.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    const res = await postCommunitySubmission({
      country,
      city,
      neighborhood,
      currency,
      monthlyRent: rentNum,
      specs: specs || '1BR Apartment',
      notes
    });
    setSubmitting(false);
    setFeedback(res);
    if (res.ok) {
      setCountry('');
      setCity('');
      setNeighborhood('');
      setMonthlyRent('');
      setSpecs('');
      setNotes('');
    }
  };

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 bg-ink-primary/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-md border-2 border-stone-strong dark:border-forest-strong bg-stone-surface dark:bg-forest-surface p-6 my-auto">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink-primary dark:text-forest-ink">
              Submit a local rent
            </h2>
            <p className="text-xs text-ink-muted dark:text-forest-muted mt-0.5">
              Share a real rental price from your city for review in future daily sets. Do not include personal addresses or landlord names.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className="p-1.5 rounded text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink"
          >
            <CloseMark className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="sub-country" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
                Country *
              </label>
              <input
                id="sub-country"
                type="text"
                required
                placeholder="India, UK, Brazil"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm text-ink-primary dark:text-forest-ink"
              />
            </div>
            <div>
              <label htmlFor="sub-city" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
                City *
              </label>
              <input
                id="sub-city"
                type="text"
                required
                placeholder="Mumbai, London"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm text-ink-primary dark:text-forest-ink"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sub-hood" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
              Neighbourhood *
            </label>
            <input
              id="sub-hood"
              type="text"
              required
              placeholder="Bandra West, Shoreditch, Williamsburg"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm text-ink-primary dark:text-forest-ink"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="sub-curr" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
                Currency
              </label>
              <input
                id="sub-curr"
                type="text"
                maxLength={5}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm font-semibold uppercase text-ink-primary dark:text-forest-ink"
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="sub-rent" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
                Monthly rent *
              </label>
              <input
                id="sub-rent"
                type="number"
                required
                min={1}
                placeholder="95000"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm tabular-nums text-ink-primary dark:text-forest-ink"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sub-specs" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
              Layout &amp; size
            </label>
            <input
              id="sub-specs"
              type="text"
              placeholder="1BHK, 500 sq ft, 3rd floor no lift"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm text-ink-primary dark:text-forest-ink"
            />
          </div>

          <div>
            <label htmlFor="sub-notes" className="block text-xs font-medium text-ink-secondary dark:text-forest-secondary mb-1">
              Notable lease condition
            </label>
            <textarea
              id="sub-notes"
              rows={2}
              placeholder="Deposit requirements, broker fees, or utilities"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm text-ink-primary dark:text-forest-ink resize-none"
            />
          </div>

          {feedback && (
            <p
              className={`rounded border px-3 py-2 text-xs font-medium ${
                feedback.ok
                  ? 'border-verdict-exactText/30 bg-verdict-exactBg dark:bg-verdict-exactDarkBg text-verdict-exactText dark:text-verdict-exactDarkText'
                  : 'border-verdict-farText/30 bg-verdict-farBg dark:bg-verdict-farDarkBg text-verdict-farText dark:text-verdict-farDarkText'
              }`}
            >
              {feedback.message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded bg-pine hover:bg-pine-hover dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface font-semibold text-sm disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit rent'}
          </button>
        </form>
      </div>
    </div>
  );
};
