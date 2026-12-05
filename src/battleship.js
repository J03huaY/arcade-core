
/** The board will be a 2d array of pairs of ship name and if it is hit, 
 * e.g., board[1][2] = {ship: 'carrier', fired: true} 
 * */

export const FLEET = [
	{name: 'carrier', size: 5}, 
	{name: 'battleship', size: 4},
	{name: 'cruiser', size: 3},
	{name: 'submarine', size: 3},
	{name: 'destroyer', size: 2},
]
	

/**
 * @param {object} board
 * @param {number} x
 * @param {number} y
 * @returns {boolean}  true if (x, y) is on the board and hasn't been fired at yet
 */
export function isValidShot(board, x, y) {
	if (!Number.isInteger(x) || !Number.isInteger(y)) return false; //illegal position
	if (x < 0 || x > 9 || y < 0 || y > 9) return false;
	
	if (board[y][x].fired) return false;
	return true;
}

/**
 * @param {object} board
 * @param {number} x
 * @param {number} y
 * @returns {object}  a NEW board with the shot recorded as a hit or a miss
 */
export function updateBoard(board, x, y) {
	const next = board.map((row) => row.map((cell) => ({...cell})));
	next[y][x].fired = true;
	return next;
}

/**
 * Places carrier (5), battleship (4), cruiser (3), submarine (3) and destroyer (2)
 * horizontally or vertically, with no overlaps and nothing off the 10x10 board.
 * @param {() => number} [random]  returns a number from 0 (inclusive) to 1 (exclusive)
 * @returns {object}  a new board
 */
export function createRandomBoard(random = Math.random) {
	const newBoard = Array.from({ length: 10}, () => 
		Array.from({ length: 10}, () => ({ ship: null, fired: false})));
	for (const ship of FLEET) {
		const name = ship.name;
		const length = ship.size;

		while(true) {
			const dir = random(); //for direction
			const xPos = Math.floor(random() * 10);
			const yPos = Math.floor(random() * 10);

			
			let fits = true;
			if (dir <= 0.5) { //vertical
				if (yPos + length - 1 >= 10) continue;
				for (let i = 0; i < length; i++) {
					if (newBoard[yPos + i][xPos].ship !== null) fits = false;
				}
				if (!fits) continue;

				//if it fits
				for (let i = 0; i < length; i++) {
					newBoard[yPos + i][xPos].ship = name;
				}
				break;
			} else { //horizontal
				if (xPos + length - 1 >= 10) continue;
				for (let i = 0; i < length; i++) {
					if (newBoard[yPos][xPos+i].ship !== null) fits = false;
				}
				if (!fits) continue;

				//if it fits
				for (let i = 0; i < length; i++) {
					newBoard[yPos][xPos+i].ship = name;
				}
				break;
			}
		}
		
	}
	return newBoard;
}

/**
 * @param {object} board
 * @returns {boolean}  true when no ships remain afloat
 */
export function isGameComplete(board) {
	return board.flat().every(cell => cell.ship == null || cell.fired == true);
}
