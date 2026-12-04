import { Trainer } from '@domain/entities/trainer';
import { presentTrainer } from '@infrastructure/http/presenters/trainer-presenter';
import {
  deepSanitize,
  sanitizeString,
} from '@infrastructure/http/middlewares/sanitize-request';

describe('presentTrainer — serialização sem dados sensíveis (unit)', () => {
  const trainer = new Trainer(
    'id-1',
    'Ash',
    'ash@kanto.com',
    'Pallet',
    '$2b$10$hashsecreto',
    'TRAINER',
  );

  it('nunca expõe o hash da senha', () => {
    const json = JSON.stringify(presentTrainer(trainer, { withEmail: true }));

    expect(json).not.toContain('hashsecreto');
    expect(json).not.toMatch(/password/i);
  });

  it('só mostra o e-mail quando pedido', () => {
    expect(presentTrainer(trainer)).not.toHaveProperty('email');
    expect(presentTrainer(trainer, { withEmail: true })).toHaveProperty(
      'email',
      'ash@kanto.com',
    );
  });
});

describe('Sanitização anti-XSS (unit)', () => {
  it('remove <script>, tags, javascript: e eventos inline', () => {
    expect(sanitizeString('<script>alert(1)</script>Ash')).toBe('Ash');
    expect(sanitizeString('<b>Faísca</b>')).toBe('Faísca');
    expect(sanitizeString('<img src=x onerror=alert(1)>Misty')).toBe('Misty');
    expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
  });

  it('percorre objetos e arrays, preserva a senha e descarta chaves com $ ou .', () => {
    const result = deepSanitize({
      name: '<i>Brock</i>',
      tags: ['<b>a</b>', 2],
      password: '<senha>',
      $where: '1==1',
      'a.b': 'x',
      nested: { nickname: '<u>Onix</u>' },
    });

    expect(result).toEqual({
      name: 'Brock',
      tags: ['a', 2],
      password: '<senha>',
      nested: { nickname: 'Onix' },
    });
  });
});
