// Separate entry for the look-upgrade prototype, so the shared Root.tsx is untouched.
// npx remotion still src/looklab/index.ts LookLab out.png --props='{"look":"new","cam":"medium","props":true}'
import {registerRoot} from 'remotion';
import {LookRoot} from './Root';
registerRoot(LookRoot);
