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
      setFeedback({ ok: false, message: 'Please fill in Country, City, Neighborhood, and Monthly Rent.' });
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
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] shadow-2xl p-6 my-auto animate-pop">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              Add Your City
            </span>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Submit a Crazy Rent
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Know a wildly overpriced apartment or surprising deal? Share it and we might feature it!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Country *
              </label>
              <input
                type="text"
                required
                placeholder="India, UK, Brazil..."
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="Mumbai, London..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Neighborhood *
            </label>
            <input
              type="text"
              required
              placeholder="Bandra West, Shoreditch, Brooklyn..."
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Currency
              </label>
              <input
                type="text"
                maxLength={5}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold uppercase focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Monthly Rent *
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 95000"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Size &amp; Bedrooms
            </label>
            <input
              type="text"
              placeholder="e.g. 1BHK, 450 sq ft, 4th floor no lift"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Funniest Catch / Story
            </label>
            <textarea
              rows={2}
              placeholder="e.g. 10-month deposit, bed touches the stove..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                feedback.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
              }`}
            >
              {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{feedback.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-md shadow-blue-600/20"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Sending...' : 'Send Listing'}
          </button>
        </form>
      </div>
    </div>
  );
};
