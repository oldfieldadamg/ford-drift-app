// Sky, light and ground colours per track theme, from the live game. Colours are screen colours, 0 to 1.
// ambSky and ambGnd light from above and below; fogDen is the fog's strength; runoff is the strip beside the road; mtn the mountains.
export const THEMES={
 fair:{skyTop:[.14,.38,.84],skyHor:[.74,.86,.96],sun:[-.45,.72,-.52],sunCol:[1.55,1.38,1.1],ambSky:[.42,.5,.62],ambGnd:[.2,.23,.16],fog:[.74,.86,.96],fogDen:.00016,
  ground:[.24,.44,.2],runoff:[.66,.58,.42],asphalt:[.17,.175,.19],mtn:[[.36,.45,.55],[.55,.66,.76]],snow:false},
 ridge:{skyTop:[.16,.22,.5],skyHor:[1,.64,.36],sun:[.78,.2,.4],sunCol:[1.7,1.0,.55],ambSky:[.34,.34,.5],ambGnd:[.22,.14,.1],fog:[.96,.62,.44],fogDen:.00018,
  ground:[.2,.3,.14],runoff:[.55,.42,.3],asphalt:[.19,.18,.2],mtn:[[.3,.2,.28],[.55,.36,.38]],snow:false},
 depot:{skyTop:[.5,.55,.62],skyHor:[.8,.82,.84],sun:[-.3,.65,.45],sunCol:[.8,.78,.75],ambSky:[.55,.58,.64],ambGnd:[.28,.28,.3],fog:[.78,.8,.83],fogDen:.00019,
  ground:[.42,.42,.4],runoff:[.5,.48,.44],asphalt:[.14,.145,.155],mtn:[[.46,.5,.56],[.62,.66,.7]],snow:false},
 ddc:{skyTop:[.18,.42,.86],skyHor:[.80,.89,.97],sun:[-.35,.78,-.45],sunCol:[1.6,1.45,1.2],ambSky:[.46,.54,.66],ambGnd:[.26,.28,.22],fog:[.80,.89,.97],fogDen:.00013,
  ground:[.30,.47,.24],runoff:[.58,.58,.56],asphalt:[.15,.155,.17],mtn:[[.40,.5,.6],[.6,.7,.8]],snow:false},
 city:{skyTop:[.22,.36,.62],skyHor:[.86,.8,.72],sun:[.55,.5,-.45],sunCol:[1.5,1.3,1.05],ambSky:[.48,.52,.6],ambGnd:[.3,.29,.27],fog:[.8,.76,.72],fogDen:.00015,
  ground:[.38,.4,.36],runoff:[.56,.55,.52],asphalt:[.16,.165,.18],mtn:[[.5,.52,.58],[.62,.64,.7]],snow:false},
 touge:{skyTop:[.2,.42,.78],skyHor:[.78,.85,.9],sun:[-.42,.66,-.6],sunCol:[1.5,1.36,1.12],ambSky:[.42,.5,.62],ambGnd:[.18,.22,.16],fog:[.72,.8,.86],fogDen:.000062,
  ground:[.17,.3,.15],runoff:[.42,.41,.38],asphalt:[.2,.2,.215],mtn:[[.3,.38,.42],[.45,.55,.62]],snow:false},
 dirt:{skyTop:[.28,.44,.72],skyHor:[.93,.82,.64],sun:[-.5,.62,.4],sunCol:[1.6,1.4,1.1],ambSky:[.5,.5,.56],ambGnd:[.32,.26,.18],fog:[.88,.8,.66],fogDen:.00017,
  ground:[.5,.43,.28],runoff:[.56,.46,.32],asphalt:[.55,.43,.3],mtn:[[.56,.42,.32],[.72,.58,.46]],snow:false,dirt:true}
};
