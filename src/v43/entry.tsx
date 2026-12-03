import { registerRoot, Composition } from "remotion";
import "../index.css";
import "../fonts";
import { V43Video, V43Silent, V43Look, V43_FRAMES, V43_LOOK } from "./Video";
import { V43Thumb1, V43Thumb2, V43Thumb3 } from "./Thumb";

registerRoot(() => (
  <>
    <Composition id="V43" component={V43Video} durationInFrames={V43_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="V43-Silent" component={V43Silent} durationInFrames={V43_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="V43-Look" component={V43Look} durationInFrames={V43_LOOK.length} fps={30} width={1920} height={1080} />
    <Composition id="V43-Thumb1" component={V43Thumb1} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="V43-Thumb2" component={V43Thumb2} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="V43-Thumb3" component={V43Thumb3} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
));
