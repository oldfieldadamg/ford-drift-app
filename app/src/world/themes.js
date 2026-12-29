// Sky, light and ground colours per track theme, from the live game. Colours are screen colours, 0 to 1.
// ambSky and ambGnd light from above and below; fogDen is the fog's strength; runoff is the strip beside the road; mtn the mountains.
export const THEMES={
 fair:{skyTop:[.14,.38,.84],skyHor:[.74,.86,.96],sun:[-.45,.72,-.52],sunCol:[1.55,1.38,1.1],ambSky:[.42,.5,.62],ambGnd:[.2,.23,.16],fog:[.74,.86,.96],fogDen:.00016,
  ground:[.29,.44,.2],runoff:[.66,.58,.42],asphalt:[.225,.23,.24],mtn:[[.36,.45,.55],[.55,.66,.76]],snow:false},
 ridge:{skyTop:[.2,.32,.62],skyHor:[1,.74,.47],sun:[.78,.3,.4],sunCol:[1.75,1.16,.68],ambSky:[.47,.48,.62],ambGnd:[.27,.2,.15],fog:[.94,.72,.56],fogDen:.00018,
  ground:[.29,.36,.17],runoff:[.6,.49,.35],asphalt:[.24,.235,.245],mtn:[[.3,.2,.28],[.55,.36,.38]],snow:false},
 depot:{skyTop:[.17,.38,.74],skyHor:[.76,.84,.92],sun:[-.3,.65,.45],sunCol:[1.5,1.36,1.12],ambSky:[.43,.5,.62],ambGnd:[.25,.25,.24],fog:[.74,.81,.88],fogDen:.00019,
  ground:[.42,.42,.4],runoff:[.5,.48,.44],asphalt:[.2,.205,.215],mtn:[[.46,.5,.56],[.62,.66,.7]],snow:false},
 ddc:{skyTop:[.18,.42,.86],skyHor:[.80,.89,.97],sun:[-.35,.78,-.45],sunCol:[1.6,1.45,1.2],ambSky:[.46,.54,.66],ambGnd:[.26,.28,.22],fog:[.80,.89,.97],fogDen:.00013,
  ground:[.32,.46,.23],runoff:[.58,.58,.56],asphalt:[.215,.22,.235],mtn:[[.40,.5,.6],[.6,.7,.8]],snow:false},
 city:{skyTop:[.22,.36,.62],skyHor:[.86,.8,.72],sun:[.55,.5,-.45],sunCol:[1.5,1.3,1.05],ambSky:[.48,.52,.6],ambGnd:[.3,.29,.27],fog:[.8,.76,.72],fogDen:.00015,
  ground:[.38,.4,.36],runoff:[.56,.55,.52],asphalt:[.215,.22,.235],mtn:[[.5,.52,.58],[.62,.64,.7]],snow:false},
 touge:{skyTop:[.2,.42,.78],skyHor:[.78,.85,.9],sun:[-.42,.66,-.6],sunCol:[1.5,1.36,1.12],ambSky:[.42,.5,.62],ambGnd:[.18,.22,.16],fog:[.72,.8,.86],fogDen:.000062,
  ground:[.21,.32,.15],runoff:[.42,.41,.38],asphalt:[.225,.225,.24],mtn:[[.3,.38,.42],[.45,.55,.62]],snow:false},
 minami:{skyTop:[.2,.42,.8],skyHor:[.8,.87,.92],sun:[-.42,.62,.62],sunCol:[1.52,1.38,1.14],ambSky:[.43,.51,.62],ambGnd:[.2,.23,.17],fog:[.75,.82,.88],fogDen:.00004,
  ground:[.33,.4,.19],runoff:[.42,.41,.38],asphalt:[.235,.235,.245],mtn:[[.3,.38,.42],[.45,.55,.62]],snow:false},
 dirt:{skyTop:[.28,.44,.72],skyHor:[.93,.82,.64],sun:[-.5,.62,.4],sunCol:[1.6,1.4,1.1],ambSky:[.5,.5,.56],ambGnd:[.32,.26,.18],fog:[.88,.8,.66],fogDen:.00017,
  ground:[.5,.43,.28],runoff:[.56,.46,.32],asphalt:[.55,.43,.3],mtn:[[.56,.42,.32],[.72,.58,.46]],snow:false,dirt:true},
 park:{skyTop:[.16,.38,.78],skyHor:[.8,.86,.9],sun:[-.52,.55,.42],sunCol:[1.62,1.42,1.12],ambSky:[.44,.5,.61],ambGnd:[.26,.24,.17],fog:[.8,.83,.84],fogDen:.00006,
  ground:[.36,.42,.21],runoff:[.42,.41,.38],asphalt:[.5,.4,.28],mtn:[[.5,.56,.6],[.52,.6,.68]],snow:false,dirt:true,photos:['snow'],snowFrom:12835,snowTo:21400},
 endlessdunes:{skyTop:[.2,.42,.78],skyHor:[.86,.86,.82],sun:[.45,.39,.8],sunCol:[1.6,1.4,1.08],ambSky:[.46,.51,.6],ambGnd:[.36,.31,.22],fog:[.86,.83,.75],fogDen:.00012,
  ground:[.86,.76,.59],runoff:[.8,.7,.52],asphalt:[.7,.6,.45],mtn:[[.7,.62,.5],[.78,.7,.58]],snow:false,dirt:true},
 endlesstrail:{skyTop:[.16,.38,.78],skyHor:[.8,.86,.9],sun:[-.5,.56,.44],sunCol:[1.62,1.42,1.12],ambSky:[.44,.5,.61],ambGnd:[.27,.24,.18],fog:[.8,.83,.84],fogDen:.00012,
  ground:[.36,.38,.22],runoff:[.42,.41,.38],asphalt:[.5,.4,.28],mtn:[[.5,.56,.6],[.52,.6,.68]],snow:false,dirt:true,photos:['snow'],snowFrom:1},
 canyon:{skyTop:[.16,.36,.74],skyHor:[.82,.84,.86],sun:[-.52,.58,-.42],sunCol:[1.66,1.44,1.12],ambSky:[.44,.49,.6],ambGnd:[.36,.24,.17],fog:[.84,.77,.7],fogDen:.00007,
  ground:[.7,.53,.4],runoff:[.7,.47,.32],asphalt:[.72,.46,.31],mtn:[[.62,.36,.26],[.7,.5,.42]],snow:false,dirt:true}
};
