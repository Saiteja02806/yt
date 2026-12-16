// Render on the NVIDIA RTX 4050, always.
// Remotion's own bundled chrome-headless-shell gets the AMD Radeon 740M from Windows (checked 15 Nov 2026 with the
// GpuCheck composition). The installed Chrome has a Windows graphics preference for the NVIDIA card, so every
// render and still uses it, through ANGLE (Direct3D 11).
import {Config} from '@remotion/cli/config';

Config.setBrowserExecutable('C:/Program Files/Google/Chrome/Application/chrome.exe');
Config.setChromiumOpenGlRenderer('angle');
