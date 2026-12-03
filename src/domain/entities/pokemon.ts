/**
 * Espécie de Pokémon (ex.: Pikachu), com os dados vindos da PokéAPI.
 * O id é o mesmo da PokéAPI (25 = Pikachu).
 */
export class Pokemon {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly types: string[],
    public readonly sprite: string | null,
    public readonly hp: number,
    public readonly attack: number,
    public readonly defense: number,
  ) {}
}
