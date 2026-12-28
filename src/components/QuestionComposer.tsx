import { useState, type FormEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MAX_WORDS = 30;
const MAX_CHARS = 200;

interface QuestionComposerProps {
  disabled: boolean;
  onSubmitQuestion: (question: string) => Promise<void>;
}

export function QuestionComposer({ disabled, onSubmitQuestion }: QuestionComposerProps) {
  const { t } = useLanguage();
  const [text, setText] = useState('');

  const trimmed = text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const charCount = trimmed.length;
  const isTooManyWords = wordCount > MAX_WORDS;
  const isTooLong = charCount > MAX_CHARS;
  const canSubmit = !disabled && charCount >= 3 && !isTooManyWords && !isTooLong;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    const question = trimmed;
    setText('');
    await onSubmitQuestion(question);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          maxLength={MAX_CHARS + 20}
          autoFocus
          placeholder={t.questionPlaceholder}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none ring-indigo-500/40 transition focus:border-indigo-500 focus:ring-2 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>{t.askButton}</span>
          <SendHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-slate-400">{t.phase1Hint}</span>
        <span className={isTooManyWords || isTooLong ? 'text-rose-400' : 'text-slate-500'}>
          {wordCount}/{MAX_WORDS} {t.wordsUnit} · {charCount}/{MAX_CHARS} {t.charsUnit}
        </span>
      </div>
    </form>
  );
}
