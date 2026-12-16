// @ts-nocheck
import React from 'react';
import {Composition} from 'remotion';
import {ColdOpen} from './ColdOpen';
import {Cast} from './Cast';
import {CastV2} from './CastV2';
import {Keynote3D} from './three/Keynote3D';
import {Cast3D} from './three/Sets3D';
import {Set3D} from './three/Ep1Sets';
import {HandStudy} from './three/HandStudy';
import {BrazilTest, Cast4, CastBN, BR_FRAMES} from './three/BrazilTest';
import {ShortBR, BR_SHORT_FRAMES} from './three/ShortBR';
import {ShortBN, BN_SHORT_FRAMES} from './three/ShortBN';
import {Episode1} from './three/Episode1';
import {Thumb1} from './three/Thumb1';
import {GpuCheck} from './GpuCheck';
import {OilTest} from './three/OilTest';
import {ShortLightning, LIGHT_FRAMES, LIGHT_TE_FRAMES} from './three/ShortLightning';
import {ShortCasino, CASINO_FRAMES} from './three/ShortCasino';
import {FramLineup, FramActTest} from './three/FramTest';
import {ShortFram, FRAM_FRAMES} from './three/ShortFram';
import {ShortOil, OIL_FRAMES, OIL_TE_FRAMES} from './three/ShortOil';
import {ATMProps, CastATM} from './three/ATMProps';
import {SetATM} from './three/ATMSets';
import {CooperProps, CastCooper} from './three/CooperProps';
import {SetAirport} from './three/AirportSet';
import {SetCabin} from './three/CabinSet';
import {SetLater} from './three/NightSets';
import {ShortATM, ATM_SHORT_FRAMES} from './three/ShortATM';
import {ShortCooper, ShortCooperPL, COOPER_SHORT_FRAMES} from './three/ShortCooper';
import {CastBridge} from './three/BridgeCast';
import {CastInk, CastInk3D} from './three/InkCast';
import {SetBridge} from './three/BridgeSet';
import {SetBridgeBCD} from './three/BridgeSetsBCD';
import {Cast3D as InkCast3DSheet} from './three/Ink3D';
import {ShortBridge, BRIDGE_TOTAL} from './three/ShortBridge';
import {MonaCastSheet} from './three/MonaCast';
import {MonaSet} from './three/MonaSets';
import {MonaSet2} from './three/MonaSets2';
import {MonaSalon} from './three/MonaSalon';
import {MonaSetV2} from './three/MonaSetsV2';
import {MonaSetV3} from './three/MonaSetsV3';
import {MonaScene1, SCENE1_TOTAL} from './three/MonaScene1';
import {WalkTest} from './three/WalkTest';
// import {CastNew} from './three/Cast6'; // disabled 17 Nov 2026: ./three/Cast6 does not exist, it broke every render
import {CastPL, CastPLClose, LogoPL, BoyLineup, BoyFaces, LogoBoy} from './three/PanicCastScene';
import {CastHHStyles} from './three/HHCastScene';
import {YardPL} from './three/PanicYardScene';
import {ShortPL, PL_FRAMES, PL_TE_FRAMES, ShortPLCheck} from './three/ShortPL';
import {DanCastLineup, DanExpressions, DanTurnaround, DanAssetPack} from './three/DanSaundersSheets';
import {
  DanSet01Pub, DanSet02AtmAlley, DanSet03ServerVault,
  DanSet04JetTarmac, DanSet05Penthouse, DanSet06Therapy,
} from './three/DanSaundersSetSheets';

export const RemotionRoot = () => (
  <>
    <Composition id="ColdOpen" component={ColdOpen} durationInFrames={Math.round(52.6 * 30)} fps={30} width={1920} height={1080} />
    <Composition id="Cast" component={Cast} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="CastV2" component={CastV2} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="Keynote3D" component={Keynote3D} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{shot: 'wide'}} />
    <Composition id="Cast3D" component={Cast3D} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{scene: 'board'}} />
    <Composition id="Set3D" component={Set3D} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{set: 'floor'}} />
    <Composition id="Episode1" component={Episode1} durationInFrames={12022} fps={30} width={1920} height={1080} />
    <Composition id="HandStudy" component={HandStudy} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{shot: 'close', hands: 'v2'}} />
    <Composition id="BrazilTest" component={BrazilTest} durationInFrames={BR_FRAMES} fps={30} width={1920} height={1080} defaultProps={{only: null}} />
    <Composition id="ShortBR" component={ShortBR} durationInFrames={BR_SHORT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{from: 0, to: 48, audio: true}} />
    <Composition id="ShortBN" component={ShortBN} durationInFrames={BN_SHORT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{from: 0, to: 28, withAudio: true, withCaptions: true}} />
    <Composition id="CastBN" component={CastBN} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="CastPL" component={CastPL} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="ShortPL" component={ShortPL} durationInFrames={PL_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: true, withCaptions: true}} />
    <Composition id="ShortPLTe" component={ShortPL} durationInFrames={PL_TE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: false, withCaptions: false, telugu: true}} />
    <Composition id="ShortPLCheck" component={ShortPLCheck} durationInFrames={36} fps={30} width={1080} height={1920} />
    <Composition id="YardPL" component={YardPL} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{shot: 'wide'}} />
    <Composition id="BoyFaces" component={BoyFaces} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LogoBoy" component={LogoBoy} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="CastHHStyles" component={CastHHStyles} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BoyLineup" component={BoyLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LogoPL" component={LogoPL} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="CastPLClose" component={CastPLClose} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{shot: 'fever'}} />
    <Composition id="Cast4" component={Cast4} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="ATMProps" component={ATMProps} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'car34'}} />
    <Composition id="CastATM" component={CastATM} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{set: 'lineup'}} />
    <Composition id="SetATM" component={SetATM} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'wide'}} />
    <Composition id="ShortATM" component={ShortATM} durationInFrames={ATM_SHORT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: true, withCaptions: true}} />
    <Composition id="ShortCooper" component={ShortCooper} durationInFrames={COOPER_SHORT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: true, withCaptions: true}} />
    <Composition id="ShortCooperPL" component={ShortCooperPL} durationInFrames={COOPER_SHORT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withAudio: true, withCaptions: true}} />
    <Composition id="CastBridge" component={CastBridge} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'front'}} />
    <Composition id="CastInk" component={CastInk} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'drawn'}} />
    <Composition id="CastInk3D" component={CastInk3D} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="SetBridge" component={SetBridge} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'medium'}} />
    <Composition id="SetBridgeBCD" component={SetBridgeBCD} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'police'}} />
    <Composition id="InkCast3DSheet" component={InkCast3DSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{who: 'foreman', view: 'turn'}} />
    <Composition id="ShortBridge" component={ShortBridge} durationInFrames={BRIDGE_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="MonaCastSheet" component={MonaCastSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'lineup'}} />
    <Composition id="MonaSet" component={MonaSet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'salon'}} />
    <Composition id="MonaSet2" component={MonaSet2} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'louvre'}} />
    <Composition id="MonaSalon" component={MonaSalon} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'wide'}} />
    <Composition id="MonaSetV2" component={MonaSetV2} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'attic'}} />
    <Composition id="MonaSetV3" component={MonaSetV3} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'dealer'}} />
    <Composition id="MonaScene1" component={MonaScene1} durationInFrames={SCENE1_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="WalkTest" component={WalkTest} durationInFrames={90} fps={30} width={1280} height={720} defaultProps={{view: 'side'}} />
    {/* <Composition id="CastNew" component={CastNew} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{view: 'front'}} /> */}
    <Composition id="CooperProps" component={CooperProps} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'jet34'}} />
    <Composition id="CastCooper" component={CastCooper} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="SetAirport" component={SetAirport} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'wide'}} />
    <Composition id="SetCabin" component={SetCabin} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'aisle'}} />
    <Composition id="SetLater" component={SetLater} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 'tarmac', frame: 20}} />
    <Composition id="GpuCheck" component={GpuCheck} durationInFrames={1} fps={30} width={1200} height={200} />
    <Composition id="Thumb1" component={Thumb1} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="ShortLightning" component={ShortLightning} durationInFrames={LIGHT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ShortLightningTe" component={ShortLightning} durationInFrames={LIGHT_TE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withCaptions: false, withAudio: false, telugu: true}} />
    <Composition id="ShortFram" component={ShortFram} durationInFrames={FRAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FramLineup" component={FramLineup} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FramActTest" component={FramActTest} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="ShortCasino" component={ShortCasino} durationInFrames={CASINO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OilTest" component={OilTest} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="ShortOil" component={ShortOil} durationInFrames={OIL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ShortOilTe" component={ShortOil} durationInFrames={OIL_TE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withCaptions: false, withAudio: false, telugu: true}} />
    <Composition id="DanCastLineup" component={DanCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanExpressions" component={DanExpressions} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanTurnaround" component={DanTurnaround} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanAssetPack" component={DanAssetPack} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet01Pub" component={DanSet01Pub} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet02AtmAlley" component={DanSet02AtmAlley} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet03ServerVault" component={DanSet03ServerVault} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet04JetTarmac" component={DanSet04JetTarmac} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet05Penthouse" component={DanSet05Penthouse} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet06Therapy" component={DanSet06Therapy} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
