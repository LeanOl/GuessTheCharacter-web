import { useEffect, useRef } from 'react';
import { AlertCircle, Bot, Flag, Trophy, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { ChatMessage } from '../types/api';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isOracleThinking: boolean;
}

export function ChatMessageList({ messages, isOracleThinking }: ChatMessageListProps) {
  const { t } = useLanguage();
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOracleThinking]);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
      {messages.map((message) => {
        if (message.role === 'system') {
          const isVictory = message.kind === 'victory';
          const isGiveUp = message.kind === 'give-up';
          return (
            <div key={message.id} className="animate-message-in flex justify-center">
              <div
                className={`flex max-w-lg items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
                  isVictory
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                    : isGiveUp
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700/80 bg-slate-900/90 text-slate-300'
                }`}
              >
                {isVictory && <Trophy className="h-4 w-4 shrink-0 text-emerald-400" />}
                {isGiveUp && <Flag className="h-4 w-4 shrink-0 text-amber-400" />}
                <span>{message.content}</span>
              </div>
            </div>
          );
        }

        if (message.role === 'error') {
          return (
            <div key={message.id} className="animate-message-in flex justify-center">
              <div className="flex max-w-lg items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{message.content}</span>
              </div>
            </div>
          );
        }

        const isPlayer = message.role === 'player';

        return (
          <div
            key={message.id}
            className={`animate-message-in flex items-end gap-2.5 ${
              isPlayer ? 'justify-end' : 'justify-start'
            }`}
          >
            {!isPlayer && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30">
                <Bot className="h-4 w-4" />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm sm:max-w-[75%] ${
                isPlayer
                  ? message.kind === 'guess'
                    ? 'rounded-br-sm border border-violet-500/40 bg-violet-600/25 text-violet-100'
                    : 'rounded-br-sm bg-indigo-600 text-white'
                  : 'rounded-bl-sm border border-slate-800 bg-slate-900 text-slate-100'
              }`}
            >
              {message.kind === 'guess' && (
                <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                  {t.characterGuessTag}
                </div>
              )}
              <p className="break-words">
                {message.kind === 'greeting' ? t.oracleGreeting : message.content}
              </p>
            </div>

            {isPlayer && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300 ring-1 ring-slate-700">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        );
      })}

      {isOracleThinking && (
        <div className="animate-message-in flex items-end gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30">
            <Bot className="h-4 w-4" />
          </div>
          <div className="rounded-2xl rounded-bl-sm border border-slate-800 bg-slate-900 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.2s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.1s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
            </div>
          </div>
        </div>
      )}

      <div ref={bottomAnchorRef} />
    </div>
  );
}
