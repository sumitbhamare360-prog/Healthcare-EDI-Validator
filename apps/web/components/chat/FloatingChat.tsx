"use client";

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Bot, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { askAi } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  const parseResult = useAppStore((state) => state.parseResult);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (overrideMessage?: string) => {
    const message = (overrideMessage ?? input).trim();
    if (!message || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setLoading(true);

    const transactionType = parseResult?.transaction_type || '837';
    const segment = selectedIssue?.segment || 'GENERAL';
    const errorMessage = selectedIssue?.error || selectedIssue?.message || 'General question';
    const value = selectedIssue?.value || '';
    const context = selectedIssue ? { element: selectedIssue.element, loop_name: selectedIssue.loop } : undefined;

    try {
      const response = await askAi(message, transactionType, segment, errorMessage, value, context);
      setMessages(prev => [...prev, { role: 'assistant', content: response.explanation }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process that request. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickAction = async (type: 'current-error' | 'file-overview') => {
    setLoading(true);
    let question = '';

    if (type === 'current-error' && selectedIssue) {
      question = `Explain this EDI error: ${selectedIssue.error} in ${selectedIssue.segment}.${selectedIssue.element}`;
    } else {
      question = `Give me an overview of this ${parseResult?.transaction_type} file. What are the key statistics and any obvious issues?`;
    }

    setInput(question);
    await sendMessage(question);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        className="fixed bottom-6 right-6 z-[100] h-16 w-16 rounded-full bg-gradient-to-br from-primary to-blue-500 hover:from-primary/90 shadow-2xl border-4 border-white/20 hover:shadow-primary/25 hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center justify-center"
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{ rotate: isOpen ? 45 : 0 }}
      >
        <MessageCircle className="h-7 w-7 text-surface drop-shadow-lg" />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            className="fixed bottom-24 right-6 w-96 max-h-[70vh] flex flex-col border border-border/50 rounded-3xl shadow-2xl bg-surface backdrop-blur-xl overflow-hidden z-[99]"
          >
            {/* Header */}
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-br from-primary to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Bot className="h-5 w-5 text-surface" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-text">AI Assistant</h3>
                  <div className="flex items-center gap-2 text-xs text-muted">
                    Context-aware for EDI {parseResult?.transaction_type || 'analysis'}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-surface/50 p-0" onClick={() => setIsOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
              {messages.length === 0 ? (
                <motion.div
                  className="text-center py-12 text-muted"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Bot className="h-16 w-16 mx-auto mb-4 opacity-40" />
                  <p className="text-lg font-medium text-text/60">Ready to help with EDI analysis</p>
                  <div className="flex flex-col gap-2 mt-8">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="justify-start h-12"
                      onClick={() => quickAction('file-overview')}
                    >
                      Overview this file
                    </Button>
                    {selectedIssue && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="justify-start h-12 bg-error/10 border-error/20"
                        onClick={() => quickAction('current-error')}
                      >
                        Fix current error
                      </Button>
                    )}
                  </div>
                </motion.div>
              ) : (
                messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 shadow-lg",
                      message.role === 'user'
                        ? "bg-gradient-to-r from-primary to-blue-500 text-surface"
                        : "bg-surface/80 backdrop-blur border border-border/50 text-text",
                    )}>
                      <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    </div>
                  </motion.div>
                ))
              )}

              {loading && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="bg-surface/80 backdrop-blur rounded-2xl px-4 py-3 border border-border/50 shadow-lg max-w-[85%]">
                    <div className="flex items-center gap-2">
                      <div className="animate-pulse bg-primary/20 rounded-full h-2 w-2" />
                      <div className="h-4 bg-surface/50 rounded-full w-48 animate-pulse" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input */}
            {!loading && (
              <div className="p-4 border-t border-border/50 bg-surface/90 backdrop-blur">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Ask about EDI segments, errors, validation rules..."
                    className="flex-1 bg-surface/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 min-h-[44px] resize-none"
                    disabled={loading}
                  />
                  <Button
                    size="icon"
                    disabled={!input.trim() || loading}
                    onClick={() => sendMessage()}
                    className="h-12 w-12 shadow-lg hover:shadow-primary/20"
                  >
                    <Send className={cn("h-5 w-5 transition-transform", input.trim() ? "rotate-45 scale-110" : "")} />
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
