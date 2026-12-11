import { describe, expect, it } from 'vitest';

import {
  parseChatMarkdown,
  parseInlineMarkdown,
  sanitizeMarkdownHref,
} from '@/utils/chat-markdown';

describe('chat-markdown parser', () => {
  it('parses bold, italic, bold-italic, strikethrough, inline code, and preserves snake_case', () => {
    const nodes = parseInlineMarkdown(
      'Coba **Coffee Chiffon** (*best seller*), ***spesial***, ~~habis~~, `kode_menu`, dan item_slug.',
    );

    expect(nodes).toEqual([
      { type: 'text', value: 'Coba ' },
      { type: 'strong', children: [{ type: 'text', value: 'Coffee Chiffon' }] },
      { type: 'text', value: ' (' },
      { type: 'em', children: [{ type: 'text', value: 'best seller' }] },
      { type: 'text', value: '), ' },
      {
        type: 'strong',
        children: [
          { type: 'em', children: [{ type: 'text', value: 'spesial' }] },
        ],
      },
      { type: 'text', value: ', ' },
      { type: 'del', children: [{ type: 'text', value: 'habis' }] },
      { type: 'text', value: ', ' },
      { type: 'code', value: 'kode_menu' },
      { type: 'text', value: ', dan item_slug.' },
    ]);
  });

  it('sanitizes markdown links and rejects unsafe protocols', () => {
    expect(sanitizeMarkdownHref('/menu/chiffon')).toEqual({
      href: '/menu/chiffon',
      external: false,
    });
    expect(sanitizeMarkdownHref('https://wa.me/6281703384308')).toEqual({
      href: 'https://wa.me/6281703384308',
      external: true,
    });
    expect(sanitizeMarkdownHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeMarkdownHref('data:text/html,<b>x</b>')).toBeNull();
    expect(sanitizeMarkdownHref('//evil.example/path')).toBeNull();

    const unsafeNodes = parseInlineMarkdown('[klik](javascript:alert(1))');
    expect(unsafeNodes).toEqual([
      { type: 'text', value: '[klik](javascript:alert(1))' },
    ]);
  });

  it('parses headings, lists, blockquotes, tables, and code blocks', () => {
    const md = [
      '### Menu Favorit',
      '',
      '- **Kue Basah** (*tradisional*)',
      '- Roti Lembut',
      '',
      '1. Pilih cabang',
      '2. Pesan via [WhatsApp](https://wa.me/6281703384308)',
      '',
      '> Stok akhir dikonfirmasi admin.',
      '',
      '| Menu | Harga |',
      '| --- | --- |',
      '| Coffee Chiffon | Rp 18.000 |',
    ].join('\n');

    const blocks = parseChatMarkdown(md);
    expect(blocks.map((b) => b.type)).toEqual([
      'heading',
      'list',
      'list',
      'blockquote',
      'table',
    ]);
  });
});
