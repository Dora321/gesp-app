// Keep the route check independent of the lazy question bank.
const EXIT_CHECK_PATH = /^\/hardware\/(?:arduino|esp32)\/(?:[1-9]|1[0-6])$/;

export function hasScienceExitCheck(path) {
    return EXIT_CHECK_PATH.test(path);
}
