import { describe, expect, it } from 'vitest';
import {
  fileDescriptionUrl,
  parseSummary,
  shortExtract,
  summaryUrl,
  THUMB_WIDTH,
} from '../src/lib/core/illustration';

const UP = 'https://upload.wikimedia.org/wikipedia/commons';
const summary = (over: Record<string, unknown> = {}) => ({
  type: 'standard',
  title: 'Abbey Road',
  extract: 'Abbey Road est un album des Beatles. Il sort en 1969. Sa pochette est célèbre.',
  content_urls: { mobile: { page: 'https://fr.m.wikipedia.org/wiki/Abbey_Road' } },
  thumbnail: { source: `${UP}/thumb/4/42/Abbey.jpg/320px-Abbey.jpg`, width: 320, height: 240 },
  originalimage: { source: `${UP}/4/42/Abbey.jpg`, width: 3000, height: 2250 },
  ...over,
});

describe('summaryUrl', () => {
  it('remplace les espaces et encode le titre', () => {
    expect(summaryUrl(' Le Roi lion (film, 1994) ')).toBe(
      'https://fr.wikipedia.org/api/rest_v1/page/summary/Le_Roi_lion_(film%2C_1994)',
    );
  });
});

describe('shortExtract', () => {
  it('garde un texte court tel quel (espaces normalisés)', () => {
    expect(shortExtract('  Un  texte. ')).toBe('Un texte.');
  });
  it('coupe à la fin d’une phrase', () => {
    expect(shortExtract('Phrase une assez longue. Phrase deux qui dépasse.', 40)).toBe(
      'Phrase une assez longue.',
    );
  });
  it('coupe au dernier mot avec … s’il n’y a pas de phrase assez longue', () => {
    expect(shortExtract('Un. motlong motlong motlong motlong', 20)).toBe('Un. motlong motlong…');
  });
});

describe('fileDescriptionUrl', () => {
  it('pointe vers Commons ou le wiki local', () => {
    expect(fileDescriptionUrl(`${UP}/thumb/4/42/Abbey.jpg/320px-Abbey.jpg`)).toBe(
      'https://commons.wikimedia.org/wiki/File:Abbey.jpg',
    );
    expect(fileDescriptionUrl('https://upload.wikimedia.org/wikipedia/fr/a/ab/X.png')).toBe(
      'https://fr.wikipedia.org/wiki/File:X.png',
    );
  });
  it('renvoie l’URL telle quelle si elle est inconnue', () => {
    expect(fileDescriptionUrl('https://example.com/x.jpg')).toBe('https://example.com/x.jpg');
  });
});

describe('parseSummary', () => {
  it('agrandit la vignette pour une grande image', () => {
    const ill = parseSummary(summary());
    expect(ill?.image).toEqual({
      src: `${UP}/thumb/4/42/Abbey.jpg/${THUMB_WIDTH}px-Abbey.jpg`,
      width: THUMB_WIDTH,
      height: 720,
      fileUrl: 'https://commons.wikimedia.org/wiki/File:Abbey.jpg',
    });
    expect(ill?.pageUrl).toContain('Abbey_Road');
    expect(ill?.extract).toContain('Beatles');
  });
  it('garde l’original s’il est petit', () => {
    const small = { source: `${UP}/4/42/Abbey.jpg`, width: 600, height: 400 };
    expect(parseSummary(summary({ originalimage: small }))?.image?.src).toBe(small.source);
  });
  it('garde l’image si la vignette est absente ou atypique', () => {
    expect(parseSummary(summary({ thumbnail: undefined }))?.image?.width).toBe(3000);
    const odd = { source: `${UP}/4/42/Abbey.jpg`, width: 320, height: 240 };
    expect(parseSummary(summary({ thumbnail: odd, originalimage: undefined }))?.image?.width).toBe(
      320,
    );
  });
  it('sans image : texte seul ; image hors Wikimedia ignorée', () => {
    expect(
      parseSummary(summary({ thumbnail: undefined, originalimage: undefined }))?.image,
    ).toBeNull();
    const evil = { source: 'https://evil.example/x.jpg', width: 10, height: 10 };
    expect(parseSummary(summary({ thumbnail: evil, originalimage: evil }))?.image).toBeNull();
    expect(
      parseSummary(summary({ originalimage: { source: `${UP}/x.jpg` }, thumbnail: undefined }))
        ?.image,
    ).toBeNull();
  });
  it('champs manquants tolérés', () => {
    const ill = parseSummary(summary({ extract: 3, content_urls: undefined }));
    expect(ill?.extract).toBe('');
    expect(ill?.pageUrl).toBe('');
  });
  it('refuse homonymies, pages absentes et données invalides', () => {
    expect(parseSummary(summary({ type: 'disambiguation' }))).toBeNull();
    expect(parseSummary(summary({ title: 5 }))).toBeNull();
    expect(parseSummary(null)).toBeNull();
    expect(parseSummary('x')).toBeNull();
  });
});
