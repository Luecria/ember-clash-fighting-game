export const FIELD = { width:1280, height:720, groundY:620, left:70, right:1210 };
export const STEP=1/60, ROUND_FRAMES=3600, BEST_KEY='ember-clash-wins-v1';
export const PHYSICS={gravity:.72, separation:65, hitstop:7, blockstop:4, intro:150, roundEnd:155};
export const COLORS={ink:'#0c142b',cream:'#fff0d5',muted:'#9db5c9',gold:'#ffd079',ash:'#ff7049',mira:'#55e4dc',pink:'#e47eb6',sky:'#232a4c'};
export const FIGHTERS=[
 {name:'ASH',subtitle:'THE EMBER BRAWLER',color:COLORS.ash,speed:4.8,jump:14.5, attacks:{punch:{startup:5,active:4,recovery:13,range:112,damage:7,stun:17,push:5},kick:{startup:11,active:5,recovery:21,range:154,damage:12,stun:24,push:8},special:{startup:17,active:2,recovery:28,range:0,damage:17,stun:26,push:9}}},
 {name:'MIRA',subtitle:'THE TIDE DANCER',color:COLORS.mira,speed:4.1,jump:16, attacks:{punch:{startup:7,active:4,recovery:16,range:119,damage:8,stun:19,push:6},kick:{startup:14,active:6,recovery:24,range:191,damage:15,stun:28,push:10},special:{startup:9,active:16,recovery:29,range:125,damage:23,stun:36,push:12}}}
];
export const MENU=[{label:'2 PLAYERS',y:365},{label:'VS CPU',y:429},{label:'HOW TO PLAY',y:493}];
