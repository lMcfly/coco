import { describe, expect, it } from 'vitest';
import {
  candidateTitles,
  commonsImages,
  commonsSearchUrl,
  photoChoices,
  isSearchBusy,
  parseCommonsSearch,
  fileDescriptionUrl,
  isTall,
  mediaListUrl,
  parseMediaList,
  srcsetFor,
  thumbAt,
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
      maxWidth: 3000,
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
    const thumbOnly = parseSummary(summary({ originalimage: undefined }))?.image;
    expect(thumbOnly?.maxWidth).toBe(THUMB_WIDTH);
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

const T = `${UP}/thumb/4/42/Abbey.jpg/320px-Abbey.jpg`;

describe('tailles d’image', () => {
  it('vignette à une largeur donnée', () => {
    expect(thumbAt(T, 500)).toBe(`${UP}/thumb/4/42/Abbey.jpg/500px-Abbey.jpg`);
    expect(thumbAt(`${UP}/4/42/Abbey.jpg`, 500)).toBeNull();
  });
  it('srcset limité à la taille de l’original', () => {
    expect(srcsetFor(T, 1000)).toBe(
      `${UP}/thumb/4/42/Abbey.jpg/500px-Abbey.jpg 500w, ${UP}/thumb/4/42/Abbey.jpg/960px-Abbey.jpg 960w`,
    );
    expect(srcsetFor(T, 0)).toBe('');
    expect(srcsetFor(`${UP}/4/42/Abbey.jpg`, 3000)).toBe('');
  });
  it('photo en hauteur', () => {
    expect(isTall(600, 900)).toBe(true);
    expect(isTall(900, 600)).toBe(false);
    expect(isTall(0, 0)).toBe(false);
  });
});

describe('plan B', () => {
  it('URL de la galerie', () => {
    expect(mediaListUrl('Abbey Road')).toBe(
      'https://fr.wikipedia.org/api/rest_v1/page/media-list/Abbey_Road',
    );
  });
  it('prend la plus grande version de la première photo de galerie', () => {
    const item = (over: Record<string, unknown>) => ({
      type: 'image',
      showInGallery: true,
      srcset: [{ src: '//upload.wikimedia.org/a/320px-x.jpg' }, { src: T }],
      ...over,
    });
    const data = {
      items: [
        item({ type: 'video' }),
        item({ showInGallery: false }),
        item({ srcset: 'x' }),
        item({ srcset: [{ src: 3 }] }),
        item({ srcset: [{ src: 'https://evil.example/x.jpg' }] }),
        item({ srcset: [{ src: '//upload.wikimedia.org/wikipedia/commons/4/42/Abbey.jpg' }] }),
      ],
    };
    expect(parseMediaList(data)).toEqual({
      src: `${UP}/4/42/Abbey.jpg`,
      width: 0,
      height: 0,
      fileUrl: 'https://commons.wikimedia.org/wiki/File:Abbey.jpg',
      maxWidth: 0,
    });
    expect(parseMediaList({ items: [item({})] })?.src).toBe(T);
    expect(parseMediaList({ items: [] })).toBeNull();
    expect(parseMediaList(null)).toBeNull();
  });
  it('titres à essayer : wiki puis réponse, sans doublon ni nombre', () => {
    expect(candidateTitles('Abbey Road', 'The Beatles')).toEqual(['Abbey Road', 'The Beatles']);
    expect(candidateTitles('Abbey Road', 'Abbey Road')).toEqual(['Abbey Road']);
    expect(candidateTitles(undefined, '1969')).toEqual([]);
    expect(candidateTitles(' ', 'x'.repeat(61))).toEqual([]);
  });
});

describe('photo ciblée (Commons)', () => {
  it('URL de recherche', () => {
    const url = new URL(commonsSearchUrl(' Pikachu balloon '));
    expect(url.origin).toBe('https://commons.wikimedia.org');
    expect(url.searchParams.get('gsrsearch')).toBe('Pikachu balloon filetype:bitmap');
    expect(url.searchParams.get('origin')).toBe('*');
    expect(url.searchParams.get('gsrlimit')).toBe('8');
    expect(new URL(commonsSearchUrl('x', 30)).searchParams.get('gsrlimit')).toBe('30');
    const file = new URL(commonsSearchUrl('File:Pikachu balloon.jpg'));
    expect(file.searchParams.get('titles')).toBe('File:Pikachu balloon.jpg');
    expect(file.searchParams.has('generator')).toBe(false);
  });
  it('prend le premier résultat convenable dans l’ordre de pertinence', () => {
    const info = (over: Record<string, unknown>) => [
      {
        mime: 'image/jpeg',
        thumburl: `${UP}/thumb/a/ab/P.jpg/960px-P.jpg`,
        thumbwidth: 960,
        thumbheight: 640,
        descriptionurl: 'https://commons.wikimedia.org/wiki/File:P.jpg',
        ...over,
      },
    ];
    const data = {
      query: {
        pages: {
          9: { index: 6, imageinfo: info({}) },
          1: { index: 1, imageinfo: info({ mime: 'image/svg+xml' }) },
          2: { index: 2, imageinfo: info({ thumbwidth: 200 }) },
          3: { index: 3, imageinfo: info({ thumburl: 'https://evil.example/x.jpg' }) },
          4: { index: 4 },
          5: { index: 5, imageinfo: info({ thumbheight: 'x' }) },
          6: {
            imageinfo: info({ descriptionurl: 3, thumburl: `${UP}/thumb/a/ab/Q.jpg/960px-Q.jpg` }),
          },
        },
      },
    };
    expect(parseCommonsSearch(data)).toEqual({
      src: `${UP}/thumb/a/ab/P.jpg/960px-P.jpg`,
      width: 960,
      height: 640,
      fileUrl: 'https://commons.wikimedia.org/wiki/File:P.jpg',
      maxWidth: 0,
    });
    delete (data.query.pages as Record<string, unknown>)[9];
    expect(parseCommonsSearch(data)?.fileUrl).toBe('https://commons.wikimedia.org/wiki/File:Q.jpg');
  });
  it('rien de convenable', () => {
    expect(parseCommonsSearch({ query: { pages: {} } })).toBeNull();
    expect(parseCommonsSearch({})).toBeNull();
    expect(parseCommonsSearch(null)).toBeNull();
    expect(commonsImages({ query: { pages: 'x' } })).toEqual([]);
  });
});

describe('photoChoices', () => {
  it('sépare les choix et ignore les vides', () => {
    expect(photoChoices(' File:A.jpg | lion |')).toEqual(['File:A.jpg', 'lion']);
    expect(photoChoices(undefined)).toEqual([]);
  });
});

describe('isSearchBusy', () => {
  it('repère l’erreur « trop occupé »', () => {
    expect(isSearchBusy({ error: { code: 'cirrussearch-too-busy-error' } })).toBe(true);
    expect(isSearchBusy({ error: { code: 'other' } })).toBe(false);
    expect(isSearchBusy({ query: {} })).toBe(false);
    expect(isSearchBusy(null)).toBe(false);
  });
});
