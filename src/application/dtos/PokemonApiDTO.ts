/** Dados de uma espécie como chegam da PokéAPI, já formatados. */
export interface PokemonApiDTO {
  id: number;
  name: string;
  sprite: string | null;
  types: string[];
  hp: number;
  attack: number;
  defense: number;
}
