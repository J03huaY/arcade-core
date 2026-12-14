# Changelog

All notable changes to this package are listed here. Versions follow
[Semantic Versioning](https://semver.org/).

## 0.4.0

### Added

Liar's Dice logic for one round. Ones are wild, and bids on ones are not allowed (a bid's face is
2 to 6). A bid is `{ quantity, face }`.

- `rollDice(count, random)` rolls `count` dice from 1 to 6, with an optional `random` for
  repeatable rolls.
- `isHigherBid(bid, previousBid)` tells whether a bid is legal and higher than the last one
  (`previousBid` is `null` for the first bid of a round).
- `countMatching(allDice, face)` counts the dice showing `face`, with ones counted as wild.
- `resolveChallenge(bid, allDice)` returns `{ realCount, valid }`: the real count and whether the
  bid holds.

No 2048 or Battleship function changed, so code written for 0.3.0 works unchanged.

## 0.3.0

### Added

Battleship logic for one player's 10×10 board. Each square is `{ ship, fired }`, looked up as
`board[y][x]` (x is the column, y is the row).

- `FLEET` lists the five ships and their sizes: carrier 5, battleship 4, cruiser 3, submarine 3,
  destroyer 2.
- `createRandomBoard(random)` places every ship in `FLEET` in a straight line with no overlaps,
  with an optional `random` for repeatable boards.
- `isValidShot(board, x, y)` tells whether a position is on the board and not fired at yet.
- `updateBoard(board, x, y)` returns a new board with that square marked as fired (a hit or a
  miss).
- `isGameComplete(board)` tells whether every ship square has been hit.

No 2048 function changed, so code written for 0.2.0 works unchanged.

## 0.2.0

### Added

- `scoreMove(board, direction)` returns the points a move earns: the sum of every tile created by
  a merge. It does not change the board, so call it before `move`.

No existing function changed, so code written for 0.1.0 works unchanged.

## 0.1.0 – 2026-11-05

First release.

### Added

- `move(board, direction)` slides and merges tiles left, right, up or down.
- `spawn(board, rng)` adds a `2` or `4` (50% each) to a random empty cell, with an optional `rng`
  for repeatable games.
- `canMove(board, direction)` tells whether a move would change the board.
- `hasMoves(board)` tells whether any move is left, which is `false` when the game is over.
