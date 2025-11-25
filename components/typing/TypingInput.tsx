import React from 'react';

interface TypingInputProps {
    input: string;
    content: string;
    currentIndex: number;
    inputRef: React.RefObject<HTMLInputElement>;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    mistakeIndices?: Set<number>;
    isFinished?: boolean;
}

export const TypingInput: React.FC<TypingInputProps> = ({ input, content, currentIndex, inputRef, onInputChange, mistakeIndices, isFinished }) => {
    return (
        <div className="relative w-full min-h-[200px] overflow-hidden cursor-text font-thai text-3xl leading-[4rem] py-4 whitespace-pre-wrap break-words outline-none"
            onClick={() => inputRef.current?.focus()}>

            <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={onInputChange}
                className="opacity-0 absolute top-0 left-0 h-full w-full cursor-default z-10"
                autoFocus
                autoComplete="off"
            />

            {content.split('').map((char, index) => {
                const toneMarks = ['่', '้', '๊', '๋'];
                const topVowels = ['ิ', 'ี', 'ึ', 'ื', '์', 'ั'];
                const saraAm = 'ำ';
                const tailConsonants = ['ป', 'ฝ', 'ฟ', 'ฬ'];

                let colorClass = 'text-slate-300 dark:text-slate-600'; // Pending
                if (index < input.length) {
                    colorClass = input[index] === char
                        ? 'text-slate-800 dark:text-slate-200' // Correct
                        : 'text-red-500 bg-red-50 dark:bg-red-900/30 decoration-red-500 underline decoration-2 underline-offset-4'; // Incorrect
                }

                const isToneMark = toneMarks.includes(char);
                const isCombining = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(char); // Check for any combining char
                let hasTopVowelBefore = false;
                let hasSaraAmAfter = false;
                let hasTailConsonantBefore = false;
                const textToType = content;

                if (isToneMark && index > 0) {
                    if (topVowels.includes(textToType[index - 1])) hasTopVowelBefore = true;
                    else if (index > 1 && topVowels.includes(textToType[index - 2])) hasTopVowelBefore = true;
                    if (index < textToType.length - 1 && textToType[index + 1] === saraAm) hasSaraAmAfter = true;

                    if (tailConsonants.includes(textToType[index - 1])) hasTailConsonantBefore = true;
                    else if (index > 1 && tailConsonants.includes(textToType[index - 2])) hasTailConsonantBefore = true;
                }

                const shouldRaiseToneMark = isToneMark && (hasTopVowelBefore || hasSaraAmAfter);
                const shouldShiftToneMarkLeft = isToneMark && hasTailConsonantBefore && !hasTopVowelBefore;

                // Cursor Logic
                const isCurrent = index === currentIndex;
                const cursorClass = isCurrent ? 'border-b-4 border-blue-500 animate-pulse' : '';

                // If current char is combining, make it inline-block to separate highlight
                const separateHighlight = isCurrent && isCombining;

                return (
                    <span
                        key={index}
                        className={`
                            ${colorClass}
                            ${cursorClass}
                            ${shouldRaiseToneMark && !separateHighlight ? 'thai-tone-mark' : ''}
                            ${shouldShiftToneMarkLeft && !separateHighlight ? 'thai-tone-mark-left' : ''}
                            ${separateHighlight ? 'inline-block min-w-[10px] text-center' : ''}
                            transition-colors duration-75 inline rounded-sm
                        `}
                    >
                        {char === ' ' && index >= input.length ? '\u00A0' : char}
                    </span>
                );
            })}
        </div>
    );
};
