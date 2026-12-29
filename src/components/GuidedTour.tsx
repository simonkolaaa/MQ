import React, { useEffect, useRef, useState } from 'react';
import {
  destroyActiveTour,
  isAnyTourActive,
  isTourDismissed,
  startGeneralTour,
  startSectionTour,
  TourSectionKey,
} from '../services/guidedTours';

export const INTRO_DONE_EVENT = 'mq:intro-done';

interface GuidedTourProps {
  activeTab: TourSectionKey;
  showIntro: boolean;
  isModalOpen: boolean;
}

/**
 * Controller auto-start resistente a React StrictMode, caricamento async di Supabase Auth
 * e subpath GitHub Pages:
 * - Non scrive mai in localStorage prima che il tour compaia davvero (solo su "Non mostrare più" o "Fine").
 * - Non imposta flag ref prima che `driverObj.drive()` venga eseguito davvero (StrictMode-safe).
 * - Non parte MAI finché l'intro è attiva/montata (nessun timer di fallback sopra l'intro).
 * - Quando scatta `mq:intro-done` (o se `window.__mqIntroPlayed` è già true al mount),
 *   avvia il Tour Generale dopo un respiro naturale di 300ms.
 * - Dopo la chiusura del Tour Generale (o se già dismesso), avvia automaticamente il mini-tour
 *   contestuale al cambio sezione se non ancora dismesso.
 */
export const GuidedTour: React.FC<GuidedTourProps> = ({
  activeTab,
  showIntro,
  isModalOpen,
}) => {
  const [introDone, setIntroDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return !showIntro;
    return !showIntro && Boolean(window.__mqIntroPlayed);
  });

  const [generalResolved, setGeneralResolved] = useState<boolean>(() =>
    isTourDismissed('general')
  );

  // Settati SOLO nell'istante in cui driverObj.drive() parte davvero (mai prima del timer!)
  const generalStartedThisSessionRef = useRef<boolean>(false);
  const startedSectionsThisSessionRef = useRef<Set<TourSectionKey>>(new Set());
  const initialTabRef = useRef<TourSectionKey>(activeTab);
  const hasSwitchedTabRef = useRef<boolean>(false);

  // Sincronizza fine intro esclusivamente tramite evento `mq:intro-done` o flag già true a intro smontata
  useEffect(() => {
    if (!showIntro) {
      setIntroDone(true);
      return;
    }

    const onIntroDone = () => {
      setIntroDone(true);
    };
    window.addEventListener(INTRO_DONE_EVENT, onIntroDone);
    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, onIntroDone);
    };
  }, [showIntro]);

  // Traccia cambio tab reale dell'utente
  useEffect(() => {
    if (activeTab !== initialTabRef.current) {
      hasSwitchedTabRef.current = true;
    }
  }, [activeTab]);

  // 1. AUTO-START TOUR GENERALE (al primo ingresso, senza dipendere da pathname === '/')
  useEffect(() => {
    if (!introDone || showIntro || isModalOpen) return;
    if (generalStartedThisSessionRef.current) return;
    if (isTourDismissed('general')) {
      setGeneralResolved(true);
      return;
    }

    const timer = window.setTimeout(() => {
      if (
        generalStartedThisSessionRef.current ||
        isTourDismissed('general') ||
        isAnyTourActive()
      ) {
        return;
      }

      const launched = startGeneralTour({
        onClose: () => {
          setGeneralResolved(true);
        },
        onComplete: () => {
          setGeneralResolved(true);
        },
        onDismiss: () => {
          setGeneralResolved(true);
        },
      });

      if (launched) {
        generalStartedThisSessionRef.current = true;
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [introDone, showIntro, isModalOpen]);

  // 2. AUTO-START MINI-TOUR DI SEZIONE AL CAMBIO TAB (dopo la chiusura del Tour Generale)
  useEffect(() => {
    if (!introDone || showIntro || isModalOpen || !generalResolved) return;
    if (!hasSwitchedTabRef.current) return;
    if (isTourDismissed(activeTab)) return;
    if (startedSectionsThisSessionRef.current.has(activeTab)) return;

    const targetTab = activeTab;
    const timer = window.setTimeout(() => {
      if (
        isTourDismissed(targetTab) ||
        startedSectionsThisSessionRef.current.has(targetTab) ||
        isAnyTourActive()
      ) {
        return;
      }

      const launched = startSectionTour(targetTab);
      if (launched) {
        startedSectionsThisSessionRef.current.add(targetTab);
      }
    }, 520);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeTab, introDone, showIntro, isModalOpen, generalResolved]);

  // Se si apre una modale (es. AuthModal), chiude eventuali tour aperti per evitare sovrapposizioni
  useEffect(() => {
    if (isModalOpen && isAnyTourActive()) {
      destroyActiveTour();
    }
  }, [isModalOpen]);

  return null;
};
