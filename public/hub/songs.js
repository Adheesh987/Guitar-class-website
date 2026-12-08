/* Songs library + Strumming chapter */
window.SONGS = (() => {
let H;
/* Strumming patterns. Symbols: D down, U up, x muted chop, c short chop, B bass note, b 2nd bass note, 1-6 pluck that string, - gap */
const PATS = [
 {id:'d4',n:'All down-strokes',p:'D-D-D-D-',div:2,ts:'4/4',g:'First songs',lvl:1},
 {id:'du8',n:'Down-up eighths',p:'DUDUDUDU',div:2,ts:'4/4',g:'Pop, rock',lvl:1},
 {id:'folk',n:'Campfire ("old faithful")',p:'D-DU-UDU',div:2,ts:'4/4',g:'Folk, pop',lvl:1},
 {id:'push',n:'Pop push',p:'D-DU-U-U',div:2,ts:'4/4',g:'Pop',lvl:2},
 {id:'rock8',n:'Rock eighths',p:'DDDDDDDD',div:2,ts:'4/4',g:'Rock, punk',lvl:1},
 {id:'island',n:'Island chunk',p:'D-xU-DxU',div:2,ts:'4/4',g:'Pop, reggae-pop',lvl:2},
 {id:'reggae',n:'Reggae off-beat',p:'-c-c-c-c',div:2,ts:'4/4',g:'Reggae, ska',lvl:2},
 {id:'shuffle',n:'Blues shuffle',p:'DUDUDUDU',div:2,ts:'4/4',g:'Blues, rock and roll',lvl:2,swing:1},
 {id:'country',n:'Boom-chick',p:'B-D-b-D-',div:2,ts:'4/4',g:'Country, folk',lvl:2},
 {id:'du16',n:'Sixteenth groove',p:'D-DUD-DUD-DUD-DU',div:4,ts:'4/4',g:'Britpop, acoustic rock',lvl:2},
 {id:'funk',n:'Funk sixteenths',p:'DxDUxUDUDxDUxUDU',div:4,ts:'4/4',g:'Funk',lvl:3},
 {id:'gallop',n:'Metal gallop',p:'D-DDD-DDD-DDD-DD',div:4,ts:'4/4',g:'Metal',lvl:3},
 {id:'waltz',n:'Waltz',p:'D-DUDU',div:2,ts:'3/4',g:'Waltz, folk in 3',lvl:1},
 {id:'68',n:'6/8 ballad',p:'D-UD-U',div:3,ts:'6/8',g:'Ballads',lvl:2},
 {id:'arp',n:'Fingerpicked arpeggio',p:'B3212321',div:2,ts:'4/4',g:'Ballads, fingerstyle',lvl:2},
 {id:'arp68',n:'6/8 arpeggio',p:'B32123',div:3,ts:'6/8',g:'Folk ballads',lvl:2},
 {id:'travis',n:'Travis picking',p:'B2b1B2b1',div:2,ts:'4/4',g:'Folk, country fingerstyle',lvl:3},
 {id:'spanish',n:'Spanish strum',p:'DDDUDUDU',div:4,ts:'4/4',g:'Flamenco flavour',lvl:3},
];
/* Songs: t title, a artist, y year, l level 1-3, s style, k key, c capo, sec sections [name, 'chords per bar' ('.' splits a bar)], p pattern, bpm, tech, gt guitars E A C, pd public domain melody (written pitch), note */
const SONGS = [
 {t:'Twinkle Twinkle Little Star',a:'Traditional',y:'1761',l:1,s:'Kids and traditional',k:'C',sec:[['Song','C C F C F C G C']],p:'d4',bpm:96,tech:['Single notes','Open chords'],gt:'EAC',pd:'C5 C5 G5 G5 | A5 A5 G5/2 | F5 F5 E5 E5 | D5 D5 C5/2'},
 {t:'Happy Birthday',a:'Mildred and Patty Hill',y:'1893',l:1,s:'Kids and traditional',k:'C',sec:[['Song','C G7 G7 C C F C.G7 C']],p:'waltz',bpm:100,tech:['3/4 time','G7 chord'],gt:'EAC',pd:'G4/.5 G4/.5 A4 G4 | C5 B4/2 | G4/.5 G4/.5 A4 G4 | D5 C5/2'},
 {t:'Ode to Joy',a:'Ludwig van Beethoven',y:'1824',l:1,s:'Classical',k:'C',sec:[['Theme','C G C G C G C.G C']],p:'d4',bpm:100,tech:['Reading strings 1-2'],gt:'EAC',pd:'E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 | E5/1.5 D5/.5 D5/2'},
 {t:'When the Saints Go Marching In',a:'Traditional',y:'1896',l:1,s:'Kids and traditional',k:'C',sec:[['Song','C C C G C C7 F F C G C C']],p:'shuffle',bpm:110,tech:['Swing feel','C7'],gt:'EAC',pd:'C5 E5 F5 G5/4 | C5 E5 F5 G5/4 | C5 E5 F5 G5/2 E5/2 | C5/2 E5/2 D5/4'},
 {t:'Jingle Bells',a:'James Lord Pierpont',y:'1857',l:1,s:'Kids and traditional',k:'C',sec:[['Chorus','C C C C F C D7 G']],p:'du8',bpm:120,tech:['Down-up strumming'],gt:'EAC',pd:'E5 E5 E5/2 | E5 E5 E5/2 | E5 G5 C5 D5 | E5/4 | F5 F5 F5 F5 | F5 E5 E5 E5 | E5 D5 D5 E5 | D5/2 G5/2'},
 {t:'Amazing Grace',a:'Traditional (New Britain)',y:'1835',l:1,s:'Kids and traditional',k:'G',sec:[['Verse','G G C G G G D D G G C G G D G G']],p:'waltz',bpm:84,tech:['3/4 time','Slow changes'],gt:'EAC',pd:'D5 | G5/2 B5/.5 G5/.5 | B5/2 A5 | G5/2 E5 | D5/2 D5 | G5/2 B5/.5 G5/.5 | B5/2 A5 | D6/3'},
 {t:'Knockin\' on Heaven\'s Door',a:'Bob Dylan',y:'1973',l:1,s:'Rock and pop classics',k:'G',sec:[['Whole song','G D Am Am G D C C']],p:'folk',bpm:68,tech:['Open chords','Campfire strum'],gt:'EA'},
 {t:'Let It Be',a:'The Beatles',y:'1970',l:1,s:'Rock and pop classics',k:'C',sec:[['Verse and chorus','C.G Am.F C.G F.C']],p:'du8',bpm:72,tech:['Two chords per bar','F or Fmaj7'],gt:'EA'},
 {t:'Three Little Birds',a:'Bob Marley and the Wailers',y:'1977',l:1,s:'Reggae and world',k:'A',sec:[['Chorus','A A D A'],['Verse','A E A D']],p:'reggae',bpm:76,tech:['Reggae off-beat chop'],gt:'EA'},
 {t:'Wild Thing',a:'The Troggs',y:'1966',l:1,s:'Rock and pop classics',k:'A',sec:[['Riff','A D E D']],p:'rock8',bpm:104,tech:['A D E changes'],gt:'EA'},
 {t:'Bad Moon Rising',a:'Creedence Clearwater Revival',y:'1969',l:1,s:'Rock and pop classics',k:'D',sec:[['Verse','D A.G D D'],['Chorus','G G D D A G D D']],p:'du8',bpm:90,tech:['Quick changes'],gt:'EA'},
 {t:'Twist and Shout',a:'The Beatles',y:'1963',l:1,s:'Rock and pop classics',k:'D',sec:[['Loop','D G A A']],p:'du8',bpm:124,tech:['D G A'],gt:'EA'},
 {t:'La Bamba',a:'Ritchie Valens',y:'1958',l:1,s:'Reggae and world',k:'C',sec:[['Loop','C.F G C.F G']],p:'du8',bpm:140,tech:['Fast changes'],gt:'EAC'},
 {t:'Love Me Do',a:'The Beatles',y:'1962',l:1,s:'Rock and pop classics',k:'G',sec:[['Verse','G C G C G C G G'],['Bridge','D C G G']],p:'d4',bpm:146,tech:['G C D'],gt:'EA'},
 {t:'Leaving on a Jet Plane',a:'John Denver',y:'1966',l:1,s:'Folk and country',k:'G',sec:[['Verse','G C G C G C D D']],p:'folk',bpm:92,tech:['G C D'],gt:'AC'},
 {t:'Take Me Home, Country Roads',a:'John Denver',y:'1971',l:1,s:'Folk and country',k:'G',sec:[['Verse','G Em D C G D C G'],['Chorus','G D Em C G D C G']],p:'folk',bpm:80,tech:['Four chord song'],gt:'AC'},
 {t:'Ring of Fire',a:'Johnny Cash',y:'1963',l:1,s:'Folk and country',k:'G',sec:[['Verse','G C G G G D G G']],p:'country',bpm:104,tech:['Boom-chick'],gt:'AE'},
 {t:'Brown Eyed Girl',a:'Van Morrison',y:'1967',l:1,s:'Rock and pop classics',k:'G',sec:[['Verse','G C G D']],p:'push',bpm:150,tech:['G C D'],gt:'EA'},
 {t:'Sweet Home Alabama',a:'Lynyrd Skynyrd',y:'1974',l:1,s:'Rock and pop classics',k:'D',sec:[['Main loop','D Cadd9 G G']],p:'du8',bpm:98,tech:['Cadd9','Picking chords'],gt:'EA'},
 {t:'Riptide',a:'Vance Joy',y:'2013',l:1,s:'Modern pop',k:'C',sec:[['Verse','Am G C C']],p:'island',bpm:102,tech:['Fast strumming'],gt:'A'},
 {t:'Imagine',a:'John Lennon',y:'1971',l:1,s:'Rock and pop classics',k:'C',sec:[['Verse','C Cmaj7 F F']],p:'d4',bpm:76,tech:['Cmaj7'],gt:'AC'},
 {t:'Should I Stay or Should I Go',a:'The Clash',y:'1982',l:1,s:'Rock and pop classics',k:'D',sec:[['Loop','D D G D']],p:'rock8',bpm:112,tech:['Rock eighths'],gt:'E'},
 {t:'Highway to Hell',a:'AC/DC',y:'1979',l:1,s:'Rock and metal riffs',k:'A',sec:[['Riff','A D/F# G G']],p:'rock8',bpm:116,tech:['Slash chord D/F♯','Accents'],gt:'E'},
 {t:'Perfect',a:'Ed Sheeran',y:'2017',l:1,s:'Modern pop',k:'A♭ (capo 1: G shapes)',c:1,sec:[['Verse','G Em C D']],p:'68',bpm:63,tech:['6/8 strum','Capo'],gt:'A'},
 {t:'I\'m Yours',a:'Jason Mraz',y:'2008',l:1,s:'Modern pop',k:'B (capo 4: G shapes)',c:4,sec:[['Verse','G D Em C']],p:'island',bpm:75,tech:['Island chunk','Capo'],gt:'A'},
 {t:'Zombie',a:'The Cranberries',y:'1994',l:1,s:'Modern pop',k:'Em',sec:[['Loop','Em C G D/F#']],p:'rock8',bpm:84,tech:['D/F♯'],gt:'EA'},
 {t:'Wonderful Tonight',a:'Eric Clapton',y:'1977',l:1,s:'Rock and pop classics',k:'G',sec:[['Verse','G D C D']],p:'arp',bpm:96,tech:['Arpeggios'],gt:'EA'},
 {t:'Smoke on the Water',a:'Deep Purple',y:'1972',l:1,s:'Rock and metal riffs',k:'G minor',riff:1,chords:'G5 Bb5 C5',tech:['Power chords','Riff'],gt:'E'},
 {t:'Seven Nation Army',a:'The White Stripes',y:'2003',l:1,s:'Rock and metal riffs',k:'E minor',riff:1,chords:'E5 G5 D5 C5 B5',tech:['Single-note riff','Power chords'],gt:'E'},
 {t:'Für Elise (theme)',a:'Ludwig van Beethoven',y:'1810',l:2,s:'Classical',k:'Am',sec:[['Theme','Am E Am Am C G Am E']],p:'arp',bpm:70,tech:['Melody reading','Position playing'],gt:'CA',pd:'E5 D#5 E5 D#5 | E5 B4 D5 C5 | A4/2 C4 E4 | A4 B4/2 E4 | G#4 B4 C5/2'},
 {t:'Canon in D',a:'Johann Pachelbel',y:'c.1680',l:2,s:'Classical',k:'D',sec:[['Ground','D A Bm F#m G D G A']],p:'arp',bpm:64,tech:['F♯m and Bm barre','Arpeggios'],gt:'CA'},
 {t:'House of the Rising Sun',a:'Traditional (made famous by The Animals, 1964)',y:'Trad.',l:2,s:'Folk and country',k:'Am',sec:[['Verse','Am C D F Am C E E']],p:'arp68',bpm:72,tech:['6/8 arpeggio','F chord'],gt:'EAC'},
 {t:'Greensleeves',a:'Traditional',y:'16th c.',l:2,s:'Classical',k:'Am',sec:[['Verse','Am C G Em Am F E E']],p:'arp68',bpm:60,tech:['6/8','Arpeggios'],gt:'CA'},
 {t:'Malagueña (folk theme)',a:'Traditional Spanish',y:'Trad.',l:2,s:'Classical',k:'E Phrygian',sec:[['Andalusian cadence','Am G F E']],p:'spanish',bpm:96,tech:['Andalusian cadence','Rasgueado'],gt:'C'},
 {t:'Romanza (Spanish Romance)',a:'Anonymous',y:'19th c.',l:2,s:'Classical',k:'Em',sec:[['First part','Em Em Em Em B7 B7 Em Em']],p:'arp68',bpm:60,tech:['p a m i triplets','Position VII'],gt:'C',pd:'B5 B5 B5 | B5 A5 G5 | G5 F#5 E5 | E5 G5 B5',top:1},
 {t:'Lágrima',a:'Francisco Tárrega',y:'c.1891',l:2,s:'Classical',k:'E major / E minor',sec:[['Simplified harmony','E B7 E B7 Em B7 Em Em']],p:'waltz',bpm:60,tech:['Rest strokes','Major to minor'],gt:'C'},
 {t:'Stand By Me',a:'Ben E. King',y:'1961',l:2,s:'Rock and pop classics',k:'A',sec:[['Loop','A A F#m F#m D E A A']],p:'du8',bpm:118,tech:['F♯m barre'],gt:'EA'},
 {t:'Hallelujah',a:'Leonard Cohen',y:'1984',l:2,s:'Rock and pop classics',k:'C',sec:[['Verse','C Am C Am F G C G']],p:'68',bpm:58,tech:['12/8 feel','Arpeggios'],gt:'ACE'},
 {t:'Wonderwall',a:'Oasis',y:'1995',l:2,s:'Rock and pop classics',k:'F♯m (capo 2: Em shapes)',c:2,sec:[['Verse','Em7 G Dsus4 A7sus4']],p:'du16',bpm:87,tech:['Sixteenth strum','Anchor fingers 3 and 4','Capo'],gt:'A'},
 {t:'Someone Like You',a:'Adele',y:'2011',l:2,s:'Modern pop',k:'A',sec:[['Verse','A E F#m D']],p:'arp',bpm:68,tech:['Arpeggios','Barre F♯m'],gt:'AC'},
 {t:'Thinking Out Loud',a:'Ed Sheeran',y:'2014',l:2,s:'Modern pop',k:'D',sec:[['Loop','D D/F# G A']],p:'push',bpm:79,tech:['Slash chords','Groove'],gt:'A'},
 {t:'Free Fallin\'',a:'Tom Petty',y:'1989',l:2,s:'Rock and pop classics',k:'F (capo 3: D shapes)',c:3,sec:[['Loop','D Dsus4 D A']],p:'du16',bpm:84,tech:['Sus chords','Capo'],gt:'A'},
 {t:'Hey There Delilah',a:'Plain White T\'s',y:'2006',l:2,s:'Modern pop',k:'D',sec:[['Verse','D F#m D F#m Bm A G A']],p:'arp',bpm:104,tech:['Fingerpicking','F♯m, Bm'],gt:'A'},
 {t:'Wish You Were Here',a:'Pink Floyd',y:'1975',l:2,s:'Rock and pop classics',k:'G',sec:[['Verse','C D Am G D C Am G']],p:'push',bpm:60,tech:['Hammer-ons in chords'],gt:'A'},
 {t:'Hey Joe',a:'The Jimi Hendrix Experience',y:'1966',l:2,s:'Blues and rock and roll',k:'E',sec:[['Loop','C G D A E E']],p:'du8',bpm:84,tech:['Circle of 5ths','Fills'],gt:'E'},
 {t:'Johnny B. Goode',a:'Chuck Berry',y:'1958',l:2,s:'Blues and rock and roll',k:'B♭',sec:[['12-bar blues','Bb Bb Bb Bb Eb Eb Bb Bb F F Bb Bb']],p:'shuffle',bpm:168,tech:['12-bar blues','Double stops'],gt:'E'},
 {t:'Smells Like Teen Spirit',a:'Nirvana',y:'1991',l:2,s:'Rock and metal riffs',k:'F minor',sec:[['Main loop','F5 Bb5 Ab5 Db5']],p:'rock8',bpm:117,tech:['Power chords','Muted strums'],gt:'E'},
 {t:'Back in Black',a:'AC/DC',y:'1980',l:2,s:'Rock and metal riffs',k:'E',sec:[['Riff chords','E5 D5 A5 A5']],p:'rock8',bpm:94,tech:['Tight timing','Muting'],gt:'E'},
 {t:'Jolene',a:'Dolly Parton',y:'1973',l:2,s:'Folk and country',k:'C♯m (capo 4: Am shapes)',c:4,sec:[['Chorus','Am C G Am G Em Am Am']],p:'arp',bpm:110,tech:['Fast fingerpicking','Capo'],gt:'A'},
 {t:'Enter Sandman',a:'Metallica',y:'1991',l:2,s:'Rock and metal riffs',k:'E minor',riff:1,chords:'E5 F#5 G5',tech:['Palm muting','Riff'],gt:'E'},
 {t:'Hotel California',a:'Eagles',y:'1976',l:3,s:'Rock and pop classics',k:'Bm',sec:[['Verse','Bm F# A E G D Em F#']],p:'arp',bpm:74,tech:['Barre chords','Arpeggios','Solo: bends'],gt:'AE'},
 {t:'Dust in the Wind',a:'Kansas',y:'1977',l:3,s:'Folk and country',k:'C',sec:[['Intro','C Cmaj7 Cadd9 C Asus2 Asus4 Am Am']],p:'travis',bpm:94,tech:['Travis picking'],gt:'A'},
 {t:'Tears in Heaven',a:'Eric Clapton',y:'1992',l:3,s:'Rock and pop classics',k:'A',sec:[['Verse','A E/G# F#m A/E D/F# E7sus4 E7 A']],p:'arp',bpm:80,tech:['Fingerstyle','Slash chords'],gt:'AC'},
 {t:'Little Wing',a:'The Jimi Hendrix Experience',y:'1967',l:3,s:'Blues and rock and roll',k:'Em',sec:[['Verse','Em G Am Em Bm Bb Am C G F C D']],p:'arp',bpm:70,tech:['Thumb-over chords','Embellishments'],gt:'E'},
 {t:'Sweet Child O\' Mine',a:'Guns N\' Roses',y:'1987',l:3,s:'Rock and metal riffs',k:'D',sec:[['Verse','D D C C G G D D']],p:'rock8',bpm:125,tech:['String skipping intro riff','Solo'],gt:'E'},
 {t:'Recuerdos de la Alhambra',a:'Francisco Tárrega',y:'1896',l:3,s:'Classical',k:'Am / A',sec:[['Simplified harmony','Am Am Dm E']],p:'arp',bpm:60,tech:['Classical tremolo p a m i'],gt:'C'},
 {t:'Asturias (Leyenda)',a:'Isaac Albéniz',y:'1892',l:3,s:'Classical',k:'Bm',sec:[['Simplified harmony','Bm Bm G F#']],p:'spanish',bpm:120,tech:['Pedal note','p-i alternation','Rasgueado'],gt:'C'},
 {t:'Stairway to Heaven',a:'Led Zeppelin',y:'1971',l:3,s:'Rock and pop classics',k:'Am',riff:1,chords:'Am C D F G',tech:['Fingerpicking','Moving bass line','Solo'],gt:'AE'},
 {t:'Blackbird',a:'The Beatles',y:'1968',l:3,s:'Rock and pop classics',k:'G',riff:1,chords:'G Am7 C',tech:['Fingerstyle','10ths shapes'],gt:'A'},
 {t:'Under the Bridge',a:'Red Hot Chili Peppers',y:'1991',l:3,s:'Modern pop',k:'E',riff:1,chords:'D F# E B',tech:['Hendrix-style chord embellishment'],gt:'E'},
 {t:'Row, Row, Row Your Boat',a:'Traditional',y:'1852',l:1,s:'Kids and traditional',k:'C',sec:[['Song','C C C C C C G C']],p:'68',bpm:100,tech:['One chord song','6/8 feel'],gt:'EAC',pd:'C5/1.5 C5/1.5 | C5 D5/.5 E5/1.5 | E5 D5/.5 E5 F5/.5 | G5/3'},
 {t:'Kumbaya',a:'Traditional',y:'1920s',l:1,s:'Kids and traditional',k:'C',sec:[['Song','C F C C C F G G C F C C F C.G C']],p:'d4',bpm:80,tech:['C, F and G chords'],gt:'EAC'},
 {t:'Old MacDonald Had a Farm',a:'Traditional',y:'1917',l:1,s:'Kids and traditional',k:'G',sec:[['Song','G C G D G C G.D G']],p:'d4',bpm:110,tech:['G, C and D chords'],gt:'EAC'},
 {t:'You Are My Sunshine',a:'Jimmie Davis',y:'1939',l:1,s:'Kids and traditional',k:'G',sec:[['Song','G G G G C C G G C C G E7 A7 D G G']],p:'folk',bpm:92,tech:['Campfire strum'],gt:'AC'},
 {t:'Minuet in G',a:'Christian Petzold (once credited to J. S. Bach)',y:'1725',l:2,s:'Classical',k:'G',sec:[['A part','G C G D G C D G']],p:'waltz',bpm:100,tech:['3/4 time','Reading on strings 1 to 3'],gt:'CA',pd:'D5 G4/.5 A4/.5 B4/.5 C5/.5 | D5 G4 G4 | E5 C5/.5 D5/.5 E5/.5 F#5/.5 | G5 G4 G4'},
 {t:'Scarborough Fair',a:'Traditional English',y:'1600s',l:2,s:'Folk and country',k:'E minor',sec:[['Song','Em Em D Em Em G Em D Em']],p:'arp68',bpm:120,tech:['Fingerpicking in 3'],gt:'CA'},
 {t:'12-Bar Blues in A',a:'Traditional blues form',y:'1900s',l:1,s:'Blues and rock and roll',k:'A',sec:[['12 bars','A A A A D D A A E D A E']],p:'shuffle',bpm:96,tech:['12-bar blues','Swing feel'],gt:'EA'},
 {t:'Knockin\' on Heaven\'s Door',a:'Bob Dylan',y:'1973',l:1,s:'Rock and pop classics',k:'G',sec:[['Verse','G D Am Am G D C C']],p:'folk',bpm:68,tech:['G, D, Am and C'],gt:'AE'},
 {t:'Blowin\' in the Wind',a:'Bob Dylan',y:'1963',l:1,s:'Folk and country',k:'D',sec:[['Verse','D G D D D G A A D G D G D G A A']],p:'folk',bpm:88,tech:['D, G and A'],gt:'A'},
 {t:'Good Riddance (Time of Your Life)',a:'Green Day',y:'1997',l:1,s:'Rock and pop classics',k:'G',sec:[['Verse','G G C D G G C D']],p:'du8',bpm:95,tech:['G, C and D','Steady eighths'],gt:'A'},
 {t:'Boulevard of Broken Dreams',a:'Green Day',y:'2004',l:1,s:'Rock and pop classics',k:'F minor (capo 1: Em shapes)',c:1,sec:[['Verse','Em G D A']],p:'du8',bpm:84,tech:['Capo','Four-chord loop'],gt:'EA'},
 {t:'Creep',a:'Radiohead',y:'1992',l:2,s:'Rock and pop classics',k:'G',sec:[['Verse','G B C Cm']],p:'du8',bpm:92,tech:['B barre chord','C minor'],gt:'EA'},
 {t:'Every Breath You Take',a:'The Police',y:'1983',l:2,s:'Rock and pop classics',k:'A♭ (shapes in G)',sec:[['Verse','G G Em Em C D G G']],p:'arp',bpm:117,tech:['Broken chords'],gt:'EA'},
 {t:'Free Fallin\'',a:'Tom Petty',y:'1989',l:2,s:'Rock and pop classics',k:'F (capo 3: D shapes)',c:3,sec:[['Riff','D.Dsus4 D.A D.Dsus4 D.A']],p:'du16',bpm:84,tech:['Capo','Sus4 chords'],gt:'A'},
 {t:'I\'m Yours',a:'Jason Mraz',y:'2008',l:1,s:'Modern pop',k:'B (capo 4: G shapes)',c:4,sec:[['Verse','G D Em C']],p:'island',bpm:76,tech:['Island strum','Capo'],gt:'A'},
 {t:'Hey, Soul Sister',a:'Train',y:'2009',l:1,s:'Modern pop',k:'E (capo 4: C shapes)',c:4,sec:[['Verse','C G Am F']],p:'island',bpm:97,tech:['Four-chord song','F chord'],gt:'A'},
 {t:'Viva la Vida',a:'Coldplay',y:'2008',l:1,s:'Modern pop',k:'A♭ (capo 1: C shapes)',c:1,sec:[['Verse','C D G Em']],p:'du8',bpm:138,tech:['Four-chord loop'],gt:'A'},
 {t:'Wake Me Up',a:'Avicii',y:'2013',l:1,s:'Modern pop',k:'B minor',sec:[['Verse','Bm G D A']],p:'du8',bpm:124,tech:['Bm chord'],gt:'A'},
 {t:'Counting Stars',a:'OneRepublic',y:'2013',l:1,s:'Modern pop',k:'C♯ minor (capo 4: Am shapes)',c:4,sec:[['Verse','Am C G F']],p:'du16',bpm:122,tech:['Sixteenth strum'],gt:'A'},
 {t:'Shallow',a:'Lady Gaga and Bradley Cooper',y:'2018',l:1,s:'Modern pop',k:'G',sec:[['Verse','Em D G G']],p:'arp',bpm:96,tech:['Fingerpicking','Em, D and G'],gt:'A'},
 {t:'Someone You Loved',a:'Lewis Capaldi',y:'2019',l:1,s:'Modern pop',k:'D♭ (capo 1: C shapes)',c:1,sec:[['Verse','C G Am F']],p:'d4',bpm:110,tech:['Four-chord song'],gt:'A'},
 {t:'Shape of You',a:'Ed Sheeran',y:'2017',l:2,s:'Modern pop',k:'C♯ minor (capo 4: Am shapes)',c:4,sec:[['Loop','Am Dm F G']],p:'island',bpm:96,tech:['Muted chops'],gt:'A'},
 {t:'Stay With Me',a:'Sam Smith',y:'2014',l:1,s:'Modern pop',k:'C',sec:[['Verse','Am F C C']],p:'d4',bpm:84,tech:['Am, F and C'],gt:'A'},
 {t:'Shake It Off',a:'Taylor Swift',y:'2014',l:1,s:'Modern pop',k:'G',sec:[['Loop','Am C G G']],p:'du8',bpm:160,tech:['Three-chord loop'],gt:'A'},
 {t:'Flowers',a:'Miley Cyrus',y:'2023',l:1,s:'Modern pop',k:'A minor',sec:[['Verse','Am D G C']],p:'du8',bpm:118,tech:['Rockschool Grade 2 song'],gt:'EA'},
 {t:'Blinding Lights',a:'The Weeknd',y:'2019',l:2,s:'Modern pop',k:'F minor (capo 1: Em shapes)',c:1,sec:[['Loop','Em Bm D A']],p:'rock8',bpm:171,tech:['Fast eighths','Bm chord'],gt:'EA'},
 {t:'All Right Now',a:'Free',y:'1970',l:2,s:'Rock and pop classics',k:'A',sec:[['Riff','A.D A A.D A']],p:'push',bpm:120,tech:['Chord riff'],gt:'E'},
 {t:'Iron Man',a:'Black Sabbath',y:'1970',l:2,s:'Rock and metal riffs',k:'B minor',riff:1,chords:'B5 D5 E5 G5 F#5',tech:['Power chord riff','Slides'],gt:'E'},
 {t:'Paranoid',a:'Black Sabbath',y:'1970',l:2,s:'Rock and metal riffs',k:'E minor',riff:1,chords:'E5 D5 G5',tech:['Fast power chords'],gt:'E'},
 {t:'Sunshine of Your Love',a:'Cream',y:'1967',l:2,s:'Rock and metal riffs',k:'D',riff:1,chords:'D5 C5 G5',tech:['Single-note riff','Blues scale'],gt:'E'},
 {t:'Come As You Are',a:'Nirvana',y:'1991',l:1,s:'Rock and metal riffs',k:'F♯ minor (tuned down)',riff:1,chords:'E5 G5',tech:['Single-note riff','Rockschool Grade 1 song'],gt:'EA'},
 {t:'Sweet Child O\' Mine',a:'Guns N\' Roses',y:'1987',l:3,s:'Rock and metal riffs',k:'D♭ (tuned down a half step)',riff:1,chords:'D C G',tech:['String skipping','Picking'],gt:'E'},
 {t:'Thunderstruck',a:'AC/DC',y:'1990',l:3,s:'Rock and metal riffs',k:'B',riff:1,chords:'B5 A5 E5',tech:['Hammer-ons and pull-offs'],gt:'E'},
 {t:'Crazy Train',a:'Ozzy Osbourne',y:'1980',l:3,s:'Rock and metal riffs',k:'A',riff:1,chords:'A5 E5 D5',tech:['Palm muting','Fast picking'],gt:'E'},
 {t:'Eruption',a:'Van Halen',y:'1978',l:3,s:'Rock and metal riffs',k:'A / E',riff:1,chords:'',tech:['Tapping','Whammy bar','Speed picking'],gt:'E'},
];
const LV = ['', 'Easy', 'Medium', 'Hard'];
const LVC = ['', 'var(--good)', '#3a86ff', 'var(--bad)'];
const GTN = { E: 'Electric', A: 'Acoustic', C: 'Classical' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- sound engine ---------- */
function fretsOf(name) { const c = H.getChord(name.replace('#', '♯').replace(/^([A-G])♯/, '$1#')) || H.getChord(name); return c ? H.chordFrets(c) : null; }
function playSlot(ch, fr, w, slot, accent, pm) {
  if (!fr) return; const played = fr.map((f, i) => f >= 0 ? { m: H.OPEN[5 - i] + f, i } : null).filter(Boolean);
  const v = accent ? .4 : .3; const dur = pm ? .18 : 2.2;
  if (ch === 'D') played.forEach((p, k) => H.pluck(p.m, w + k * .014, v, dur));
  else if (ch === 'U') played.slice(-4).reverse().forEach((p, k) => H.pluck(p.m, w + k * .014, v * .75, dur));
  else if (ch === 'c') played.slice(-4).forEach((p, k) => H.pluck(p.m, w + k * .01, .26, .12));
  else if (ch === 'x') [0, 1, 2].forEach(i => H.tone(180 + i * 60, w + i * .006, .035, .07, 'square'));
  else if (ch === 'B') H.pluck(played[0].m, w, .45, 1.4);
  else if (ch === 'b') H.pluck((played[1] || played[0]).m, w, .4, 1.4);
  else if ('123456'.includes(ch)) { const s = 6 - +ch; const f = fr[s]; if (f >= 0) H.pluck(H.OPEN[5 - s] + f, w, .36, 1.4); }
}
function stepDurFn(pat, bpm, swing) { let k = 0; const base = 60 / bpm / pat.div; return () => { const d = swing && pat.div === 2 ? base * (k % 2 ? 2 / 3 : 4 / 3) : base; k++; return d; }; }
function bars(sec) { return sec.flatMap(s => s[1].split(/\s+/).filter(x => x && x !== '|').map(t => t.split('.'))); }

/* ---------- melody (public domain) ---------- */
function parseMel(str) { return str.trim().split(/\s+/).map(t => { if (t === '|') return { bar: 1 }; const m = t.match(/^([A-G])(#|b)?(\d)(?:\/([\d.]+))?$/); if (!m) return null; return { d: H.dia(m[1], +m[3]), acc: m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : '', dur: m[4] ? +m[4] : 1, lab: m[1] + (m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : '') }; }).filter(Boolean); }
function posOf(m, top) { if (top) { const f = m - 64; if (f >= 0 && f <= 12) return [1, f]; } for (let s = 0; s < 6; s++) { const f = m - H.OPEN[s]; if (f >= 0 && f <= 4) return [s + 1, f]; } for (let s = 0; s < 6; s++) { const f = m - H.OPEN[s]; if (f >= 0 && f <= 12) return [s + 1, f]; } return [6, 0]; }
function melBlock(song) {
  const notes = parseMel(song.pd); let x = 70; const g = 15; const W = Math.max(320, 90 + notes.length * 44);
  let t = `<svg viewBox="0 0 ${W} 110" width="100%" style="max-width:${W * 1.5}px">`; for (let i = 0; i < 6; i++) t += `<line x1="6" x2="${W - 6}" y1="${12 + i * g}" y2="${12 + i * g}" stroke="currentColor"/>`;
  t += `<text x="12" y="${12 + g * 1.4}" font-size="14" font-weight="800" fill="currentColor">T</text><text x="12" y="${12 + g * 2.9}" font-size="14" font-weight="800" fill="currentColor">A</text><text x="12" y="${12 + g * 4.4}" font-size="14" font-weight="800" fill="currentColor">B</text>`;
  notes.forEach((n, i) => { if (n.bar) { t += `<line x1="${x - 16}" x2="${x - 16}" y1="12" y2="${12 + g * 5}" stroke="currentColor"/>`; return; } const [s, f] = posOf(H.writtenToMidi(n.d, n.acc) - 12, song.top); const y = 12 + (s - 1) * g; t += `<rect x="${x - 10}" y="${y - 9}" width="20" height="18" fill="var(--panel2)"/><text id="mt${i}" x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">${f}</text>`; x += 44; });
  t += '</svg>';
  return `<div class="card w" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h4 style="margin:0">Melody (public domain)</h4><button class="btn" id="sgMel">▶ Play melody</button></div><div class="scroll"><div style="min-width:${Math.min(900, W)}px">${H.staffSVG(notes, { sp: 44, end: 1, id: 'mn' })}${t}</div></div><p class="note">Top: notation. Bottom: TAB. Notes light up as they play.</p></div>`;
}

/* ---------- Songs chapter ---------- */
let filt = { l: 0, s: '', g: '', q: '' }, sel = null;
const STYLES = [...new Set(SONGS.map(s => s.s))];

/* ---------- my songs: learning / can play / mastered (saved on the account when logged in) ---------- */
const slugOf = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 25).replace(/-+$/, '');
const ST = ['Not started', 'Learning', 'I can play it', 'Mastered'], STI = ['', '📖', '🎸', '🏆'];
const statusOf = t => { try { const pr = JSON.parse(localStorage.getItem('gth-prog') || '{}'); return pr['song-' + slugOf(t)] || 0; } catch (e) { return 0; } };
const setStatus = (t, v) => { try { const pr = JSON.parse(localStorage.getItem('gth-prog') || '{}'); const k = 'song-' + slugOf(t); if (v) pr[k] = v; else delete pr[k]; localStorage.setItem('gth-prog', JSON.stringify(pr)); } catch (e) {} if (window.GTH && GTH.song) GTH.song(slugOf(t), v).catch(() => {}); };
const STYC = { 'Kids and traditional': ['#2bb673', '#127a4b'], 'Folk and country': ['#c9a227', '#7a5a14'], 'Blues and rock and roll': ['#3a86ff', '#1b3f8f'], 'Rock and pop classics': ['#e63946', '#7c1720'], 'Modern pop': ['#9b5de5', '#4b2390'], 'Rock and metal riffs': ['#374151', '#0b1120'], 'Classical': ['#a16207', '#422006'], 'Reggae and world': ['#0f9d8a', '#0b4f47'] };
function thumb(s) { const [a, b] = STYC[s.s] || ['#1d2d52', '#0b1120']; const ch = (s.sec ? bars(s.sec).flat()[0] : (s.chords || '').split(' ')[0]) || '♪';
  return `<svg class="sg-thumb" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="tg${slugOf(s.t)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="120" fill="url(#tg${slugOf(s.t)})"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="0" x2="320" y1="${22 + i * 15}" y2="${22 + i * 15}" stroke="#fff" stroke-opacity=".12" stroke-width="${1 + i * .3}"/>`).join('')}<circle cx="262" cy="60" r="70" fill="#fff" opacity=".06"/>
  <text x="18" y="92" font-family="Fraunces,Georgia,serif" font-size="58" font-weight="600" fill="#fff" opacity=".95">${esc(ch.replace('#', '♯'))}</text><text x="302" y="104" text-anchor="end" font-size="34" fill="#fff" opacity=".35">${s.riff ? '🎸' : s.pd ? '🎼' : '♫'}</text></svg>`; }
function render(h) { H = h;
  return `<h2>Songs</h2><p class="lead">${SONGS.length} well-known songs from easy to hard. Tap a song to see its chords and hear the chord progression with its strumming pattern.</p>
  <div class="card w"><div class="row"><input type="search" id="sgQ" placeholder="Search a song or artist" style="flex:1 1 240px"></div>
  <div class="row" style="margin-top:10px"><b style="min-width:90px">Level</b><div class="chips" id="sgL">${['All', 'Easy', 'Medium', 'Hard'].map((n, i) => `<button class="chip ${i ? '' : 'on'}" data-v="${i}">${n}</button>`).join('')}</div></div>
  <div class="row" style="margin-top:8px"><b style="min-width:90px">Style</b><div class="chips" id="sgS"><button class="chip on" data-v="">All</button>${STYLES.map(s => `<button class="chip" data-v="${esc(s)}">${s}</button>`).join('')}</div></div>
  <div class="row" style="margin-top:8px"><b style="min-width:90px">Mine</b><div class="chips" id="sgM">${[["", "All songs"], ["1", "📖 Learning"], ["2", "🎸 Can play"], ["3", "🏆 Mastered"], ["any", "⭐ All my songs"]].map(([v, n], i) => `<button class="chip ${i ? "" : "on"}" data-v="${v}">${n}</button>`).join("")}</div></div>
  <div class="row" style="margin-top:8px"><b style="min-width:90px">Guitar</b><div class="chips" id="sgG"><button class="chip on" data-v="">All</button>${Object.entries(GTN).map(([k, v]) => `<button class="chip" data-v="${k}">${v}</button>`).join('')}</div></div></div>
  <div id="sgDetail"></div><div class="grid" id="sgList" style="margin-top:14px"></div>
  <p class="note" style="margin-top:14px">Chords are the common teaching versions. Famous riffs and fingerstyle parts are listed with what to practise; learn the exact notes from a licensed songbook or TAB. Public-domain songs include their full melody.</p>`; }
function drawList() {
  const L = SONGS.filter(s => (!filt.m || (filt.m === 'any' ? statusOf(s.t) > 0 : statusOf(s.t) === +filt.m)) && (!filt.l || s.l === filt.l) && (!filt.s || s.s === filt.s) && (!filt.g || s.gt.includes(filt.g)) && (!filt.q || (s.t + ' ' + s.a).toLowerCase().includes(filt.q)));
  H.$('#sgList').innerHTML = L.map(s => { const i = SONGS.indexOf(s); const chs = s.sec ? [...new Set(bars(s.sec).flat())] : (s.chords || '').split(' ').filter(Boolean);
    const stv = statusOf(s.t); return `<button class="card sg-card" data-i="${i}" style="text-align:left;cursor:pointer;font:inherit;color:inherit;${sel === i ? 'border:2px solid var(--gold)' : ''}">${thumb(s)}${stv ? `<span class="sg-st s${stv}">${STI[stv]} ${ST[stv]}</span>` : ''}<div class="row" style="justify-content:space-between"><span class="tag" style="background:${LVC[s.l]}">${LV[s.l]}</span>${s.pd ? '<span class="tag o">Melody included</span>' : s.riff ? '<span class="tag">Riff / fingerstyle</span>' : '<span class="tag">Play-along chords</span>'}</div><h4 style="margin:8px 0 2px">${s.t}</h4><div class="muted">${s.a} · ${s.y}</div><div class="note" style="margin-top:6px">${chs.map(c => c.replace('#', '♯').replace(/b(?=5|$)/, '♭')).join(' · ')}</div></button>`; }).join('') || '<p class="muted">No songs match these filters.</p>';
}
function showSong(i) {
  H.stopLoop(); sel = i; const s = SONGS[i]; drawList();
  const allB = s.sec ? bars(s.sec) : []; const chs = s.sec ? [...new Set(allB.flat())] : (s.chords || '').split(' ').filter(Boolean);
  const pat = PATS.find(p => p.id === s.p) || PATS[0];
  let bi = 0;
  H.$('#sgDetail').innerHTML = `<div class="card w" style="margin-top:16px;border:3px solid var(--acc)">
   <div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${s.t}</h3><div class="muted">${s.a} · ${s.y}</div></div><button class="btn g sm" id="sgClose">Close</button></div>
   <div class="sg-track" role="group" aria-label="My progress on this song"><b>My progress:</b>${ST.map((n, k) => `<button type="button" class="chip ${statusOf(s.t) === k ? 'on' : ''}" data-st="${k}">${k ? STI[k] + ' ' : ''}${n}</button>`).join('')}</div>
   <div class="chips" style="margin:10px 0"><span class="tag" style="background:${LVC[s.l]}">${LV[s.l]}</span><span class="tag">${s.s}</span><span class="tag">Key: ${s.k}</span>${s.c ? `<span class="tag o">Capo ${s.c}</span>` : ''}${s.gt.split('').map(g => `<span class="tag">${GTN[g]}</span>`).join('')}${s.tech.map(t => `<span class="tag o">${t}</span>`).join('')}</div>
   <div class="chordgrid" id="sgCh">${chs.map(n => { const c = H.getChord(n.replace(/^([A-G])#/, '$1♯')) || H.getChord(n); return c ? `<div class="chordcard" data-n="${esc(n)}"><b>${n.replace('#', '♯').replace(/^([A-G])b/, '$1♭')}</b>${H.chordSVG(c)}</div>` : ''; }).join('')}</div>
   ${s.sec ? `<h4 style="margin-top:14px">Chord chart</h4>${s.sec.map((sc, k) => `<div style="margin:6px 0"><b>${sc[0]}</b><div class="chips" style="margin-top:4px">${sc[1].split(/\s+/).map(t => `<span class="chip sgBar" style="cursor:default;min-width:64px;justify-content:center">${t.split('.').map(x => x.replace('#', '♯').replace(/^([A-G])b/, '$1♭')).join(' / ')}</span>`).join('')}</div></div>`).join('')}
   <div class="row" style="margin-top:12px"><button class="btn" id="sgPlay">▶ Play along</button><label>Pattern <select id="sgPat">${PATS.map(p => `<option value="${p.id}" ${p.id === pat.id ? 'selected' : ''}>${p.n} (${p.ts})</option>`).join('')}</select></label><label>BPM <input type="number" id="sgBpm" value="${s.bpm}" min="20" max="1200" style="width:90px"></label><button class="btn g sm" id="sgSlow">Practice speed (70%)</button></div>
   <div class="strum" id="sgGrid" style="margin-top:10px"></div>` : `<div class="card" style="margin-top:12px"><b>Riff or fingerstyle piece.</b> Practise: ${s.tech.join(', ')}. ${s.chords ? `Chords and power chords used: ${s.chords.replace(/#/g, '♯').replace(/b5/g, '♭5')}.` : ''} Learn the exact notes from a licensed songbook or TAB.</div>`}
   ${s.pd ? melBlock(s) : ''}</div>`;
  H.$('#sgDetail').querySelector('.sg-track').onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; setStatus(s.t, +b.dataset.st); H.$$('#sgDetail .sg-track .chip').forEach(c => c.classList.toggle('on', c === b)); drawList(); };
  H.$('#sgClose').onclick = () => { H.stopLoop(); sel = null; H.$('#sgDetail').innerHTML = ''; drawList(); };
  H.$('#sgCh').onclick = e => { const c = e.target.closest('.chordcard'); if (!c) return; const fr = fretsOf(c.dataset.n); if (fr) H.strum(fr, 0, 'D', .4); };
  if (s.pd) H.$('#sgMel').onclick = () => { H.stopLoop(); const notes = parseMel(s.pd); const bt = 60 / Math.min(s.bpm, 100); let t = 0; notes.forEach((n, i) => { if (n.bar) return; const m = H.writtenToMidi(n.d, n.acc) - 12; H.pluck(m, t, .55, n.dur * bt + .2); const tt = t; setTimeout(() => { H.$$('[id^=mn]').forEach(e => { e.style.fill = ''; e.style.stroke = ''; }); H.$$('[id^=mt]').forEach(e => e.style.fill = ''); const e1 = H.$('#mn' + i); if (e1) { e1.style.fill = e1.getAttribute('fill') === 'none' ? 'none' : 'var(--acc)'; e1.style.stroke = 'var(--acc)'; } const e2 = H.$('#mt' + i); if (e2) e2.style.fill = 'var(--acc)'; }, tt * 1000); t += n.dur * bt; }); };
  if (!s.sec) return;
  const grid = () => { const p = PATS.find(x => x.id === H.$('#sgPat').value); H.$('#sgGrid').style.gridTemplateColumns = `repeat(${p.p.length},minmax(0,1fr))`; H.$('#sgGrid').innerHTML = [...p.p].map(c => `<div><div class="ar" style="font-size:${p.p.length > 8 ? 16 : 24}px">${sym(c)}</div></div>`).join(''); };
  grid(); H.$('#sgPat').onchange = () => { grid(); if (H.loopKind() === 'song') { H.stopLoop(); H.$('#sgPlay').click(); } };
  H.$('#sgSlow').onclick = () => { H.$('#sgBpm').value = Math.round(s.bpm * .7); };
  H.$('#sgPlay').onclick = () => { if (H.loopKind() === 'song') { H.stopLoop(); return; } const p = PATS.find(x => x.id === H.$('#sgPat').value); const bpm = +H.$('#sgBpm').value || s.bpm; const n = p.p.length; const FR = {}; allB.flat().forEach(c => FR[c] = fretsOf(c));
    H.startLoop(stepDurFn(p, bpm, p.swing), () => allB.length * n, (st, t) => { const b = Math.floor(st / n), k = st % n; const parts = allB[b]; const chn = parts[Math.min(parts.length - 1, Math.floor(k / (n / parts.length)))]; const w = t - H.ac().currentTime; playSlot(p.p[k], FR[chn], w, k, k === 0, p.id === 'gallop'); if (k % p.div === 0) H.click(t, k === 0 && false); },
      () => { const b = H.$('#sgPlay'); if (b) b.textContent = '▶ Play along'; H.$$('.sgBar').forEach(x => x.classList.remove('on')); H.$$('#sgGrid > div').forEach(d => d.classList.remove('hit')); }, 'song',
      st => { const b = Math.floor(st / n), k = st % n; H.$$('.sgBar').forEach((x, j) => x.classList.toggle('on', j === b)); H.$$('#sgGrid > div').forEach((d, j) => d.classList.toggle('hit', j === k)); });
    H.$('#sgPlay').textContent = '■ Stop'; };
  H.$('#sgDetail').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function init(h) { H = h; sel = null;
  const chipSet = (id, key, num) => H.$(id).onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filt[key] = num ? +b.dataset.v : b.dataset.v; H.$$(id + ' .chip').forEach(c => c.classList.toggle('on', c === b)); drawList(); };
  chipSet('#sgL', 'l', 1); chipSet('#sgS', 's'); chipSet('#sgG', 'g'); chipSet('#sgM', 'm');
  filt = { l: 0, s: '', g: '', q: '', m: '' }; H.$('#sgQ').oninput = e => { filt.q = e.target.value.toLowerCase().trim(); drawList(); };
  H.$('#sgList').onclick = e => { const b = e.target.closest('[data-i]'); if (b) showSong(+b.dataset.i); };
  drawList();
}

/* ---------- Strumming chapter ---------- */
const sym = c => ({ D: '↓', U: '↑', x: '×', c: '•', B: 'B', b: 'b', '-': ' ' })[c] || c;
const COUNT = (p) => p.ts === '3/4' && p.div === 1 ? ['1','2','3'] : CNT[p.ts] ? CNT[p.ts].split(' ') : p.div === 4 ? ['1','e','&','a','2','e','&','a','3','e','&','a','4','e','&','a'] : p.ts === '12/8' ? ['1','2','3','4','5','6','7','8','9','10','11','12'] : p.ts === '6/8' ? ['1','2','3','4','5','6'] : p.ts === '3/4' ? ['1','&','2','&','3','&'] : p.div === 1 ? ['1','2','3','4'] : ['1','&','2','&','3','&','4','&'];
const GT = { '4': ['4/4 crotchets', 4, 1, '4/4', 'DDDD'], '8': ['4/4 quavers', 8, 2, '4/4', 'D-DU-UDU'], '16': ['4/4 semiquavers', 16, 4, '4/4', 'D---D-U--U-UD-U-'], '2': ['2/4 march', 4, 2, '2/4', 'D-DU'], '3q': ['3/4 crotchets', 3, 1, '3/4', 'DDD'], '6a': ['3/4 waltz', 6, 2, '3/4', 'D-DUDU'], '5': ['5/4', 10, 2, '5/4', 'D-DUD-DUDU'], '6b': ['6/8', 6, 3, '6/8', 'D-UD-U'], '7': ['7/8 (2+2+3)', 7, 2, '7/8', 'D-D-D-U'], '9': ['9/8', 9, 3, '9/8', 'D-UD-UD-U'], '12': ['12/8 blues', 12, 3, '12/8', 'D-UD-UD-UD-U'] };
const CNT = { '2/4': '1 & 2 &', '5/4': '1 & 2 & 3 & 4 & 5 &', '7/8': '1 2 3 4 5 6 7', '9/8': '1 2 3 4 5 6 7 8 9', '3/4q': '1 2 3' };
const QCH = ['G', 'C', 'D', 'Em', 'Am', 'E', 'A', 'F', 'Dm', 'E5', 'A5'];
function renderStrum(h) { H = h;
  return `<h2>Strumming</h2><p class="lead">Tap a pattern to hear it. Then build your own.</p>
  <div class="card w row"><b>Play patterns on:</b><div class="chips" id="stCh">${QCH.map((c, i) => `<button class="chip ${i ? '' : 'on'}" data-c="${c}">${c}</button>`).join('')}</div><label>BPM <input type="number" id="stBpm" value="84" min="20" max="1200" style="width:90px"></label></div>
  <div class="chips" id="stLv" style="margin:12px 0"><button class="chip on" data-v="0">All levels</button><button class="chip" data-v="1">Easy</button><button class="chip" data-v="2">Medium</button><button class="chip" data-v="3">Hard</button></div>
  <div class="grid" id="stList"></div>
  <h3 class="sec">Pattern builder</h3>
  <div class="card w"><div class="row"><b>Grid:</b><div class="chips" id="pbG">${['4', '8', '16', '2', '3q', '6a', '5', '6b', '7', '9', '12'].map(k => [k, GT[k]]).map(([k, g]) => `<button class="chip ${k === '8' ? 'on' : ''}" data-g="${k}">${g[0]} (${g[1]})</button>`).join('')}</div></div></div>
  <div class="row" style="margin-top:10px"><b>Bars:</b><div class="chips" id="pbB"><button class="chip on" data-b="1">1 bar (repeat it)</button><button class="chip" data-b="2">2 bars</button><button class="chip" data-b="4">4 bars (a whole line)</button></div></div>
  <p class="note">Tap a box to change it: gap → down → up → muted chop → bass note. With 2 or 4 bars each bar can have its own pattern.</p>
  <div class="strum" id="pbGrid" style="margin:8px 0"></div>
  <div class="row"><b>Chords (one per bar, 4 bars):</b>${[0, 1, 2, 3].map(i => `<select class="pbC">${QCH.map(c => `<option ${['G', 'D', 'Em', 'C'][i] === c ? 'selected' : ''}>${c}</option>`).join('')}</select>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="pbPlay">▶ Play my pattern</button><label class="row" style="gap:6px"><input type="checkbox" id="pbSw"> Swing</label><button class="btn g sm" id="pbClear">Clear</button><button class="btn g sm" id="pbEx">Load campfire</button><button class="btn g sm" id="pbCopy">Copy bar 1 to every bar</button></div></div>
  <div class="grid" style="margin-top:16px">${[['Keep the hand moving', 'Down on the numbers, up on the "&". For gaps, swing past without touching the strings.'], ['Accent beats 2 and 4', 'A slightly harder strum on 2 and 4 gives a pop and rock groove.'], ['Mute for rhythm', 'Relax the fretting hand onto the strings for a percussive "chk" (×).']].map(x => `<div class="card"><h4>${x[0]}</h4><p class="adult">${x[1]}</p></div>`).join('')}</div>`; }
function initStrum(h) { H = h; let ch = 'G', lv = 0;
  const list = () => { H.$('#stList').innerHTML = PATS.filter(p => !lv || p.lvl === lv).map(p => { const cnt = COUNT(p); return `<div class="card"><div class="row" style="justify-content:space-between"><h4 style="margin:0">${p.n}</h4><span class="tag" style="background:${LVC[p.lvl]}">${LV[p.lvl]}</span></div><div class="note">${p.ts} · ${p.g}${p.swing ? ' · swung' : ''}</div>
    <div class="strum" data-sp="${p.id}" style="margin:8px 0;grid-template-columns:repeat(${p.p.length},minmax(0,1fr))">${[...p.p].map((c, i) => `<div><div class="ar" style="font-size:${p.p.length > 8 ? 15 : 24}px">${sym(c)}</div><div class="muted" style="font-size:12px">${cnt[i] || ''}</div></div>`).join('')}</div><button class="btn sm" data-play="${p.id}">▶ Play</button></div>`; }).join(''); };
  list();
  H.$('#stLv').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; lv = +b.dataset.v; H.$$('#stLv .chip').forEach(c => c.classList.toggle('on', c === b)); H.stopLoop(); list(); };
  H.$('#stCh').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; ch = b.dataset.c; H.$$('#stCh .chip').forEach(c => c.classList.toggle('on', c === b)); };
  const run = (p, frs, kind, gridEl, btn, label) => { if (H.loopKind() === kind) { H.stopLoop(); return; } H.stopLoop(); const n = p.p.length, L = p.bl || n; const bpm = () => +H.$('#stBpm').value || 84;
    H.startLoop(stepDurFn(p, bpm(), p.swing), () => Math.max(n, L * frs.length), (st, t) => { const k = st % n, j = st % L, b = Math.floor(st / L) % frs.length; playSlot(p.p[k], frs[b], t - H.ac().currentTime, j, j === 0, p.id === 'gallop'); if (j % p.div === 0) H.click(t, j === 0); },
      () => { btn.textContent = label; H.$$('div', gridEl).forEach(d => d.classList.remove('hit')); }, kind, st => [...gridEl.children].forEach((d, i) => d.classList.toggle('hit', i === st % n)));
    btn.textContent = '■ Stop'; };
  H.$('#stList').onclick = e => { const b = e.target.closest('[data-play]'); if (!b) return; const p = PATS.find(x => x.id === b.dataset.play); run(p, [fretsOf(ch)], 'st-' + p.id, H.$(`[data-sp="${p.id}"]`), b, '▶ Play'); };
  // builder
  let gtype = '8', nb = 1, grid = GT[gtype][4].split('');
  const bl = () => GT[gtype][1];
  const pbPat = () => { const g = GT[gtype]; return { id: 'custom', p: grid.join(''), div: g[2], ts: g[3], bl: g[1], swing: H.$('#pbSw').checked }; };
  const draw = () => { const p = pbPat(); const cnt = COUNT(p); const n = bl(); const el = H.$('#pbGrid'); el.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; el.style.rowGap = '6px';
    el.innerHTML = grid.map((c, i) => `<div data-i="${i}" style="cursor:pointer;min-height:${n > 8 ? 52 : 64}px${i % n === 0 && nb > 1 ? ';box-shadow:inset 3px 0 0 var(--gold,#c9a227)' : ''}"><div class="ar" style="font-size:${n > 8 ? 16 : 26}px">${sym(c)}</div><div class="muted" style="font-size:12px">${cnt[i % n] || ''}</div>${i % n === 0 && nb > 1 ? `<div style="font-size:10px;font-weight:700;color:var(--gold,#b8892b)">${n > 8 ? 'B' : 'Bar '}${i / n + 1}</div>` : ''}</div>`).join(''); };
  draw();
  H.$('#pbGrid').onclick = e => { const d = e.target.closest('[data-i]'); if (!d) return; const cyc = ['-', 'D', 'U', 'x', 'B']; const i = +d.dataset.i; grid[i] = cyc[(cyc.indexOf(grid[i]) + 1) % cyc.length]; draw(); playSlot(grid[i], fretsOf(H.$$('.pbC')[Math.floor(i / bl()) % 4].value), 0, i % bl(), false); };
  const reset = () => { grid = Array(nb).fill(GT[gtype][4]).join('').split(''); H.stopLoop(); draw(); };
  H.$('#pbG').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; gtype = b.dataset.g; H.$$('#pbG .chip').forEach(c => c.classList.toggle('on', c === b)); reset(); };
  H.$('#pbB').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const old = grid.slice(0, bl()); nb = +b.dataset.b; H.$$('#pbB .chip').forEach(c => c.classList.toggle('on', c === b)); grid = Array(nb).fill(old.join('')).join('').split(''); H.stopLoop(); draw(); };
  H.$('#pbCopy').onclick = () => { const one = grid.slice(0, bl()).join(''); grid = Array(nb).fill(one).join('').split(''); draw(); };
  H.$('#pbClear').onclick = () => { grid = grid.map(() => '-'); draw(); };
  H.$('#pbEx').onclick = () => { gtype = '8'; H.$$('#pbG .chip').forEach(c => c.classList.toggle('on', c.dataset.g === '8')); grid = Array(nb).fill('D-DU-UDU').join('').split(''); draw(); };
  H.$('#pbPlay').onclick = () => run(pbPat(), H.$$('.pbC').map(s => fretsOf(s.value)), 'pb', H.$('#pbGrid'), H.$('#pbPlay'), '▶ Play my pattern');
}
return { render, init, renderStrum, initStrum, SONGS, PATS };
})();
