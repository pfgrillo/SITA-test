function createPlateByIndex(n) {
    if (n < 0) {
        throw new Error('Index must be non-negative');
    }

    let totalPlates = 0;
    for (let letters = 0; letters <= 6; letters++) {
        totalPlates += Math.pow(10, 6 - letters) * Math.pow(26, letters);
    }

    if (n >= totalPlates) {
        throw new Error(`Index should be lower than ${totalPlates - 1} (plate "ZZZZZZ")`);
    }

    let remaining = n;
    let numLetters = 0;

    for (let letters = 0; letters <= 6; letters++) {
        const groupSize = Math.pow(10, 6 - letters) * Math.pow(26, letters);

        if (remaining < groupSize) {
            numLetters = letters;
            break;
        }

        remaining -= groupSize;
    }

    const numDigits = 6 - numLetters;

    const digitCombinations = Math.pow(10, numDigits);

    const letterIndex = Math.floor(remaining / digitCombinations);
    const digitIndex = remaining % digitCombinations;

    let digitPart = '';
    if (numDigits > 0) {
        digitPart = digitIndex.toString().padStart(numDigits, '0');
    }

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    let letterPart = '';
    if (numLetters > 0) {
        let temp = letterIndex;
        for (let i = 0; i < numLetters; i++) {
            letterPart = alphabet.charAt(temp % 26) + letterPart;
            temp = Math.floor(temp / 26);
        }
    }

    return digitPart + letterPart;
}