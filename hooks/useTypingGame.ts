import React, { useState, useEffect, useRef } from 'react';
import { Assignment, TypingResult, User } from '../types';
import { StorageService } from '../services/storage';

export const useTypingGame = (user: User | null, selectedAssignment: Assignment | null, onFinish: () => void) => {
    const [input, setInput] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [mistakeIndices, setMistakeIndices] = useState<Set<number>>(new Set());
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [isFinished, setIsFinished] = useState(false);
    const [isPass, setIsPass] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);

    // Reset when assignment changes
    useEffect(() => {
        if (selectedAssignment) {
            handleStart();
        }
    }, [selectedAssignment]);

    // Focus input
    useEffect(() => {
        if (selectedAssignment && !isFinished) {
            inputRef.current?.focus();
        }
    }, [selectedAssignment, isFinished]);

    // Exam Timer
    useEffect(() => {
        let interval: any;
        if (selectedAssignment?.type === 'exam' && startTime && !isFinished && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        finishGame(input, true); // Force finish
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [startTime, isFinished, selectedAssignment, timeLeft, input]);

    const handleStart = () => {
        setInput('');
        setCurrentIndex(0);
        setStartTime(null);
        setMistakeIndices(new Set());
        setWpm(0);
        setAccuracy(100);
        setIsFinished(false);

        if (selectedAssignment?.type === 'exam' && selectedAssignment.timeLimit) {
            setTimeLeft(selectedAssignment.timeLimit * 60);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isFinished || !selectedAssignment) return;

        const val = e.target.value;
        const targetText = selectedAssignment.content;

        // Start timer on first keystroke
        if (!startTime && val.length > 0) setStartTime(Date.now());

        // Detect Backspace
        if (val.length < input.length) {
            setInput(val);
            setCurrentIndex(val.length);

            setMistakeIndices(prev => {
                const next = new Set(prev);
                Array.from(next).forEach(idx => {
                    if (idx >= val.length) next.delete(idx);
                });
                return next;
            });

            updateStats(val.length, mistakeIndices.size);
            return;
        }

        // Normal Typing
        if (val.length > input.length) {
            const charTyped = val.slice(-1);
            const charTarget = targetText[currentIndex];

            setInput(val);
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);

            let newMistakeCount = mistakeIndices.size;
            if (charTyped !== charTarget) {
                setMistakeIndices(prev => {
                    const next = new Set(prev);
                    next.add(currentIndex);
                    return next;
                });
                newMistakeCount++;
            }

            updateStats(nextIndex, newMistakeCount);

            if (nextIndex >= targetText.length) {
                finishGame(val, false);
            }
        }
    };

    const updateStats = (currentLen: number, currentMistakes: number) => {
        const timeElapsedMin = (Date.now() - (startTime || Date.now())) / 60000;
        const words = currentLen / 5;

        if (timeElapsedMin > 0) {
            setWpm(Math.round(words / timeElapsedMin));
        }

        if (currentLen > 0) {
            const correctChars = currentLen - currentMistakes;
            const acc = Math.max(0, Math.round((correctChars / currentLen) * 100));
            setAccuracy(acc);
        } else {
            setAccuracy(100);
        }
    };

    const finishGame = async (finalInput: string, forced: boolean) => {
        if (!selectedAssignment) return;

        setIsFinished(true);

        let pass = true;
        if (selectedAssignment.type === 'exam' && selectedAssignment.passingScore) {
            pass = accuracy >= selectedAssignment.passingScore;
            setIsPass(pass);
        }

        if (user && (startTime || forced)) {
            setIsSaving(true);
            const timeTaken = startTime ? (Date.now() - startTime) / 1000 : 0;
            const result: TypingResult = {
                id: Date.now().toString(),
                userId: user.id,
                assignmentId: selectedAssignment.id,
                wpm: wpm,
                accuracy: accuracy,
                timeTaken: timeTaken,
                timestamp: Date.now(),
                mistakes: mistakeIndices.size,
                ...(selectedAssignment.type === 'exam' && { isPass: pass })
            };
            try {
                await StorageService.saveStat(result);
            } catch (e) {
                console.error("Failed to save result", e);
            } finally {
                setIsSaving(false);
            }
        }
    };

    return {
        input,
        currentIndex,
        wpm,
        accuracy,
        mistakeIndices,
        isFinished,
        isPass,
        isSaving,
        timeLeft,
        inputRef,
        handleInputChange,
        handleStart, // Exposed for Retry
    };
};
