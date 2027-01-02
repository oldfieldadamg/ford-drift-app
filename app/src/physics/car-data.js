// Car, tuning, tyre and look tables. Data only.

/** kg of the car as it was tested, 4,110 lb: Ford. v4.8 has the 4,263 lb of the one without the Track Pack, and 1,900 kg in the driving. */
export const TRACK_PACK={mustang:1864};
export const CAR={name:'Ford Mustang Dark Horse SC',desc:'Supercharged 5.2 L V8, 795 hp, seven-speed dual-clutch, Track Pack: carbon wing and wheels, Cup 2 R tires. Tested 0-60 mph 2.9 s, quarter mile 10.8 s at 132 mph, limited to 180 mph. Fast, sharp and loose, but it hates the grass.',len:52,wid:22,color:'#b3090b',
 base:{power:580,maxSpeed:813.6363636363636,brake:440,grip:2.1,hbGrip:1.0,oversteer:0.97,steerRate:3.25,yawResp:5,stability:1.2,drag:0.18,offroad:0.19,mass:1900,front:53,cgh:0.5}};
export const PARAM_DEFS=[
 {k:'power',label:'Engine power',min:80,max:800,step:4,f:1.25,dstep:5,unit:' hp',desc:'Peak horsepower (drives acceleration)'},
 {k:'maxSpeed',label:'Top speed',min:50/0.22,max:220/0.22,step:1,f:0.22,dstep:1,unit:' mph',desc:'Speed limit on asphalt'},
 {k:'brake',label:'Brake force',min:300,max:1600,step:10,desc:'Braking strength'},
 {k:'bbias',label:'Brake bias (front %)',min:50,max:85,step:1,desc:'Share of braking on the front wheels. The default balances this car. More front: stable, but it understeers on the brakes. More rear: the rear goes light and the car rotates when you trail-brake; too far and the rear locks first, so stops get longer'},
 {k:'grip',label:'Tire grip',min:1.4,max:14,step:0.14,f:1/1.4,dstep:0.1,unit:' / 10',desc:'0 to 10. Higher = stays planted, lower = slides more'},
 {k:'hbGrip',label:'Handbrake grip',min:0.2,max:6,step:0.1,desc:'Rear grip while handbrake held'},
 {k:'oversteer',label:'Power oversteer',min:0,max:1,step:0.01,desc:'How much throttle breaks the rear loose'},
 {k:'steerRate',label:'Steering lock (turn rate)',min:1,max:5,step:0.05,desc:'How fast the car can turn at full steering: how tight it corners (rad/s)'},
 {k:'yawResp',label:'Steering response (reaction time)',min:2,max:20,step:0.5,desc:'How quickly the car gets to that turn rate after you steer: low feels lazy and heavy, high feels darty'},
 {k:'stability',label:'Stability in slides',min:0,max:5,step:0.05,desc:'In Drift and on dirt: pulls the nose back toward the direction of travel. 0 = off'},
 {k:'drag',label:'Aero / engine drag',min:0.02,max:0.8,step:0.01,desc:'Coasting deceleration'},
 {k:'offroad',label:'Off-road ability',min:0,max:1,step:0.01,desc:'Traction & speed kept on grass/gravel'},
 {k:'mass',label:'Vehicle weight (kg)',min:600,max:4000,step:10,desc:'Heavier = slower to accelerate, brake and change direction'},
 {k:'front',label:'Front weight bias (%)',min:35,max:65,step:1,desc:'Share of weight on the front axle. Lower = rear-heavy, rotates and oversteers more'},
 {k:'awdF',label:'AWD torque split (front %)',min:20,max:60,step:1,desc:'All-wheel-drive cars only. Share of the drive sent to the front axle. Lower = rear-biased: more power oversteer and looser slides. Higher = pulls straight with more exit grip'},
 {k:'cgh',label:'Center of gravity height (m)',min:0.3,max:1.2,step:0.05,desc:'Higher = more body roll and pitch'},
 {k:'ride',label:'Ride height (mm)',min:-75,max:100,step:5,unit:' mm',desc:'Raise or lower the car from stock. Higher clears bumps and jumps and grips better on dirt; it also rolls more and is a little slower to turn on asphalt. Lower is sharper on asphalt and worse off-road'},
 {k:'soft',label:'Suspension softness',min:0,max:1,step:0.01,f:100,dstep:1,unit:'%',desc:'Soft springs and dampers soak up bumps, landings and loose surfaces but let the body roll and pitch more and react slower on asphalt. Stiff is sharp and flat on smooth roads'},
];
export const VKINDS={car:{n:'Car',k:1,z:0.55,off:0},suv:{n:'SUV / crossover',k:2,z:0.4,off:0.15},truck:{n:'Truck / pickup',k:2.7,z:0.32,off:0.25},open:{n:'Open-wheel / formula',k:0.6,z:0.7,off:0}};
export const TYRES={
 street:{n:'Street',g:0.92,hb:1.05,off:0.05,os:1.05,d:'Everyday road tire. A little less grip, forgiving and progressive at the limit.'},
 sport:{n:'Sport (stock)',g:1,hb:1,off:0,os:1,d:'Balanced performance tire. The baseline every car is tuned on.'},
 semi:{n:'Semi-slick (R-compound)',g:1.15,hb:0.92,off:-0.15,os:0.85,d:'Maximum asphalt grip. Harder to break loose, hopeless on dirt and grass.'},
 drift:{n:'Drift (hard compound)',g:0.84,hb:0.85,off:-0.05,os:1.2,smoke:1.6,d:'Low, very progressive grip. Easy to start and hold long slides, lots of smoke.'},
 rally:{n:'Rally gravel',g:0.86,hb:0.95,off:0.38,os:1.1,smoke:1.2,d:'Loose-surface tire. Slides predictably on dirt and stays usable on asphalt.'},
 at:{n:'All-terrain',g:0.9,hb:1,off:0.3,os:1,vs:0.98,d:'Good traction on gravel and dirt, a little vague on asphalt.'},
 mt:{n:'Mud-terrain',g:0.8,hb:1.05,off:0.5,os:1.05,vs:0.92,d:'Best off-road traction. Squirmy on asphalt and limits top speed.'}
};
/** The tires a car comes on, a name from TYRES. The hatch's file says drift, which are for sliding: it was tested on ordinary ones. */
export const soldOn=car=>{const t=car?.look?.tyre;return t&&t!=='drift'&&TYRES[t]?t:'sport';};
export const STRIPES={none:'None',lemans:'Le Mans twin',centre:'Single center',offset:'Offset single',side:'Side (rocker)',full:'Twin + side',bee:'Bumblebee nose band'};
/** Our own made-up styles (five, ten, mesh, dish, fan, steel, bead) left on Jan 1, 2027 (Adam): a save that has one comes back on the car's own wheels, see sanitizeLook(). */
export const WSTYLES={stock:'Stock (model wheels)',te37:'Volk Racing TE37',te37v:'Volk Racing TE37V',te37g:'Volk Racing TE37 Gravel',watanabe:'RS Watanabe R-type',rpf1:'Enkei RPF1',bbsrs:'BBS RS',meister:'Work Meister S1',equip01:'Work Equip 01',equip03:'Work Equip 03',equip40:'Work Equip 40',xr4:'SSR Longchamp XR-4'};
/** Wheels of real makers, worked out for every size by render/wheels/makers.js. */
export const REAL_WHEELS=['te37','te37v','te37g','watanabe','rpf1','bbsrs','meister','equip01','equip03','equip40','xr4'];
export const WFINS={silver:['Silver','#c4c8cf'],chrome:['Chrome','#eef0f4'],gun:['Gunmetal','#4b5058'],black:['Gloss black','#141518'],bronze:['Bronze','#8a6430'],volk:['Volk bronze','#665646'],gold:['Gold','#c9a243'],white:['White','#eeeeee'],paint:['Body color',null]};
/** Cars whose bodywork is a picture, and the pictures there are for them: 'original' is app/data/models/<car>.webp, any other <car>.<name>.webp. */
export const LIVERIES={redbull_rb22_2026:{original:'Red Bull Racing',redcow:'RedCow Racing'}};
export const LOOK_DEF={stripe:'none',sCol:'#f4f4f4',sW:1,pin:false,wStyle:'stock',wFin:'silver',wLip:null,wStyleR:null,wFinR:null,wLipR:null,rim:null,side:null,wWid:1,fit:null,et:null,tyre:'sport'};
export const WR=3.74;
