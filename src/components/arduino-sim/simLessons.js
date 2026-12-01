const lessons = new Set([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14]);

export const hasArduinoSim = (lesson) => lessons.has(Number(lesson));
