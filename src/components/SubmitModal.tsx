import React, { useState } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';
import { postCommunitySubmission } from '../utils/api';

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
      setFeedback({ ok: false, message: 'Please fill out Country, City, Neighborhood, and a valid monthly rent.' });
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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card shadow-2xl p-5 sm:p-6 my-auto animate-fade-up">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-accent-day dark:text-accent-night">
              Community Tip-Off
            </span>
            <h2 className="font-serif text-2xl text-paper-ink dark:text-studio-ink">
              Submit an Insane Rent
            </h2>
            <p className="text-xs text-paper-muted dark:text-studio-muted mt-0.5">
              Know a wildly overpriced closet or shocking steal in your city? Send it in for future dailies.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submit modal"
            className="p-1.5 rounded-lg text-paper-muted dark:text-studio-muted hover:bg-paper-subtle dark:hover:bg-studio-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
                Country *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. India, UK, Brazil"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mumbai, London"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
              Neighborhood *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bandra West, Shoreditch, Williamsburg"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
                Currency
              </label>
              <input
                type="text"
                maxLength={5}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm font-mono uppercase focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
                Monthly Rent *
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 95000"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm font-mono focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
              Specs (Type, Area, Floor)
            </label>
            <input
              type="text"
              placeholder="e.g. 1BHK, 450 sq ft, 4th floor no lift"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-paper-muted dark:text-studio-muted mb-1">
              Wildest Red Flag / Broker Story
            </label>
            <textarea
              rows={2}
              placeholder="e.g. 10-month deposit, landlord checks LinkedIn, kitchen inside shower..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-sm focus:outline-none focus:border-accent-day dark:focus:border-accent-night resize-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${
                feedback.ok
                  ? 'bg-emerald-700/10 text-emerald-800 dark:text-emerald-300'
                  : 'bg-red-700/10 text-red-800 dark:text-red-300'
              }`}
            >
              {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{feedback.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Listing'}
          </button>
        </form>
      </div>
    </div>
  );
};
