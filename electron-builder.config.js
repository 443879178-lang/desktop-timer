/**
 * @type {import('electron-builder').Configuration}
 */
module.exports = {
    appId: 'com.desktop-timer.app',
    productName: 'DesktopTimer',
    directories: {
        output: 'release',
        buildResources: 'buildResources'
    },
    files: [
        'out/**/*'
    ],
    win: {
        icon: 'buildResources/icon.ico',
        // Requirement 5.1: single executable, no external runtime needed
        target: [
            {
                target: 'portable',
                arch: ['x64']
            }
        ],
        // Requirement 5.1: artifact name for the portable exe
        artifactName: 'DesktopTimer-portable.exe'
    },
    // Requirement 5.2: portable settings — data stays alongside the exe
    // electron-builder sets PORTABLE_EXECUTABLE_DIR env var at runtime,
    // which points to the directory containing the exe.
    // store.ts reads process.execPath to derive the same path.
    portable: {
        artifactName: 'DesktopTimer-portable.exe'
    }
}
