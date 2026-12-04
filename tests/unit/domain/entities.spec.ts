import { Trainer } from '@domain/entities/trainer';
import {
  MAX_LEVEL,
  MIN_LEVEL,
  TrainerPokemon,
} from '@domain/entities/trainer-pokemon';

describe('Entidades do domínio (unit)', () => {
  it('Trainer começa como TRAINER e só ADMIN é admin', () => {
    const trainer = new Trainer('1', 'Ash', 'ash@kanto.com', 'Pallet', 'hash');
    const admin = new Trainer(
      '2',
      'Oak',
      'oak@kanto.com',
      'Pallet',
      'hash',
      'ADMIN',
    );

    expect(trainer.role).toBe('TRAINER');
    expect(trainer.isAdmin()).toBe(false);
    expect(admin.isAdmin()).toBe(true);
  });

  it.each([MIN_LEVEL, MAX_LEVEL])('aceita nível no limite (%i)', (level) => {
    expect(new TrainerPokemon('1', 't', 25, null, level).level).toBe(level);
  });

  it.each([MIN_LEVEL - 1, MAX_LEVEL + 1, 1.5])(
    'rejeita nível fora do intervalo ou não inteiro (%s)',
    (level) => {
      expect(() => new TrainerPokemon('1', 't', 25, null, level)).toThrow();
    },
  );

  it('nível padrão é 1', () => {
    expect(new TrainerPokemon('1', 't', 25, null).level).toBe(1);
  });
});
