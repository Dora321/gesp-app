import { arduinoExitChecks } from './arduino.js';
import { esp32ExitChecks } from './esp32.js';

export const scienceExitChecks = {
    ...arduinoExitChecks,
    ...esp32ExitChecks,
};
