import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	FLEET,
	createRandomBoard,
	isGameComplete,
	isValidShot,
	updateBoard
} from '../src/index.js';

// Board shape: board[y][x] = { ship: 'cruiser' | null, fired: boolean }
// x is the column (0-9), y is the row (0-9).

/** A 10x10 board with no ships and no shots. */
function emptyBoard() {
	return Array.from({ length: 10 }, () =>
		Array.from({ length: 10 }, () => ({ ship: null, fired: false }))
	);
}

/** Puts a ship on a copy of the board, starting at (x, y), going right or down. */
function place(board, name, size, x, y, direction) {
	const next = board.map((row) => row.map((cell) => ({ ...cell })));
	for (let i = 0; i < size; i++) {
		const cx = direction === 'right' ? x + i : x;
		const cy = direction === 'down' ? y + i : y;
		next[cy][cx].ship = name;
	}
	return next;
}

/** Returns a fake rng that repeats the same sequence every time it is created. */
function seededRng(seed) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
}

/** Every [x, y] that has a ship on it. */
function shipCells(board) {
	const cells = [];
	board.forEach((row, y) => row.forEach((cell, x) => cell.ship && cells.push([x, y])));
	return cells;
}

const copyOf = (board) => JSON.parse(JSON.stringify(board));

// FLEET

test('FLEET lists the five ships with the right sizes', () => {
	assert.deepEqual(
		FLEET.map((ship) => [ship.name, ship.size]),
		[
			['carrier', 5],
			['battleship', 4],
			['cruiser', 3],
			['submarine', 3],
			['destroyer', 2]
		]
	);
});

// isValidShot

test('isValidShot: an untouched square is valid', () => {
	assert.equal(isValidShot(emptyBoard(), 4, 7), true);
});

test('isValidShot: a square that was already fired at is not valid', () => {
	const board = emptyBoard();
	board[7][4].fired = true;
	assert.equal(isValidShot(board, 4, 7), false);
});

test('isValidShot: x is the column and y is the row', () => {
	const board = emptyBoard();
	board[7][4].fired = true; // row 7, column 4
	assert.equal(isValidShot(board, 7, 4), true); // row 4, column 7 is still free
});

test('isValidShot: squares off the board are not valid', () => {
	const board = emptyBoard();
	assert.equal(isValidShot(board, -1, 0), false);
	assert.equal(isValidShot(board, 10, 0), false);
	assert.equal(isValidShot(board, 0, -1), false);
	assert.equal(isValidShot(board, 0, 10), false);
});

test('isValidShot: non-whole numbers are not valid', () => {
	const board = emptyBoard();
	assert.equal(isValidShot(board, 2.5, 3), false);
	assert.equal(isValidShot(board, 2, '3'), false);
});

test('isValidShot: does not modify the board', () => {
	const board = emptyBoard();
	const before = copyOf(board);
	isValidShot(board, 4, 7);
	assert.deepEqual(board, before);
});

// updateBoard

test('updateBoard: records a hit on a ship square', () => {
	const board = place(emptyBoard(), 'destroyer', 2, 3, 1, 'right');
	const next = updateBoard(board, 3, 1);
	assert.deepEqual(next[1][3], { ship: 'destroyer', fired: true });
});

test('updateBoard: records a miss on an empty square', () => {
	const next = updateBoard(emptyBoard(), 6, 2);
	assert.deepEqual(next[2][6], { ship: null, fired: true });
});

test('updateBoard: changes only that one square', () => {
	const board = place(emptyBoard(), 'cruiser', 3, 0, 0, 'down');
	const next = updateBoard(board, 0, 1);
	const changed = [];
	next.forEach((row, y) =>
		row.forEach((cell, x) => {
			if (JSON.stringify(cell) !== JSON.stringify(board[y][x])) changed.push([x, y]);
		})
	);
	assert.deepEqual(changed, [[0, 1]]);
});

test('updateBoard: returns a new board and leaves the old one alone', () => {
	const board = place(emptyBoard(), 'destroyer', 2, 3, 1, 'right');
	const before = copyOf(board);
	const next = updateBoard(board, 3, 1);
	assert.notEqual(next, board);
	assert.deepEqual(board, before);
});

// createRandomBoard

test('createRandomBoard: makes a 10x10 board where nothing has been fired at', () => {
	const board = createRandomBoard(seededRng(1));
	assert.equal(board.length, 10);
	for (const row of board) {
		assert.equal(row.length, 10);
		for (const cell of row) assert.equal(cell.fired, false);
	}
});

test('createRandomBoard: every ship takes exactly its size in squares', () => {
	const board = createRandomBoard(seededRng(2));
	for (const { name, size } of FLEET) {
		const count = board.flat().filter((cell) => cell.ship === name).length;
		assert.equal(count, size, `${name} should take ${size} squares`);
	}
	assert.equal(shipCells(board).length, 17); // 5 + 4 + 3 + 3 + 2, so nothing overlaps
});

test('createRandomBoard: every ship is one straight line with no gaps', () => {
	for (let seed = 1; seed <= 200; seed++) {
		const board = createRandomBoard(seededRng(seed));
		for (const { name, size } of FLEET) {
			const cells = [];
			board.forEach((row, y) => row.forEach((cell, x) => cell.ship === name && cells.push([x, y])));
			const xs = new Set(cells.map(([x]) => x));
			const ys = new Set(cells.map(([, y]) => y));
			const horizontal = ys.size === 1;
			const vertical = xs.size === 1;
			assert.ok(horizontal || vertical, `${name} is not straight (seed ${seed})`);
			const along = horizontal ? [...xs] : [...ys];
			assert.equal(Math.max(...along) - Math.min(...along), size - 1, `${name} has a gap (seed ${seed})`);
		}
	}
});

test('createRandomBoard: places ships both horizontally and vertically', () => {
	let horizontal = 0;
	let vertical = 0;
	for (let seed = 1; seed <= 50; seed++) {
		const board = createRandomBoard(seededRng(seed));
		const carrier = [];
		board.forEach((row, y) => row.forEach((cell, x) => cell.ship === 'carrier' && carrier.push([x, y])));
		if (new Set(carrier.map(([, y]) => y)).size === 1) horizontal++;
		else vertical++;
	}
	assert.ok(horizontal > 0 && vertical > 0);
});

test('createRandomBoard: ships can reach the last row and the last column', () => {
	let reachesBottom = false; // a vertical ship ending on row 9
	let reachesRight = false; // a horizontal ship ending on column 9
	for (let seed = 1; seed <= 200; seed++) {
		const board = createRandomBoard(seededRng(seed));
		for (let i = 0; i < 10; i++) {
			const bottom = board[9][i].ship;
			if (bottom && board[8][i].ship === bottom) reachesBottom = true;
			const right = board[i][9].ship;
			if (right && board[i][8].ship === right) reachesRight = true;
		}
	}
	assert.ok(reachesBottom, 'no vertical ship ever ends on the last row');
	assert.ok(reachesRight, 'no horizontal ship ever ends on the last column');
});

test('createRandomBoard: the same rng gives the same board', () => {
	assert.deepEqual(createRandomBoard(seededRng(42)), createRandomBoard(seededRng(42)));
});

test('createRandomBoard: works with the default Math.random', () => {
	const board = createRandomBoard();
	assert.equal(shipCells(board).length, 17);
});

// isGameComplete

test('isGameComplete: false at the start of a game', () => {
	assert.equal(isGameComplete(createRandomBoard(seededRng(3))), false);
});

test('isGameComplete: false while one ship square is still afloat', () => {
	let board = createRandomBoard(seededRng(4));
	const cells = shipCells(board);
	for (const [x, y] of cells.slice(0, -1)) board = updateBoard(board, x, y);
	assert.equal(isGameComplete(board), false);
});

test('isGameComplete: true once every ship square has been hit', () => {
	let board = createRandomBoard(seededRng(5));
	for (const [x, y] of shipCells(board)) board = updateBoard(board, x, y);
	assert.equal(isGameComplete(board), true);
});

test('isGameComplete: misses on empty squares do not matter', () => {
	let board = place(emptyBoard(), 'destroyer', 2, 0, 0, 'right');
	board = updateBoard(board, 5, 5); // a miss
	assert.equal(isGameComplete(board), false);
	board = updateBoard(board, 0, 0);
	board = updateBoard(board, 1, 0);
	assert.equal(isGameComplete(board), true);
});
