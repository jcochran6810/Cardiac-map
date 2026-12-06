'use client';

import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useAppStore } from '@/store/useAppStore';
import { useContent } from '@/lib/content';
import { nameOf } from '@/lib/actions';
import { CATEGORY_BY_VALUE } from '@/lib/categories';
import { currentPage, goBack, useBackNavStore } from '@/lib/backNav';
import { IconBack, IconClose, IconMenu, IconMessage, IconSearch } from '@/components/ui/icons';
import { Button, IconButton } from '@/components/ui/Button';
import SearchBox from '@/components/layout/SearchBox';
import { AdminBell } from '@/components/admin/AdminEntry';
import { useFeedbackStore } from '@/store/useFeedbackStore';
import { useCourseStore } from '@/store/useCourseStore';
import { findCourse } from '@/lib/courses';
import { useDrillStore } from '@/store/useDrillStore';
import { useECGStore } from '@/store/useECGStore';
import { TRAINER_PAGE } from '@/lib/backNav';
import { goBody } from '@/platform/nav';

/**
 * One slim bar on every screen: Menu (everything starts from the main menu), Back, where you are,
 * search, and Feedback in the top-right corner (with the admin's bell beside it once signed in).
 * Roles, the quiz, the tutor, help and install live in the main menu.
 */
export default function TopBar() {
  const mode = useAppStore((s) => s.mode);
  const category = useAppStore((s) => s.activePanelCategory);
  const canGoBack = useBackNavStore((s) => s.canGoBack);
  const prev = useBackNavStore((s) => s.previous);
  const lib = useContent(); // re-render with real names once the library has loaded
  const lesson = useCourseStore((s) => s.active);
  const trainer = useDrillStore((s) => s.open);
  // Phones and small tablets: the search field is hidden behind an icon and opens over the whole bar
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const openSearch = () => {
    flushSync(() => setSearchOpen(true));
    inputRef.current?.focus(); // inside the tap so phones raise the keyboard
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['home', 'body', 'module'].indexOf(useAppStore.getState().mode) >= 0) return; // the main menu has its own search box
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        // Below 768 px the field is behind the search icon, so open it first
        if (window.matchMedia('(max-width: 767px)').matches) flushSync(() => setSearchOpen(true));
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // a tool that has the whole screen (opened from the menu, or enlarged) is what the learner is in — not the library section under it
  const heart = useAppStore((s) => s.heart);
  const ecgDrawer = useAppStore((s) => s.ecg);
  const bottomView = useECGStore((s) => s.bottomView);
  const lab = useECGStore((s) => s.electrodeLab);
  const tool = ecgDrawer === 'full' ? (bottomView === 'defib' ? 'Defibrillator' : bottomView === 'wiggers' ? 'Pressure & volume' : lab ? 'Electrode lab' : '12-lead ECG')
    : heart === 'full' ? '3D heart' : null;
  const platform = mode === 'body' || mode === 'module';
  const title = platform ? '' : mode === 'simulator' ? 'Case simulator' : mode === 'courses' ? 'Courses'
    : mode === 'learn' ? (lesson ? findCourse(lesson.course, lib?.courses ?? [])?.title ?? 'Lesson' : trainer ? 'Rhythm trainer' : tool ?? CATEGORY_BY_VALUE[category].label) : '';
  const backLabel = !prev ? 'Back'
    : prev.mode === 'body' ? 'Back to the body'
    : prev.mode === 'module' ? 'Back to the previous page'
    : prev.mode === 'home' ? 'Back to the main menu'
      : prev.mode === 'courses' ? 'Back to the courses'
      : prev.lesson === TRAINER_PAGE ? 'Back to the rhythm trainer'
      : prev.lesson ? 'Back to the lesson'
      : prev.mode === 'simulator' ? 'Back to the simulator'
        : prev.list && !currentPage().list ? `Back to the ${CATEGORY_BY_VALUE[prev.cat ?? category].short.toLowerCase()} list`
          : prev.item && prev.item !== currentPage().item ? `Back to ${nameOf(prev.item)}` : 'Back';

  return (
    <header className="workspace-header" aria-label="CardioSim">
      <div className="workspace-brand">
        {mode !== 'body' && (
          <Button onClick={() => goBody()} variant="outline" className="px-2.5 gap-1.5" aria-label="The whole body: every system" title="The whole body: every system and specialty">
            <span className="text-[13px] font-semibold">Body</span>
          </Button>
        )}
        {mode === 'body' ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="" width={22} height={32} className="h-8 w-auto drop-shadow-[0_2px_6px_rgba(220,38,38,0.35)]" />
            <span className="text-sm font-semibold tracking-tight text-ui-text">CardioSim <span className="font-normal text-slate-400">· whole body</span></span>
          </div>
        ) : platform ? (
          canGoBack ? (
            <IconButton onClick={goBack} aria-label={backLabel} title={`${backLabel} (same as your phone's Back button)`}>
              <IconBack size={18} />
            </IconButton>
          ) : null
        ) : mode === 'home' ? (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="" width={22} height={32} className="h-8 w-auto drop-shadow-[0_2px_6px_rgba(220,38,38,0.35)]" />
            <span className="text-sm font-semibold tracking-tight text-ui-text">CardioSim</span>
          </div>
        ) : (
          <>
            <Button
              onClick={() => useAppStore.getState().setMode('home')}
              variant="outline"
              className="px-2.5 gap-1.5"
              aria-label="Main menu"
              title="Main menu: everything in CardioSim"
            >
              <IconMenu size={18} /><span className="text-[13px] font-semibold">Menu</span>
            </Button>
            {canGoBack && (
              <IconButton onClick={goBack} aria-label={backLabel} title={`${backLabel} (same as your phone's Back button)`}>
                <IconBack size={18} />
              </IconButton>
            )}
          </>
        )}
      </div>

      {title && <h1 className="flex-1 min-w-0 truncate text-sm sm:text-[15px] font-semibold text-ui-text">{title}</h1>}

      {(mode === 'home' || platform) && <span className="flex-1" />}

      {mode !== 'home' && !platform && (
        <>
          {/* Inline from 768 px; below that it opens over the whole bar */}
          <SearchBox
            id="bar-search"
            ref={inputRef}
            placeholder="Search anatomy, conditions, drugs…  ( / )"
            onDone={() => setSearchOpen(false)}
            className={`max-w-[22rem] ${
              searchOpen ? 'max-md:absolute max-md:inset-0 max-md:z-[60] max-md:max-w-none max-md:min-w-0 max-md:flex max-md:items-center max-md:gap-2 max-md:pl-2 max-md:pr-12 max-md:bg-ui-panel' : 'max-md:hidden'
            }`}
          />
          {searchOpen && (
            <IconButton onClick={() => setSearchOpen(false)} className="md:hidden absolute right-2 z-[61]" aria-label="Close search"><IconClose size={18} /></IconButton>
          )}
          <nav className="workspace-actions md:hidden" aria-label="Search">
            <IconButton onClick={openSearch} aria-label="Search" title="Search ( / )"><IconSearch size={18} /></IconButton>
          </nav>
        </>
      )}

      {/* The top-right corner on every screen: the admin's bell (signed in only), then Feedback */}
      <AdminBell />
      <Button
        onClick={() => useFeedbackStore.getState().openForm()}
        className="shrink-0 gap-1.5 px-2 sm:px-2.5"
        aria-label="Send feedback"
        title="Send feedback: report a bug or suggest an improvement or a feature"
      >
        <IconMessage size={18} /><span className="hidden sm:inline text-[13px] font-semibold">Feedback</span>
      </Button>
    </header>
  );
}
