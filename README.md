# @firefly13/arcade-core

Pure game logic for [2048](https://en.wikipedia.org/wiki/2048_(video_game)),
[Battleship](https://en.wikipedia.org/wiki/Battleship_(game)) and
[Liar's Dice](https://en.wikipedia.org/wiki/Liar%27s_dice), written in plain JavaScript.

- [2048](#2048): `move`, `scoreMove`, `spawn`, `canMove`, `hasMoves`
- [Battleship](#battleship) (added in 0.3.0): `FLEET`, `createRandomBoard`, `isValidShot`,
  `updateBoard`, `isGameComplete`
- [Liar's Dice](#liars-dice) (added in 0.4.0): `rollDice`, `isHigherBid`, `countMatching`,
  `resolveChallenge`

Every function returns a **new** value. Nothing is changed in place, and nothing touches the DOM,
a framework, or the browser, so it runs anywhere JavaScript runs: Node, the browser, or a test
runner.

It runs the games on [The Arcade](https://j03huay-arcade.onrender.com). The
[site](https://github.com/J03huaY/J03huaY-arcade) uses the 2048 and Battleship functions, and the
[API](https://github.com/J03huaY/J03huaY-arcade-api) uses the Battleship and Liar's Dice ones on
its server, where the rules are enforced.

## Install

```bash
npm install @firefly13/arcade-core
```

Requires Node 18 or later. The package is an ES module.

# 2048

## Quick start

```js
import { move, scoreMove, spawn, canMove, hasMoves } from '@firefly13/arcade-core';

let board = [
	[2, 0, 2, 4],
	[0, 0, 0, 0],
	[0, 4, 0, 4],
	[0, 0, 0, 0]
];
let score = 0;

if (canMove(board, 'left')) {
	score += scoreMove(board, 'left'); // 4 + 8 = 12
	board = move(board, 'left');
	board = spawn(board);
}

if (!hasMoves(board)) {
	console.log('Game over');
}
```

## The board

A board is an array of rows. Each row is an array of numbers, and `0` means an empty cell.

```js
const board = [
	[2, 0, 0, 0], // top row
	[0, 0, 0, 0],
	[0, 0, 4, 0],
	[0, 0, 0, 0] // bottom row
];
```

`board[row][column]` is the tile at that position, so `board[2][2]` is `4` above.

A direction is one of the strings `'left'`, `'right'`, `'up'` or `'down'`.

## API

### `move(board, direction)`

Slides every tile as far as it can go in `direction`, merges equal neighbours, and returns the
new board.

Each tile merges at most once per move, and tiles closest to the edge you are moving towards
merge first:

```js
move([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left')[0];
// [4, 4, 0, 0]   (not [8, 0, 0, 0])

move([[4, 4, 8, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left')[0];
// [8, 8, 0, 0]   (the new 8 does not merge again)

move([[2, 2, 2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'right')[0];
// [0, 0, 2, 4]
```

Throws an `Error` if `direction` is not one of the four directions.

### `scoreMove(board, direction)`

Returns the points that moving in `direction` would earn, without changing the board. Every
merge earns the value of the new tile, so two `2`s merging into a `4` earn 4 points. A move with no
merges earns `0`.

Call it with the board **before** you move it:

```js
const board = [
	[2, 2, 4, 4],
	[0, 0, 0, 0],
	[0, 0, 0, 0],
	[0, 0, 0, 0]
];

scoreMove(board, 'left'); // 12   (2 + 2 → 4, and 4 + 4 → 8)
scoreMove(board, 'up'); // 0    (nothing merges vertically)
```

It follows the same merge rules as `move`, so `[2, 2, 2, 2]` earns 8 (two 4s) and `[4, 4, 8, 0]`
earns 8 (the new 8 does not merge again).

Throws an `Error` if `direction` is not one of the four directions.

Added in 0.2.0.

### `spawn(board, rng = Math.random)`

Puts a new tile in a random empty cell and returns the new board. The new tile is a `2` or a `4`,
each with a 50% chance. If the board has no empty cells, it returns an unchanged copy.

```js
spawn([
	[2, 0, 0, 0],
	[0, 0, 0, 0],
	[0, 0, 0, 0],
	[0, 0, 0, 4]
]);
// one of the 14 empty cells now holds a 2 or a 4
```

`rng` is an optional function that returns a number from 0 (inclusive) to 1 (exclusive), like
`Math.random`. Pass your own to control where tiles appear, for example with a seeded random
number generator so a game can be replayed. `spawn` calls it exactly twice:

1. **Which cell:** the empty cells are listed row by row, starting at the top left, and the one at
   index `Math.floor(rng() * emptyCells.length)` is chosen.
2. **Which value:** `2` if `rng() < 0.5`, otherwise `4`.

```js
const values = [0, 0.7];
const fakeRng = () => values.shift();

spawn(
	[
		[2, 0, 0, 0],
		[0, 0, 0, 0],
		[0, 0, 0, 0],
		[0, 0, 0, 0]
	],
	fakeRng
);
// [[2, 4, 0, 0], ...]   first empty cell, value 4
```

### `canMove(board, direction)`

Returns `true` if moving in `direction` would change the board, and `false` if nothing would
move or merge. In a game, only a move that changes the board should spawn a new tile.

```js
const board = [
	[2, 4, 8, 16],
	[0, 0, 0, 0],
	[0, 0, 0, 0],
	[0, 0, 0, 0]
];

canMove(board, 'left'); // false
canMove(board, 'down'); // true
```

### `hasMoves(board)`

Returns `true` if any of the four directions would still change the board, and `false` when the
game is over.

```js
hasMoves([
	[2, 4, 2, 4],
	[4, 2, 4, 2],
	[2, 4, 2, 4],
	[4, 2, 4, 2]
]);
// false
```

# Battleship

Added in 0.3.0. These functions handle one player's 10×10 board: where the ships are and which
squares have been fired at. A two-player game keeps one board per player; whose turn it is, who
is allowed to see what, and saving the game are up to your app or server.

## Quick start

```js
import { createRandomBoard, isValidShot, updateBoard, isGameComplete } from '@firefly13/arcade-core';

let board = createRandomBoard(); // five ships placed at random

if (isValidShot(board, 3, 7)) {
	board = updateBoard(board, 3, 7); // fire at column 3, row 7
	const cell = board[7][3];
	console.log(cell.ship ? `Hit the ${cell.ship}!` : 'Miss.');
}

if (isGameComplete(board)) {
	console.log('Every ship is sunk');
}
```

## The board

A board is 10 rows of 10 squares. Each square is an object:

```js
{ ship: 'cruiser', fired: false }
```

- `ship` is the name of the ship on that square, or `null` if the square is empty.
- `fired` is `true` once that square has been shot at.

Look a square up with `board[y][x]`, where **`x` is the column** (0–9, left to right) and
**`y` is the row** (0–9, top to bottom). Every function that takes a position takes `x` first,
then `y`.

What a square means:

| `ship`      | `fired` | Meaning                   |
| ----------- | ------- | ------------------------- |
| `null`      | `false` | open water, not fired at  |
| `null`      | `true`  | miss                      |
| a ship name | `false` | ship, not hit yet         |
| a ship name | `true`  | hit                       |

A ship is **sunk** when every square with its name has `fired: true`:

```js
const isSunk = (board, name) =>
	board.flat().filter((cell) => cell.ship === name).every((cell) => cell.fired);
```

## API

### `FLEET`

The five ships every board holds, largest first:

```js
[
	{ name: 'carrier', size: 5 },
	{ name: 'battleship', size: 4 },
	{ name: 'cruiser', size: 3 },
	{ name: 'submarine', size: 3 },
	{ name: 'destroyer', size: 2 }
];
```

That is 17 ship squares in total. Use it to list a player's ships or to check whether each one is
sunk.

### `createRandomBoard(random = Math.random)`

Returns a new board with every ship in `FLEET` placed in a straight line, horizontally or
vertically, with no overlaps and nothing off the edge. No square has been fired at.

```js
const board = createRandomBoard();
board.flat().filter((cell) => cell.ship !== null).length; // 17
```

`random` is an optional function that returns a number from 0 (inclusive) to 1 (exclusive), like
`Math.random`. Every random choice goes through it, so the same seeded generator always gives the
same board, which is handy for tests and replays.

### `isValidShot(board, x, y)`

Returns `true` if `(x, y)` is a square on the board that has not been fired at yet. It returns
`false` for squares already fired at, for positions off the board, and for anything that is not a
whole number (such as `2.5` or `'3'`), so it can check input that came straight from a request.

```js
isValidShot(board, 4, 7); // true on a fresh board
isValidShot(board, 10, 0); // false, off the board
```

It does not change the board.

### `updateBoard(board, x, y)`

Fires at `(x, y)` and returns a new board where that square has `fired: true`. The old board is
not changed. Whether the shot was a hit or a miss is already on the square: check
`next[y][x].ship`.

```js
const next = updateBoard(board, 4, 7);
next[7][4].fired; // true
board[7][4].fired; // still false
```

Check `isValidShot` first. `updateBoard` does not check the position itself.

### `isGameComplete(board)`

Returns `true` when every ship square on the board has been fired at, so every ship is sunk.
Misses on empty squares do not count either way.

```js
isGameComplete(createRandomBoard()); // false
```

# Liar's Dice

Added in 0.4.0. These functions cover the rules of one round: rolling, bidding and settling a
challenge. Whose turn it is, which dice each player is allowed to see, who loses a die, and when
a player is out are up to your app or server. The Arcade's API shows one way to do it: see
[the rules it enforces](https://github.com/J03huaY/J03huaY-arcade-api#rules-the-server-enforces).

## Rules this package uses

Liar's Dice has many variants. This package follows one set:

- Every player starts with five six-sided dice and rolls them in secret at the start of each round.
- A bid names a **quantity** and a **face**: "there are at least 3 fives on the whole table".
- **Ones are wild.** A one counts as every face when the dice are counted.
- **You cannot bid on ones.** A bid's face is 2 to 6.
- Each bid must be **higher** than the last: a bigger quantity (any face), or the same quantity
  with a bigger face.
- Instead of bidding, a player may **challenge** the last bid. Everyone reveals. If the table has
  at least the bid quantity of that face (ones included), the bid holds and the challenger loses a
  die; otherwise the bidder loses a die.

## Quick start

```js
import { rollDice, isHigherBid, resolveChallenge } from '@firefly13/arcade-core';

const amy = rollDice(5); // e.g. [3, 1, 5, 5, 2]
const ben = rollDice(5); // e.g. [6, 5, 1, 4, 4]

let lastBid = null; // no bid yet this round

const bid = { quantity: 4, face: 5 };
if (isHigherBid(bid, lastBid)) {
	lastBid = bid;
}

// Ben challenges Amy's bid
const { realCount, valid } = resolveChallenge(lastBid, [...amy, ...ben]);
console.log(`There are ${realCount} fives.`, valid ? 'The bid holds.' : 'The bid was a lie.');
```

## The data

- **Dice** are an array of whole numbers from 1 to 6: `[3, 1, 5, 5, 2]`.
- **`allDice`** is every die on the table in one flat array, for example
  `[...amy, ...ben, ...cara]`. The functions never need to know whose die is whose.
- A **bid** is an object:

```js
{ quantity: 3, face: 5 } // "at least 3 fives"
```

## API

### `rollDice(count, random = Math.random)`

Returns an array of `count` whole numbers from 1 to 6. `rollDice(0)` returns `[]`.

```js
rollDice(5); // e.g. [6, 2, 2, 4, 1]
```

`random` is an optional function that returns a number from 0 (inclusive) to 1 (exclusive), like
`Math.random`. It is called once per die, and each value becomes `Math.floor(value * 6) + 1`, so
you can pass a fake one to get known dice in tests:

```js
const values = [0, 0.5, 0.99];
rollDice(3, () => values.shift()); // [1, 4, 6]
```

### `isHigherBid(bid, previousBid)`

Returns `true` if `bid` is a legal bid **and** higher than `previousBid`. Pass `null` as
`previousBid` for the first bid of a round; then any legal bid is accepted.

A bid is legal when `quantity` is a whole number of at least 1 and `face` is a whole number from
2 to 6. It returns `false` (and never throws) for anything else, including `null`, strings such as
`'3'`, and `2.5`, so it can check input that came straight from a player's message.

```js
isHigherBid({ quantity: 2, face: 5 }, null); // true, first bid
isHigherBid({ quantity: 3, face: 6 }, { quantity: 3, face: 4 }); // true, same quantity, bigger face
isHigherBid({ quantity: 4, face: 2 }, { quantity: 3, face: 4 }); // true, bigger quantity
isHigherBid({ quantity: 3, face: 3 }, { quantity: 3, face: 4 }); // false, not higher
isHigherBid({ quantity: 4, face: 1 }, { quantity: 3, face: 4 }); // false, can't bid on ones
```

`previousBid` must be a bid or `null`. If it is `undefined` the function returns `false`, so a
round that forgot to reset its last bid to `null` shows up straight away.

### `countMatching(allDice, face)`

Returns how many dice on the table count as `face`. Ones are wild, so they are counted too.

```js
countMatching([1, 5, 5, 2, 1], 5); // 4  (two fives and two ones)
countMatching([2, 3, 4], 6); // 0
```

Counting ones themselves (`face` of `1`) counts only the ones, never twice:

```js
countMatching([1, 1, 5], 1); // 2
```

Throws an `Error` if `allDice` is missing or `face` is not a whole number from 1 to 6.

### `resolveChallenge(bid, allDice)`

Settles a challenge of `bid` once every die is revealed. Returns an object:

- `realCount`: how many dice count as the bid's face, ones included (from `countMatching`).
- `valid`: `true` if the bid holds (`realCount` is at least `bid.quantity`), so the
  **challenger** loses a die; `false` if it was too high, so the **bidder** loses a die.

```js
resolveChallenge({ quantity: 4, face: 5 }, [1, 5, 5, 2, 1]); // { realCount: 4, valid: true }
resolveChallenge({ quantity: 5, face: 5 }, [1, 5, 5, 2, 1]); // { realCount: 4, valid: false }
```

An exact count holds. The function does not know who bid or who challenged, so your server decides
who loses the die. Check the bid with `isHigherBid` when it is made; `resolveChallenge` does not
check it again.

## Running it locally

```bash
git clone https://github.com/J03huaY/arcade-core.git
cd arcade-core
npm test
```

There are no dependencies to install. `npm test` runs the tests in `test/` with Node's built-in
test runner (Node 18 or later).

## License

MIT
