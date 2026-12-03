import { Pokemon } from '../../../domain/entities/pokemon';
import { TrainerPokemon } from '../../../domain/entities/trainer-pokemon';

/** Formato público de uma espécie. */
export function presentPokemon(pokemon: Pokemon) {
  return {
    id: pokemon.id,
    name: pokemon.name,
    types: pokemon.types,
    sprite: pokemon.sprite,
    hp: pokemon.hp,
    attack: pokemon.attack,
    defense: pokemon.defense,
  };
}

/**
 * Formato público de um Pokémon do treinador.
 * Do treinador só expõe o nome (nada de e-mail ou dados sensíveis).
 */
export function presentTrainerPokemon(
  trainerPokemon: TrainerPokemon,
  options: { withTrainer?: boolean } = {},
) {
  return {
    id: trainerPokemon.id,
    nickname: trainerPokemon.nickname,
    level: trainerPokemon.level,
    capturedAt: trainerPokemon.capturedAt,
    pokemon: trainerPokemon.pokemon
      ? presentPokemon(trainerPokemon.pokemon)
      : { id: trainerPokemon.pokemonId },
    ...(options.withTrainer && {
      trainer: { name: trainerPokemon.trainerName ?? null },
    }),
  };
}
