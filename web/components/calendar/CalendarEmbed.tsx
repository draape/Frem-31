'use client';

import { useState } from 'react';
import { css } from '@/styled-system/css';
import type { Pitch } from '@/lib/sanity';

const CLUB_URL = 'https://www.easyplay.no/clubs/frem31';

// One entry per pitch the Studio block can pick, keyed by its `pitch` value.
// `stadium` is the pitch's name on EasyPlay with spaces as underscores. The
// query parameter is `stadiums` (plural): EasyPlay ignores `stadium` and falls
// back to its default pitch, which is why the old singular URL only appeared
// to work for Frembanen.
const PITCHES: Record<Pitch, { stadium: string; title: string }> = {
  frembanen: { stadium: 'Frembanen_kunstgress', title: 'Banekalender - Frembanen' },
  fremhuset: { stadium: 'Fremhuset', title: 'Bookingkalender - Fremhuset' },
};

const FALLBACK_MESSAGE = 'Kalenderen er midlertidig utilgjengelig. Besøk easyplay.no direkte.';

const containerStyles = css({
  width: '100%',
  maxWidth: '1200px',
  margin: '0 auto',
  minHeight: '800px',
  position: 'relative',
  overflowX: 'auto',
  sm: {
    minHeight: '600px',
  },
});

const iframeStyles = css({
  width: '100%',
  height: '100%',
  minHeight: '800px',
  minWidth: '320px',
  border: 'none',
  borderRadius: '8px',
  sm: {
    minHeight: '600px',
  },
});

const fallbackStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '400px',
  backgroundColor: 'grey.100',
  borderRadius: '8px',
  padding: '32px',
  textAlign: 'center',
});

const fallbackTextStyles = css({
  fontSize: 'base',
  color: 'grey.600',
  marginBottom: '16px',
});

const fallbackLinkStyles = css({
  color: 'primary',
  textDecoration: 'underline',
  _hover: {
    color: 'blue.600',
  },
});

const loadingStyles = css({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'grey.100',
  borderRadius: '8px',
});

type CalendarEmbedProps = {
  pitch?: Pitch;
};

export function CalendarEmbed({ pitch = 'frembanen' }: CalendarEmbedProps) {
  const { stadium, title } = PITCHES[pitch];
  const embedUrl = `${CLUB_URL}?stadiums=${encodeURIComponent(stadium)}`;

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError) {
    return (
      <div className={fallbackStyles}>
        <p className={fallbackTextStyles}>{FALLBACK_MESSAGE}</p>
        <a href={CLUB_URL} target="_blank" rel="noopener noreferrer" className={fallbackLinkStyles}>
          Gå til EasyPlay
        </a>
      </div>
    );
  }

  return (
    <div className={containerStyles}>
      {isLoading && (
        <div className={loadingStyles}>
          <p>Laster kalender...</p>
        </div>
      )}
      <iframe
        src={embedUrl}
        className={iframeStyles}
        onLoad={handleLoad}
        onError={handleError}
        title={title}
        allowFullScreen
      />
    </div>
  );
}
