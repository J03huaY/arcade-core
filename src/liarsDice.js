// Pure game logic for Liar's Dice (no Svelte, DOM or Node APIs in here).

/**
 * Check if this bid is a valid higher bid than the prev one
 * @param {object} bid 
 * @param {object} previousBid 
 * @returns {boolean} if this bid is a valid higher bid
 */
export function isHigherBid(bid, previousBid) {
    // '==' here for both null and undefined
    if (bid == null || bid.face <= 0 || bid.quantity <= 0 || bid.face === 1 || bid.face > 6 || 
        !Number.isInteger(bid.face) || !Number.isInteger(bid.quantity)) 
        return false;
    if (previousBid === null) return true;
    if (previousBid === undefined || !Number.isInteger(previousBid.face) ||
    !Number.isInteger(previousBid.quantity)) return false;  
    if (bid.quantity > previousBid.quantity) return true;
    else if (bid.quantity === previousBid.quantity && bid.face > previousBid.face) return true;
    return false;
}

/**
 * Roll dices for one player
 * @param {number} count 
 * @param {*} random 
 * @returns Array of dices
 */
export function rollDice(count, random = Math.random) {
    let toReturn = [];
    let i = 0;
    while (i < count) {
        toReturn.push(Math.floor(random() * 6 + 1));
        i++;
    }
    return toReturn;
}

/**
 * Count the number of this face from all dices
 * @param {number[]} allDice 
 * @param {number} face 
 * @returns An integer 
 */
export function countMatching(allDice, face) {
    let count = 0;
    // '==' for both undefined and null here
    if (allDice == null) throw new Error("Invalid allDice");
    if (!Number.isInteger(face) || face > 6 || face < 1) throw new Error("Invalid Face");
    if (face === 1) {
        for (let i = 0; i < allDice.length; i++) {
            if (allDice[i] === 1) count++;
        }
        return count;
    }

    for (let j = 0; j < allDice.length; j++) {
        if (allDice[j] === face || allDice[j] === 1) count++;
    }
    return count;
}

/**
 * Function for a bid is challenged
 * @param {object} bid 
 * @param {number[]} allDice 
 * @returns A pair of the real count of this face and if the bid is valid
 */
export function resolveChallenge(bid, allDice) {
    const realCount = countMatching(allDice, bid.face);
    const valid = bid.quantity <= realCount;
    return {realCount, valid};
}