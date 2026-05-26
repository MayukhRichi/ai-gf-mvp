'use client';

import { useCallback, useState } from 'react';
import { usePartners } from './hooks/usePartners';
import { useChat } from './hooks/useChat';
import { BackBar, CreationForm, ChatheadList, ChatPanel } from './components';
import { View } from './types';

export default function Home() {
  const [view, setView] = useState<View>(View.List);

  const { partners, loading, error: listError, create, remove } = usePartners();

  const {
    activeId,
    setActiveId,
    activeMessages,
    sendMessage,
    sending,
    error: chatError,
  } = useChat();

  const activePartner =
    activeId != null ? partners.find((c) => c.id === activeId) : null;

  const goToList = useCallback(() => {
    setView(View.List);
    setActiveId(null);
  }, [setActiveId]);

  const handleSelectPartner = useCallback(
    (id: number) => {
      setView(View.Chat);
      setActiveId(id);
    },
    [setActiveId, setView]
  );

  const handleAddNew = useCallback(() => {
    setView(View.Create);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      const name = partners.find((c) => c.id === id)?.name ?? 'this partner';
      if (!confirm(`Remove ${name}? This cannot be undone.`)) return;
      if (activeId === id) {
        goToList();
      }
      await remove(id);
    },
    [activeId, partners, goToList, remove]
  );

  const handleCreate = useCallback(
    async (payload: Parameters<typeof create>[0]) => {
      await create(payload);
      setView(View.List);
    },
    [create]
  );

  const handleSend = useCallback(
    (text: string) => {
      if (activeId != null) sendMessage(activeId, text);
    },
    [activeId, sendMessage]
  );

  const error = listError ?? chatError;

  return (
    <div className="page">
      {view !== View.List && (
        <BackBar
          onBack={goToList}
          title={
            view === View.Create
              ? 'New partner'
              : view === View.Chat && activePartner
                ? activePartner.name
                : undefined
          }
        />
      )}

      {view === View.List && (
        <>
          <header className="page__header">
            <h1 className="page__title">FlirtBot</h1>
            <p className="page__subtitle">
              She never leaves you on read... until your tokens clock out
            </p>
          </header>

          {error && (
            <div className="page__error" role="alert">
              {error}
            </div>
          )}

          <section className="page__chatheads" aria-label="Your partners">
            <ChatheadList
              partners={partners}
              activeId={null}
              onSelect={handleSelectPartner}
              onDelete={handleDelete}
              onAddNew={handleAddNew}
              loading={loading}
            />
          </section>
        </>
      )}

      {view === View.Create && (
        <section className="page__create" aria-label="Create partner">
          <CreationForm onCreate={handleCreate} disabled={loading} />
        </section>
      )}

      {view === View.Chat && activePartner && (
        <ChatPanel
          partnerName={activePartner.name}
          messages={activeMessages}
          onSend={handleSend}
          sending={sending}
          error={chatError}
        />
      )}
    </div>
  );
}
