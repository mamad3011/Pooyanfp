import "./index.css";
import "./fonts";
import { Composition } from "remotion";
import { V97Edit, V97_FRAMES } from "./v97/Edit";
import { TradingRoom, ROOM_FRAMES } from "./v97/TradingRoom";
import { V97Showcase, V97_SHOW_FRAMES } from "./v97/Showcase";
import { V97Hook, V97HookSilent, V97_FPS, V97_HOOK_FRAMES } from "./v97/Hook";
import { V33Edit, V33_FPS, V33_FRAMES } from "./v33/Edit";
import { V34Edit, V34_FPS, V34_FRAMES } from "./v34/Edit";
import { V35Edit, V35_FPS, V35_FRAMES } from "./v35/Edit";
import { V36Look } from "./v36/Look";
import { DaricheStories } from "./daricheh-stories/Story";
import { DaricheBrand } from "./daricheh-brand/Brand";
import { DaricheCarousels } from "./daricheh-carousel/Carousel";
import { BrainMapStills } from "./daricheh-brainmap/BrainMap";
import { V39Full, V39Look, V39Silent, V39_FPS, V39_FRAMES, V39_LOOK } from "./v39/Edit";
import { V39SFull, V39SLook, V39SSilent, V39S_FRAMES, V39S_LOOK } from "./v39/Sculpt";
import { V39AFull, V39ALook, V39ASilent, V39A_FRAMES, V39A_LOOK } from "./v39/Ai";
import { V39MFull, V39MLook, V39MSilent, V39M_FRAMES, V39M_LOOK } from "./v39/Modern";
import { OneCover, OneFull, OneLook, OneSilent, ONE_FRAMES, ONE_LOOK } from "./v39/One";
import { NeuroFull, NeuroLook, NeuroSilent, N_FRAMES, NEURO_LOOK } from "./v39/Neuro";
import { LineTest, LINE_FRAMES } from "./v39/Line";
import { LineFull, LF_FRAMES } from "./v39/LineFull";
import { B05Full, B05Look, B05Silent, B05_FRAMES, B05_LOOK } from "./v95/Edit";
import { B05Cover } from "./v95/Cover";
import { B06Cover } from "./v96/Cover";
import { B06Full, B06Look, B06Silent, B06_FRAMES, B06_LOOK } from "./v96/Edit";
import { V37Full, V37Look, V37Silent, V37_FPS, V37_FRAMES, V37_LOOK } from "./v37/Edit";
import { V36EditLook, V36Full, V36Silent, V36_FPS, V36_FRAMES, V36_LOOK } from "./v36/Edit";
import { LAUNCH_DEMO_FRAMES, LaunchReelDemo } from "./styles/launch-reel/Demo";
import { DEMO_FRAMES, PaperBlueprintDemo } from "./styles/paper-blueprint/Demo";
import { LightSwarmDemo, SWARM_DEMO_FRAMES } from "./styles/light-swarm";
import { DOC_DEMO_FRAMES, DocumentaryDemo, DocumentaryWorlds, WORLD_LOOKS } from "./styles/documentary";
import { STARTER_FRAMES, StarterVideo } from "./styles/documentary/starter/Video";
import { HOLO_FPS, HOLO_FRAMES, HOLO_LOOK, HoloVideo } from "./styles/hologram-hud";
import { ATOMIC_FPS, ATOMIC_FRAMES, ATOMIC_LOOK, AtomicVideo } from "./styles/atomic-age";
import { REEL_FPS, REEL_FRAMES, REEL_LOOK, ReelVideo } from "./styles/test-reel";
import { STICK_FPS, STICK_FRAMES, StickVideo } from "./styles/stick-toon";
import { SAT_FPS, SAT_FRAMES, SatelliteVideo } from "./styles/satellite-explainer";
import { COSMIC_FPS, COSMIC_FRAMES, COSMIC_LOOK, CosmicVideo } from "./styles/cosmic-web";
import { FLAP_FPS, FLAP_FRAMES, FLAP_LOOK, FlapVideo } from "./styles/split-flap";
import { LIGHTLOGO_FPS, LIGHTLOGO_FRAMES, LIGHTLOGO_LOOK, LightLogoVideo } from "./styles/light-logo";
import { DESK_FPS, DESK_FRAMES, DESK_LOOK, DeskVideo } from "./styles/studio-desk";
import { ArtMotionCompositions } from "./styles/art-motion";
import { FootageReelComps } from "./footage-starter/FootageReel";
import { CAROUSEL_SAMPLE, Carousel, THUMB_SAMPLE, Thumbnail } from "./publish/Cards";
import { V01Thumb } from "./v01/Thumb";
import { V01ThumbA, V01ThumbB } from "./v01/Thumb2";
import { V03Look, V03Video, V03_FPS, V03_FRAMES, V03_LOOK } from "./v03/Video";
import { V03VoVideo, V03VO_FRAMES } from "./v03/VoVideo";
import { V04Cover, V04Cover2, V04Cover3 } from "./v04/Cover";
import { V04Look, V04Video, V04_FPS, V04_FRAMES, V04_LOOK } from "./v04/Video";
import { V06Look, V06Video, V06_FPS, V06_FRAMES, V06_LOOK } from "./v06/Video";
import { Vibe, VIBE_FPS, VIBE_FRAMES } from "./vibe/Vibe";
import { V10Look, V10Video, V10_FPS, V10_FRAMES, V10_LOOK } from "./v10/Video";
import { V12Look, V12Video, V12_FPS, V12_FRAMES, V12_LOOK } from "./v12/Video";
import { V13Edit, V13Look, V13_FPS, V13_FRAMES, V13_LOOK } from "./v13/Edit";
import { V15Video, V15Look, V15_FPS, V15_FRAMES, V15_LOOK } from "./v15/Video";
import { StoryD1, StoryD2, StoryD3, StoryD4, StoryD5, StoryD6, StoryD7, StoryD8, D1_DUR, D2_DUR, D3_DUR, D4_DUR, D5_DUR, D6_DUR, D7_DUR, D8_DUR, StoryD9, StoryD10, D9_DUR, D10_DUR, D_FPS, StoryD11, D11_DUR, StoryD12, D12_DUR, StoryD13, D13_DUR, StoryD14, D14_DUR, StoryD15, D15_DUR, StoryD16, D16_DUR, StoryD17, D17_DUR, StoryD18, D18_DUR, StoryD19, D19_DUR, StoryD20, D20_DUR, StoryD21, D21_DUR, StoryD22, D22_DUR, StoryD23, D23_DUR, StoryD24, D24_DUR, StoryD25, D25_DUR, StoryD26, D26_DUR, StoryD27, D27_DUR, StoryD28, D28_DUR, StoryD29, D29_DUR, StoryD30, D30_DUR, StoryD31, D31_DUR, StoryD32, D32_DUR, StoryD33, D33_DUR, StoryD34, D34_DUR } from "./stories/Daily";
import { V15Cover, V15CoverB } from "./v15/Cover";
import { V17Video, V17Look, V17_FPS, V17_FRAMES, V17_LOOK } from "./v17/Video";
import { V17Cover } from "./v17/Cover";
import { V19Cover } from "./v19/Cover";
import { V23Cover } from "./v23/Cover";
import { V28Film, V28Look, V28_FRAMES, V28_FPS, V28_LOOK } from "./v28/Film";
import { V27Film, V27FilmLook, V27F_FRAMES, V27F_LOOK } from "./v27/Film3D";
import { V27Rooftop3D, V27Rooftop3DGold, V27_3D_FRAMES } from "./v27/Rooftop3D";
import { V27Video, V27Look, V27_FPS, V27_FRAMES, V27_LOOK } from "./v27/Video";
import { V29Video, V29Look, V29_FPS, V29_FRAMES, V29_LOOK } from "./v29/Video";
import { V29Cover, V29CoverB } from "./v29/Cover";
import { V30Video, V30Look, V30_FPS, V30_FRAMES, V30_LOOK } from "./v30/Video";
import { V30Cover } from "./v30/Cover";
import { V38Video, V38Look, V38_FPS, V38_FRAMES, V38_LOOK } from "./v38/Video";
import { V38Cover } from "./v38/Cover";
import { V40Video, V40Look, V40_FPS, V40_FRAMES, V40_LOOK } from "./v40/Video";
import { V40Cover } from "./v40/Cover";
import { StoryBatch, BATCH_DUR } from "./stories/Batch";
import { V40AHook, V40AHookLook, V40A_FPS, V40A_HOOK_LOOK, HOOK_DUR } from "./v40a/Video";
import { V40AHook2, V40AHook2Look, HOOK2_LOOK, HOOK2_DUR } from "./v40a/Hook2";
import { V40BHook, V40BHookLook, V40B_HOOK_LOOK, V40B_HOOK_DUR } from "./v40b/Hook";
import { V40BHook2, V40BHook2Look, V40B_HOOK2_LOOK, V40B_HOOK2_DUR } from "./v40b/Hook2";
import { V40BReel, V40BReelLook, V40B_FRAMES, V40B_LOOK } from "./v40b/Reel";
import { V26Edit, V26Look, V26_FPS, V26_FRAMES, V26_LOOK } from "./v26/Edit";
import { V24Edit, V24Look, V24_FPS, V24_FRAMES, V24_LOOK } from "./v24/Edit";
import { ZehnTest } from "./zehn/Test";
import { ZehnEp01Flat, ZehnEp01FlatLook, ZF_FRAMES, ZF_LOOK } from "./zehn/Ep01Flat";
import { ZehnEp01_3D, ZehnEp01_3DLook, Z3_FRAMES, Z3_LOOK } from "./zehn/Ep01_3D";
import { ZehnEp01, ZehnEp01Look, ZE01_FRAMES, ZE01_LOOK } from "./zehn/Ep01";
import { ZehnDuo, ZehnDuoLook, DUO_FRAMES, DUO_LOOK } from "./zehn/Duo";
import { V25Video, V25Look, V25Cover, V25_FPS, V25_FRAMES, V25_LOOK } from "./v25/Video";
import { V23Video, V23Look, V23_FPS, V23_FRAMES, V23_LOOK } from "./v23/Video";
import { V18Video, V18Look, V18_FPS, V18_FRAMES, V18_LOOK } from "./v18/Video";
import { V18BVideo, V18BLook, V18B_FPS, V18B_FRAMES, V18B_LOOK } from "./v18/Legend";
import { V19Video, V19Look, V19_FPS, V19_FRAMES, V19_LOOK } from "./v19/Video";
import { Facto01, Facto01Silent, FactoAvatar, F21_FPS, F21_FRAMES } from "./v21/Facto01";
import { V16Comps } from "./v16/Video";
import { ShopComps } from "./vshop01/ShopReel";
import { PatrolComps } from "./vpatrol/Patrol";
import { V15Footage, V15FootageLook, V15F_FPS, V15F_FRAMES, V15F_LOOK } from "./v15/Footage";
import { StoryS1, StoryS2, StoryS3, StoryS4, StoryS5, S1_DUR, S2_DUR, S3_DUR, S4_DUR, S5_DUR, ST_FPS } from "./v15/Stories";
import { V08Look, V08Video, V08_FPS, V08_FRAMES, V08_LOOK } from "./v08/Video";
import { V20Look, V20Silent, V20Video, V20_FPS, V20_FRAMES, V20_LOOK } from "./v20/Video";
import { V22Look, V22Silent, V22Video, V22_FPS, V22_FRAMES, V22_LOOK } from "./v22/Video";
import { V09ShortA, V09ShortB, shortFrames as v09ShortFrames } from "./v09/Shorts";
import { V20ShortA, V20ShortB, V20ShortC, shortFrames as v20ShortFrames } from "./v20/Shorts";
import { V41Video, V41Silent, V41Look, V41_FRAMES, V41_LOOK } from "./v41/Video";
import { V42Video, V42Silent, V42Look, V42_FRAMES, V42_LOOK } from "./v42/Video";
import { V43Video, V43Silent, V43Look, V43_FRAMES, V43_LOOK } from "./v43/Video";
import { V43Thumb1, V43Thumb2, V43Thumb3 } from "./v43/Thumb";
import { V41ShortA, v41ShortFrames } from "./v41/Shorts";
import { V22ShortA, V22ShortB, V22ShortC, V22ShortD, V22ShortE, V22ShortF, shortFrames as v22ShortFrames } from "./v22/Shorts";
import { V09Look, V09Silent, V09Video, V09_FPS, V09_FRAMES, V09_LOOK } from "./v09/Video";
import { V05Look, V05Silent, V05Video, V05_FPS, V05_FRAMES, V05_LOOK } from "./v05/Video";
import { V05ThumbA, V05ThumbB } from "./v05/Thumb";
import { V05ShortA, V05ShortB, V05ShortC, shortFrames } from "./v05/Shorts";
import { V02Silent, V02Video, V02_FPS, V02_FRAMES } from "./v02/Video";
import { LOOK as V01_LOOK, V01Look, V01Silent, V01Video, V01_FPS, V01_FRAMES } from "./v01/Video";

// Every video = one <Composition>. The style demos below are the reference films / starter templates (see STYLES.md).
// They play silent: the films’ narration, music and effects are not shipped — each style’s pipeline/ folder says how to make yours.
// For each video of yours, register three: the film (with audio, for the Studio), "-Silent" (to render, then mux the
// mix) and "-Look" (a list of still times, to check frames cheaply before a full render).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="V97-Showcase" component={V97Showcase} durationInFrames={V97_SHOW_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V97-Room" component={TradingRoom} durationInFrames={ROOM_FRAMES} fps={30} width={540} height={960} />
      <Composition id="V97-Edit" component={V97Edit} durationInFrames={V97_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V97-Hook" component={V97Hook} durationInFrames={V97_HOOK_FRAMES} fps={V97_FPS} width={1080} height={1920} />
      <Composition id="V97-Hook-Silent" component={V97HookSilent} durationInFrames={V97_HOOK_FRAMES} fps={V97_FPS} width={1080} height={1920} />
      {/* vertical narrated styles — demo = the reference film itself (silent) */}
      <Composition id="Style-HologramHUD" component={HoloVideo} durationInFrames={HOLO_FRAMES} fps={HOLO_FPS} width={1080} height={1920} />
      <Composition id="Style-HologramHUD-Look" component={HoloVideo} durationInFrames={HOLO_LOOK.length} fps={HOLO_FPS} width={1080} height={1920} defaultProps={{ times: HOLO_LOOK }} />
      <Composition id="Style-AtomicAge" component={AtomicVideo} durationInFrames={ATOMIC_FRAMES} fps={ATOMIC_FPS} width={1080} height={1920} />
      <Composition id="Style-AtomicAge-Look" component={AtomicVideo} durationInFrames={ATOMIC_LOOK.length} fps={ATOMIC_FPS} width={1080} height={1920} defaultProps={{ times: ATOMIC_LOOK }} />
      <Composition id="Style-TestReel" component={ReelVideo} durationInFrames={REEL_FRAMES} fps={REEL_FPS} width={1080} height={1920} />
      <Composition id="Style-TestReel-Look" component={ReelVideo} durationInFrames={REEL_LOOK.length} fps={REEL_FPS} width={1080} height={1920} defaultProps={{ times: REEL_LOOK }} />
      <Composition id="Style-Satellite" component={SatelliteVideo} durationInFrames={SAT_FRAMES} fps={SAT_FPS} width={1080} height={1920} />
      <Composition id="Style-StickToon" component={StickVideo} durationInFrames={STICK_FRAMES} fps={STICK_FPS} width={1080} height={1920} />
      <Composition id="Style-LaunchReel" component={LaunchReelDemo} durationInFrames={LAUNCH_DEMO_FRAMES} fps={30} width={1080} height={1920} />
      {/* Studio Desk: the course reel; your footage goes in demo/lib.ts → MEDIA (empty slots show placeholders) */}
      <Composition id="Style-StudioDesk" component={DeskVideo} durationInFrames={DESK_FRAMES} fps={DESK_FPS} width={1080} height={1920} />
      <Composition id="Style-StudioDesk-Look" component={DeskVideo} durationInFrames={DESK_LOOK.length} fps={DESK_FPS} width={1080} height={1920} defaultProps={{ times: DESK_LOOK }} />
      {/* horizontal */}
      <Composition id="Style-PaperBlueprint" component={PaperBlueprintDemo} durationInFrames={DEMO_FRAMES} fps={30} width={1920} height={1080} />
      {/* two-voice documentary (Canvas 2D): Starter = template for any topic · Worlds = 8 ready places · Documentary = reference-content demo */}
      <Composition id="Style-Documentary-Starter" component={StarterVideo} durationInFrames={STARTER_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Style-Documentary-Worlds" component={DocumentaryWorlds} durationInFrames={WORLD_LOOKS} fps={30} width={1920} height={1080} />
      <Composition id="Style-Documentary" component={DocumentaryDemo} durationInFrames={DOC_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      {/* 3D: render with --gl=angle --concurrency=1 (cosmic-web also --timeout=300000; build its data first: node tools/v18-web.mjs && node tools/v18-zel.mjs) */}
      <Composition id="Style-LightSwarm" component={LightSwarmDemo} durationInFrames={SWARM_DEMO_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Style-CosmicWeb" component={CosmicVideo} durationInFrames={COSMIC_FRAMES} fps={COSMIC_FPS} width={1920} height={1080} />
      <Composition id="Style-CosmicWeb-Look" component={CosmicVideo} durationInFrames={COSMIC_LOOK.length} fps={COSMIC_FPS} width={1920} height={1080} defaultProps={{ stills: true }} />
      {/* 3D on the beat: a split-flap board (countdowns, launches) and a logo written in light (brand intros). For a 4K master register the same component at 3840×2160. */}
      <Composition id="Style-SplitFlap" component={FlapVideo} durationInFrames={FLAP_FRAMES} fps={FLAP_FPS} width={1920} height={1080} />
      <Composition id="Style-SplitFlap-Look" component={FlapVideo} durationInFrames={FLAP_LOOK.length} fps={FLAP_FPS} width={1920} height={1080} defaultProps={{ times: FLAP_LOOK }} />
      <Composition id="Style-LightLogo" component={LightLogoVideo} durationInFrames={LIGHTLOGO_FRAMES} fps={LIGHTLOGO_FPS} width={1920} height={1080} />
      <Composition id="Style-LightLogo-Look" component={LightLogoVideo} durationInFrames={LIGHTLOGO_LOOK.length} fps={LIGHTLOGO_FPS} width={1920} height={1080} defaultProps={{ times: LIGHTLOGO_LOOK }} />
      {/* v2 · Art Motion: 36 moving-painting styles (Art-<Style>) + 9 explainer grammars (Explainer-<Style>) + Art-Story / Art-Poem / Art-Journey.
          Card: styles/art-motion.md. Your video: cp src/art-starter/StoryVideo.tsx src/v01/Video.tsx → import { V01 } from "./v01/Video"; <V01 /> */}
      <ArtMotionCompositions />
      <V16Comps />
      <ShopComps />
      <PatrolComps />
      <FootageReelComps />
      {/* publishing stills (PUBLISH.md): YouTube thumbnail, reel/Short cover, Instagram carousel (frame i = slide i). Pass your text with --props */}
      <Composition id="Publish-Thumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={THUMB_SAMPLE} />
      <Composition id="Publish-Cover" component={Thumbnail} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={THUMB_SAMPLE} />
      <Composition id="Publish-Carousel" component={Carousel} durationInFrames={CAROUSEL_SAMPLE.slides.length} fps={30} width={1080} height={1350} defaultProps={CAROUSEL_SAMPLE}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, props.slides.length) })} />
      <Composition id="V09" component={V09Video} durationInFrames={V09_FRAMES} fps={V09_FPS} width={1920} height={1080} />
      <Composition id="V09-Silent" component={V09Silent} durationInFrames={V09_FRAMES} fps={V09_FPS} width={1920} height={1080} />
      <Composition id="V20" component={V20Video} durationInFrames={V20_FRAMES} fps={V20_FPS} width={1920} height={1080} />
      <Composition id="V20-Silent" component={V20Silent} durationInFrames={V20_FRAMES} fps={V20_FPS} width={1920} height={1080} />
      <Composition id="V20-Look" component={V20Look} durationInFrames={V20_LOOK.length} fps={V20_FPS} width={1920} height={1080} />
      <Composition id="V22" component={V22Video} durationInFrames={V22_FRAMES} fps={V22_FPS} width={1920} height={1080} />
      <Composition id="V22-Silent" component={V22Silent} durationInFrames={V22_FRAMES} fps={V22_FPS} width={1920} height={1080} />
      <Composition id="V22-Look" component={V22Look} durationInFrames={V22_LOOK.length} fps={V22_FPS} width={1920} height={1080} />
      <Composition id="V09-ShortA" component={V09ShortA} durationInFrames={v09ShortFrames("a")} fps={V09_FPS} width={1080} height={1920} />
      <Composition id="V09-ShortB" component={V09ShortB} durationInFrames={v09ShortFrames("b")} fps={V09_FPS} width={1080} height={1920} />
      <Composition id="V20-ShortA" component={V20ShortA} durationInFrames={v20ShortFrames("a")} fps={30} width={1080} height={1920} />
      <Composition id="V20-ShortB" component={V20ShortB} durationInFrames={v20ShortFrames("b")} fps={30} width={1080} height={1920} />
      <Composition id="V20-ShortC" component={V20ShortC} durationInFrames={v20ShortFrames("c")} fps={30} width={1080} height={1920} />
      <Composition id="V42" component={V42Video} durationInFrames={V42_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V42-Silent" component={V42Silent} durationInFrames={V42_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V42-Look" component={V42Look} durationInFrames={V42_LOOK.length} fps={30} width={1920} height={1080} />
      <Composition id="V43" component={V43Video} durationInFrames={V43_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V43-Silent" component={V43Silent} durationInFrames={V43_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V43-Look" component={V43Look} durationInFrames={V43_LOOK.length} fps={30} width={1920} height={1080} />
      <Composition id="V43-Thumb1" component={V43Thumb1} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="V43-Thumb2" component={V43Thumb2} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="V43-Thumb3" component={V43Thumb3} durationInFrames={1} fps={30} width={1280} height={720} />
      <Composition id="V41-ShortA" component={V41ShortA} durationInFrames={v41ShortFrames("a")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortA" component={V22ShortA} durationInFrames={v22ShortFrames("a")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortB" component={V22ShortB} durationInFrames={v22ShortFrames("b")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortC" component={V22ShortC} durationInFrames={v22ShortFrames("c")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortD" component={V22ShortD} durationInFrames={v22ShortFrames("d")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortE" component={V22ShortE} durationInFrames={v22ShortFrames("e")} fps={30} width={1080} height={1920} />
      <Composition id="V22-ShortF" component={V22ShortF} durationInFrames={v22ShortFrames("f")} fps={30} width={1080} height={1920} />
      <Composition id="V41" component={V41Video} durationInFrames={V41_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V41-Silent" component={V41Silent} durationInFrames={V41_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="V41-Look" component={V41Look} durationInFrames={V41_LOOK.length} fps={30} width={1920} height={1080} />
      <Composition id="V09-Look" component={V09Look} durationInFrames={V09_LOOK.length} fps={V09_FPS} width={1920} height={1080} />
      <Composition id="V05" component={V05Video} durationInFrames={V05_FRAMES} fps={V05_FPS} width={1920} height={1080} />
      <Composition id="V05-Silent" component={V05Silent} durationInFrames={V05_FRAMES} fps={V05_FPS} width={1920} height={1080} />
      <Composition id="V05-ThumbA" component={V05ThumbA} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="V05-ThumbB" component={V05ThumbB} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="V05-ShortA" component={V05ShortA} durationInFrames={shortFrames("a")} fps={30} width={1080} height={1920} />
      <Composition id="V05-ShortB" component={V05ShortB} durationInFrames={shortFrames("b")} fps={30} width={1080} height={1920} />
      <Composition id="V05-ShortC" component={V05ShortC} durationInFrames={shortFrames("c")} fps={30} width={1080} height={1920} />
      <Composition id="V05-Look" component={V05Look} durationInFrames={V05_LOOK.length} fps={V05_FPS} width={1920} height={1080} />
      <Composition id="V33-Silent" component={V33Edit} durationInFrames={V33_FRAMES} fps={V33_FPS} width={1080} height={1920} />
      <Composition id="V34-Silent" component={V34Edit} durationInFrames={V34_FRAMES} fps={V34_FPS} width={1080} height={1920} />
      <Composition id="V35-Silent" component={V35Edit} durationInFrames={V35_FRAMES} fps={V35_FPS} width={1080} height={1920} />
      <Composition id="V36-Silent" component={V36Silent} durationInFrames={V36_FRAMES} fps={V36_FPS} width={1080} height={1920} />
      <Composition id="V36" component={V36Full} durationInFrames={V36_FRAMES} fps={V36_FPS} width={1080} height={1920} />
      <Composition id="V36-EditLook" component={V36EditLook} durationInFrames={V36_LOOK.length} fps={V36_FPS} width={1080} height={1920} />
      <DaricheStories />
      <DaricheBrand />
      <DaricheCarousels />
      <BrainMapStills />
      <Composition id="V39-Silent" component={V39Silent} durationInFrames={V39_FRAMES} fps={V39_FPS} width={1080} height={1920} />
      <Composition id="V39" component={V39Full} durationInFrames={V39_FRAMES} fps={V39_FPS} width={1080} height={1920} />
      <Composition id="V39A-Silent" component={V39ASilent} durationInFrames={V39A_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39A" component={V39AFull} durationInFrames={V39A_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39A-Look" component={V39ALook} durationInFrames={V39A_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V39M-Silent" component={V39MSilent} durationInFrames={V39M_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39M" component={V39MFull} durationInFrames={V39M_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39M-Look" component={V39MLook} durationInFrames={V39M_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Bug03-Silent" component={OneSilent} durationInFrames={ONE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug03" component={OneFull} durationInFrames={ONE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug03-Look" component={OneLook} durationInFrames={ONE_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Bug03-Cover" component={OneCover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="Bug03N-Silent" component={NeuroSilent} durationInFrames={N_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug03N" component={NeuroFull} durationInFrames={N_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug03N-Look" component={NeuroLook} durationInFrames={NEURO_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Bug06-Silent" component={B06Silent} durationInFrames={B06_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug06" component={B06Full} durationInFrames={B06_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug06-Look" component={B06Look} durationInFrames={B06_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Bug06-Cover" component={B06Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="Bug05-Cover" component={B05Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="Bug05-Silent" component={B05Silent} durationInFrames={B05_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug05" component={B05Full} durationInFrames={B05_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Bug05-Look" component={B05Look} durationInFrames={B05_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Bug03L" component={LineFull} durationInFrames={LF_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="LineTest" component={LineTest} durationInFrames={LINE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39S-Silent" component={V39SSilent} durationInFrames={V39S_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39S" component={V39SFull} durationInFrames={V39S_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V39S-Look" component={V39SLook} durationInFrames={V39S_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V39-Look" component={V39Look} durationInFrames={V39_LOOK.length} fps={V39_FPS} width={1080} height={1920} />
      <Composition id="V37-Silent" component={V37Silent} durationInFrames={V37_FRAMES} fps={V37_FPS} width={1080} height={1920} />
      <Composition id="V37" component={V37Full} durationInFrames={V37_FRAMES} fps={V37_FPS} width={1080} height={1920} />
      <Composition id="V37-Look" component={V37Look} durationInFrames={V37_LOOK.length} fps={V37_FPS} width={1080} height={1920} />
      <Composition id="V36-Look" component={V36Look} durationInFrames={4} fps={30} width={1080} height={1920} />
      {/* your videos: <Composition id="V01" component={Video01} durationInFrames={…} fps={30} width={1080} height={1920} /> */}
      <Composition id="V01" component={V01Video} durationInFrames={V01_FRAMES} fps={V01_FPS} width={1920} height={1080} />
      <Composition id="V01-Silent" component={V01Silent} durationInFrames={V01_FRAMES} fps={V01_FPS} width={1920} height={1080} />
      <Composition id="V03-Silent" component={V03Video} durationInFrames={V03_FRAMES} fps={V03_FPS} width={1080} height={1920} />
      <Composition id="V03VO-Silent" component={V03VoVideo} durationInFrames={V03VO_FRAMES} fps={V03_FPS} width={1080} height={1920} />
      <Composition id="V06-Silent" component={V06Video} durationInFrames={V06_FRAMES} fps={V06_FPS} width={1080} height={1920} />
      <Composition id="V06-Look" component={V06Look} durationInFrames={V06_LOOK.length} fps={V06_FPS} width={1080} height={1920} />
      <Composition id="V10-Silent" component={V10Video} durationInFrames={V10_FRAMES} fps={V10_FPS} width={1080} height={1920} />
      <Composition id="V10-Look" component={V10Look} durationInFrames={V10_LOOK.length} fps={V10_FPS} width={1080} height={1920} />
      <Composition id="V12-Silent" component={V12Video} durationInFrames={V12_FRAMES} fps={V12_FPS} width={1080} height={1920} />
      <Composition id="V12-Look" component={V12Look} durationInFrames={V12_LOOK.length} fps={V12_FPS} width={1080} height={1920} />
      <Composition id="V13-Silent" component={V13Edit} durationInFrames={V13_FRAMES} fps={V13_FPS} width={1080} height={1920} />
      <Composition id="V13-Look" component={V13Look} durationInFrames={V13_LOOK.length} fps={V13_FPS} width={1080} height={1920} />
      <Composition id="V15-Silent" component={V15Video} durationInFrames={V15_FRAMES} fps={V15_FPS} width={1080} height={1920} />
      <Composition id="V15-Story1" component={StoryS1} durationInFrames={Math.round(S1_DUR * ST_FPS)} fps={ST_FPS} width={1080} height={1920} />
      <Composition id="V15-Story2" component={StoryS2} durationInFrames={Math.round(S2_DUR * ST_FPS)} fps={ST_FPS} width={1080} height={1920} />
      <Composition id="V15-Story3" component={StoryS3} durationInFrames={Math.round(S3_DUR * ST_FPS)} fps={ST_FPS} width={1080} height={1920} />
      <Composition id="V15-Story4" component={StoryS4} durationInFrames={Math.round(S4_DUR * ST_FPS)} fps={ST_FPS} width={1080} height={1920} />
      <Composition id="V15-Story5" component={StoryS5} durationInFrames={Math.round(S5_DUR * ST_FPS)} fps={ST_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story1" component={StoryD1} durationInFrames={Math.round(D1_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story2" component={StoryD2} durationInFrames={Math.round(D2_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story3" component={StoryD3} durationInFrames={Math.round(D3_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story5" component={StoryD5} durationInFrames={Math.round(D5_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story6" component={StoryD6} durationInFrames={Math.round(D6_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story7" component={StoryD7} durationInFrames={Math.round(D7_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story8" component={StoryD8} durationInFrames={Math.round(D8_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story9" component={StoryD9} durationInFrames={Math.round(D9_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story10" component={StoryD10} durationInFrames={Math.round(D10_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story11" component={StoryD11} durationInFrames={Math.round(D11_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story12" component={StoryD12} durationInFrames={Math.round(D12_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story13" component={StoryD13} durationInFrames={Math.round(D13_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story14" component={StoryD14} durationInFrames={Math.round(D14_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story15" component={StoryD15} durationInFrames={Math.round(D15_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story16" component={StoryD16} durationInFrames={Math.round(D16_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story17" component={StoryD17} durationInFrames={Math.round(D17_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story18" component={StoryD18} durationInFrames={Math.round(D18_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story19" component={StoryD19} durationInFrames={Math.round(D19_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story20" component={StoryD20} durationInFrames={Math.round(D20_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story21" component={StoryD21} durationInFrames={Math.round(D21_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story22" component={StoryD22} durationInFrames={Math.round(D22_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story23" component={StoryD23} durationInFrames={Math.round(D23_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story24" component={StoryD24} durationInFrames={Math.round(D24_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story25" component={StoryD25} durationInFrames={Math.round(D25_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story26" component={StoryD26} durationInFrames={Math.round(D26_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story27" component={StoryD27} durationInFrames={Math.round(D27_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story28" component={StoryD28} durationInFrames={Math.round(D28_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story29" component={StoryD29} durationInFrames={Math.round(D29_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story30" component={StoryD30} durationInFrames={Math.round(D30_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story31" component={StoryD31} durationInFrames={Math.round(D31_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story32" component={StoryD32} durationInFrames={Math.round(D32_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story33" component={StoryD33} durationInFrames={Math.round(D33_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Daily-Story34" component={StoryD34} durationInFrames={Math.round(D34_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="Story-Batch" component={StoryBatch} durationInFrames={BATCH_DUR * 30} fps={30} width={1080} height={1920} defaultProps={{ clip: "stories/r42b.mp4", q: "سؤال *نمونه*؟", chips: ["الف", "ب"], foot: "پاورقی" }} />
      <Composition id="Daily-Story4" component={StoryD4} durationInFrames={Math.round(D4_DUR * D_FPS)} fps={D_FPS} width={1080} height={1920} />
      <Composition id="V15-Cover" component={V15Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V15-CoverB" component={V15CoverB} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V15F-Silent" component={V15Footage} durationInFrames={V15F_FRAMES} fps={V15F_FPS} width={1080} height={1920} />
      <Composition id="V15F-Look" component={V15FootageLook} durationInFrames={V15F_LOOK.length} fps={V15F_FPS} width={1080} height={1920} />
      <Composition id="V17-Silent" component={V17Video} durationInFrames={V17_FRAMES} fps={V17_FPS} width={1080} height={1920} />
      <Composition id="V19-Silent" component={V19Video} durationInFrames={V19_FRAMES} fps={V19_FPS} width={1080} height={1920} />
      <Composition id="V28-Silent" component={V28Film} durationInFrames={V28_FRAMES} fps={V28_FPS} width={1920} height={1080} />
      <Composition id="V28-Look" component={V28Look} durationInFrames={V28_LOOK.length} fps={V28_FPS} width={1920} height={1080} />
      <Composition id="V27-3D-Silent" component={V27Film} durationInFrames={V27F_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V27-3D-Look" component={V27FilmLook} durationInFrames={V27F_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V27-3DTest" component={V27Rooftop3D} durationInFrames={V27_3D_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V27-3DTestGold" component={V27Rooftop3DGold} durationInFrames={V27_3D_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V27-Silent" component={V27Video} durationInFrames={V27_FRAMES} fps={V27_FPS} width={1080} height={1920} />
      <Composition id="V27-Look" component={V27Look} durationInFrames={V27_LOOK.length} fps={V27_FPS} width={1080} height={1920} />
      <Composition id="V29-Silent" component={V29Video} durationInFrames={V29_FRAMES} fps={V29_FPS} width={1080} height={1920} />
      <Composition id="V29-Cover" component={V29Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V29-CoverB" component={V29CoverB} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V30-Silent" component={V30Video} durationInFrames={V30_FRAMES} fps={V30_FPS} width={1080} height={1920} />
      <Composition id="V30-Cover" component={V30Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V38-Silent" component={V38Video} durationInFrames={V38_FRAMES} fps={V38_FPS} width={1080} height={1920} />
      <Composition id="V38-Cover" component={V38Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V38-Look" component={V38Look} durationInFrames={V38_LOOK.length} fps={V38_FPS} width={1080} height={1920} />
      <Composition id="V40-Silent" component={V40Video} durationInFrames={V40_FRAMES} fps={V40_FPS} width={1080} height={1920} />
      <Composition id="V40-Cover" component={V40Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V40-Look" component={V40Look} durationInFrames={V40_LOOK.length} fps={V40_FPS} width={1080} height={1920} />
      <Composition id="V40A-Hook" component={V40AHook} durationInFrames={Math.round(HOOK_DUR * V40A_FPS)} fps={V40A_FPS} width={1080} height={1920} />
      <Composition id="V40A-HookLook" component={V40AHookLook} durationInFrames={V40A_HOOK_LOOK.length} fps={V40A_FPS} width={1080} height={1920} />
      <Composition id="V40A-Hook2" component={V40AHook2} durationInFrames={Math.round(HOOK2_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V40A-Hook2Look" component={V40AHook2Look} durationInFrames={HOOK2_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V40B-Hook" component={V40BHook} durationInFrames={Math.round(V40B_HOOK_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V40B-HookLook" component={V40BHookLook} durationInFrames={V40B_HOOK_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V40B-Hook2" component={V40BHook2} durationInFrames={Math.round(V40B_HOOK2_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V40B-Hook2Look" component={V40BHook2Look} durationInFrames={V40B_HOOK2_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V40B-Silent" component={V40BReel} durationInFrames={V40B_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="V40B-Look" component={V40BReelLook} durationInFrames={V40B_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="V30-Look" component={V30Look} durationInFrames={V30_LOOK.length} fps={V30_FPS} width={1080} height={1920} />
      <Composition id="V29-Look" component={V29Look} durationInFrames={V29_LOOK.length} fps={V29_FPS} width={1080} height={1920} />
      <Composition id="V26-Silent" component={V26Edit} durationInFrames={V26_FRAMES} fps={V26_FPS} width={1080} height={1920} />
      <Composition id="V26-Look" component={V26Look} durationInFrames={V26_LOOK.length} fps={V26_FPS} width={1080} height={1920} />
      <Composition id="V24-Silent" component={V24Edit} durationInFrames={V24_FRAMES} fps={V24_FPS} width={1080} height={1920} />
      <Composition id="V24-Look" component={V24Look} durationInFrames={V24_LOOK.length} fps={V24_FPS} width={1080} height={1920} />
      <Composition id="Zehn01-Silent" component={ZehnEp01} durationInFrames={ZE01_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Zehn01-Look" component={ZehnEp01Look} durationInFrames={ZE01_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Zehn01-3D" component={ZehnEp01_3D} durationInFrames={Z3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Zehn01-3D-Look" component={ZehnEp01_3DLook} durationInFrames={Z3_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Zehn01-Flat" component={ZehnEp01Flat} durationInFrames={ZF_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Zehn01-Flat-Look" component={ZehnEp01FlatLook} durationInFrames={ZF_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="ZehnDuo-Silent" component={ZehnDuo} durationInFrames={DUO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ZehnDuo-Look" component={ZehnDuoLook} durationInFrames={DUO_LOOK.length} fps={30} width={1080} height={1920} />
      <Composition id="Zehn-Test" component={ZehnTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="V25-Silent" component={V25Video} durationInFrames={V25_FRAMES} fps={V25_FPS} width={1080} height={1920} />
      <Composition id="V25-Cover" component={V25Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V25-Look" component={V25Look} durationInFrames={V25_LOOK.length} fps={V25_FPS} width={1080} height={1920} />
      <Composition id="V23-Cover" component={V23Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V23-Silent" component={V23Video} durationInFrames={V23_FRAMES} fps={V23_FPS} width={1080} height={1920} />
      <Composition id="V23-Look" component={V23Look} durationInFrames={V23_LOOK.length} fps={V23_FPS} width={1080} height={1920} />
      <Composition id="V19-Cover" component={V19Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V19-Look" component={V19Look} durationInFrames={V19_LOOK.length} fps={V19_FPS} width={1080} height={1920} />
      <Composition id="F21" component={Facto01} durationInFrames={F21_FRAMES} fps={F21_FPS} width={1080} height={1920} />
      <Composition id="F21-Silent" component={Facto01Silent} durationInFrames={F21_FRAMES} fps={F21_FPS} width={1080} height={1920} />
      <Composition id="Facto-Avatar" component={FactoAvatar} durationInFrames={1} fps={30} width={1080} height={1080} />
      <Composition id="V18B-Silent" component={V18BVideo} durationInFrames={V18B_FRAMES} fps={V18B_FPS} width={1080} height={1920} />
      <Composition id="V18B-Look" component={V18BLook} durationInFrames={V18B_LOOK.length} fps={V18B_FPS} width={1080} height={1920} />
      <Composition id="V18-Silent" component={V18Video} durationInFrames={V18_FRAMES} fps={V18_FPS} width={1080} height={1920} />
      <Composition id="V18-Look" component={V18Look} durationInFrames={V18_LOOK.length} fps={V18_FPS} width={1080} height={1920} />
      <Composition id="V17-Cover" component={V17Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V17-Look" component={V17Look} durationInFrames={V17_LOOK.length} fps={V17_FPS} width={1080} height={1920} />
      <Composition id="V15-Look" component={V15Look} durationInFrames={V15_LOOK.length} fps={V15_FPS} width={1080} height={1920} />
      <Composition id="Vibe-Xantia" component={Vibe} durationInFrames={VIBE_FRAMES} fps={VIBE_FPS} width={1080} height={1920} />
      <Composition id="V08-Silent" component={V08Video} durationInFrames={V08_FRAMES} fps={V08_FPS} width={1080} height={1920} />
      <Composition id="V08-Look" component={V08Look} durationInFrames={V08_LOOK.length} fps={V08_FPS} width={1080} height={1920} />
      <Composition id="V04-Silent" component={V04Video} durationInFrames={V04_FRAMES} fps={V04_FPS} width={1080} height={1920} />
      <Composition id="V04-Cover3" component={V04Cover3} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V04-Cover2" component={V04Cover2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V04-Cover" component={V04Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V04-Look" component={V04Look} durationInFrames={V04_LOOK.length} fps={V04_FPS} width={1080} height={1920} />
      <Composition id="V03-Look" component={V03Look} durationInFrames={V03_LOOK.length} fps={V03_FPS} width={1080} height={1920} />
      <Composition id="V02" component={V02Video} durationInFrames={V02_FRAMES} fps={V02_FPS} width={1080} height={1920} />
      <Composition id="V02-Silent" component={V02Silent} durationInFrames={V02_FRAMES} fps={V02_FPS} width={1080} height={1920} />
      <Composition id="V01-Thumb" component={V01Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="V01-ThumbA" component={V01ThumbA} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="V01-ThumbB" component={V01ThumbB} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="V01-Look" component={V01Look} durationInFrames={V01_LOOK.length} fps={V01_FPS} width={1920} height={1080} />
    </>
  );
};
