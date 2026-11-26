import { useCallback, useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/700.css';
import '@fontsource/long-cang/400.css';
import '@fontsource/special-elite/400.css';
import { ALL_FONT_GLYPHS, FONT_FAMILIES } from '../constants/copy';

const FONT_SIZE_PRELOAD = '32px';

async function loadAllTypography(): Promise<void> {
  const queries = [
    `700 ${FONT_SIZE_PRELOAD} ${FONT_FAMILIES.SERIF_CJK}`,
    `400 ${FONT_SIZE_PRELOAD} ${FONT_FAMILIES.SERIF_CJK}`,
    `400 ${FONT_SIZE_PRELOAD} ${FONT_FAMILIES.HANDWRITING_CJK}`,
    `400 ${FONT_SIZE_PRELOAD} ${FONT_FAMILIES.TYPEWRITER_LATIN}`,
  ];
  await Promise.all(
    queries.map((query): Promise<FontFace[]> => document.fonts.load(query, ALL_FONT_GLYPHS)),
  );
  await document.fonts.ready;
}

/**
 * Ensures all Chinese and Latin fonts finish loading before CanvasTextures render.
 */
export function useFontsReady(): boolean {
  const [isReady, setIsReady] = useState<boolean>(false);
  const [handle] = useState<number>((): number => delayRender('Loading CJK & Latin fonts'));

  const handleLoadError = useCallback(
    (err: unknown): void => {
      cancelRender(err instanceof Error ? err : new Error(String(err)));
    },
    [],
  );

  useEffect((): (() => void) => {
    let isMounted = true;
    loadAllTypography()
      .then((): void => {
        if (isMounted) {
          setIsReady(true);
          continueRender(handle);
        }
      })
      .catch(handleLoadError);

    return (): void => {
      isMounted = false;
    };
  }, [handle, handleLoadError]);

  return isReady;
}
