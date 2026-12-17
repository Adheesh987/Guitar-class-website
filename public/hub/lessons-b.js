/* Lesson packages: Grade 3, 4, 5 */
window.LESSONS = window.LESSONS || {};
LESSONS.g3 = [
{t:'Compound time: 6/8',ic:'6/8',goal:'Feel and count compound time signatures.',kid:'Compound time gallops: "1 and a, 2 and a"!',b:[
['p','In <b>simple time</b> each beat splits into 2. In <b>compound time</b> each beat splits into 3, and the beat is a dotted crotchet. 6/8 has 2 beats per bar, 9/8 has 3, 12/8 has 4.'],
['tbl',[['Time','Beats','Beat note','Feel'],['6/8','2','Dotted crotchet','Jig, ballad'],['9/8','3','Dotted crotchet','Slip jig'],['12/8','4','Dotted crotchet','Slow blues, doo-wop']]],
['st','E5/.5 F5/.5 G5/.5 A5/.5 G5/.5 F5/.5 | E5/1.5 E5/1.5','lab','6/8'],
['p','Count "1 2 3 4 5 6" with accents on 1 and 4.'],
['strum','D-UD-U','Em'],
['try','bar','hard',{ts:[[6,8],[9,8],[12,8]]}]],
q:[['How many beats does 6/8 have (felt)?','2 dotted-crotchet beats','6 crotchet beats|3 minim beats|8 beats','Six quavers grouped in two threes.'],
['Compound time beats divide into...','3','2|4|5','That is what makes it compound.'],
['12/8 is common in...','Slow blues','Marches|Waltzes only|Baroque gavottes','The slow blues "triplet feel" is 12/8.']]},

{t:'Triplets, anacrusis and syncopation',ic:'3',goal:'Play triplets, pick-up notes and off-beat accents.',kid:'Three notes squashed into one clap, a run-up before bar 1, and claps between beats!',b:[
['sym','Triplet'],
['p','A <b>triplet</b> fits 3 notes in the time of 2. Quaver triplets fill one crotchet: "tri-pl-et".'],
['p','An <b>anacrusis</b> (upbeat, pick-up) is a short first bar leading into bar 1. The last bar is usually shortened to match.'],
['st','D5 | G5 G5 A5 B5 | G5/2 D5','lab','3/4'],
['p','<b>Syncopation</b> puts the accent on weak beats or the "&"s. It gives funk, reggae and pop their bounce.'],
['strum','D-DU-U-U','C'],
['try','ear','med',{types:['rhythm']}]],
q:[['A triplet fits 3 notes into the time of...','2','4|3|1','Three in the time of two of the same kind.'],
['An anacrusis is...','Pick-up notes before the first full bar','The last chord at the very end|A scale you play before you start|A loud accent on the first beat','Like "Happy" in Happy Birthday.'],
['Syncopation means...','Accents on off-beats or weak beats','Playing very fast|Playing all down-strokes|A slow ending','It shifts the emphasis between the beats.']]},

{t:'Intervals with quality',ic:'M3',goal:'Name intervals as major, minor or perfect.',kid:'Intervals have full names, like "major 3rd" and "perfect 5th"!',b:[
['ladder'],
['p','Count semitones (frets on one string). 2nds, 3rds, 6ths and 7ths are <b>major</b> or <b>minor</b>. Unisons, 4ths, 5ths and octaves are <b>perfect</b>.'],
['tbl',[['Semitones','Interval','Song hook'],['3','Minor 3rd','Smoke on the Water (first two notes)'],['4','Major 3rd','When the Saints'],['5','Perfect 4th','Here Comes the Bride'],['7','Perfect 5th','Twinkle Twinkle, Star Wars'],['12','Octave','Somewhere Over the Rainbow']]],
['fb','5:3:C* 4:2:E 4:5:G 3:5:C*',12,'From C: E is a major 3rd, G a perfect 5th, C an octave.'],
['link','theory-tools','Open the interval explorer'],
['try','ear','med',{types:['interval']}]],
q:[['How many semitones in a perfect 5th?','7','5|4|8','Power chords are root + perfect 5th: 7 frets on one string.'],
['C to E♭ is a...','Minor 3rd','Major 3rd|Perfect 4th|Major 2nd','3 semitones = minor 3rd.'],
['Which intervals are called "perfect"?','Unison, 4th, 5th, octave','2nd, 3rd, 6th|All of them|Only the octave','The others are major or minor.']]},

{t:'Keys to 3 sharps and flats, harmonic minor',ic:'♯♯♯',goal:'Know A and E♭ major, their relative minors, and the harmonic minor.',kid:'More secret key codes, plus a spooky minor scale!',b:[
['tbl',[['Key','Signature','Relative minor'],['A major','F♯ C♯ G♯','F♯ minor'],['E♭ major','B♭ E♭ A♭','C minor']]],
['cof','A'],
['p','The <b>harmonic minor</b> raises the 7th note of the natural minor by a semitone. It creates a 1½-tone gap between notes 6 and 7, giving an exotic, classical sound. The raised 7th is written as an accidental, not in the key signature.'],
['sc','A','Harmonic minor',12],
['st','A4 B4 C5 D5 | E5 F5 G#5 A5/2','lab'],
['try','scale','med',{pool:[['A','hmin'],['E','hmin'],['A','maj'],['Eb','maj']]}]],
q:[['A harmonic minor raises which note?','The 7th (G becomes G♯)','The 3rd|The 6th|The 2nd','Raised 7th = leading note.'],
['E♭ major has how many flats?','3','2|4|1','B♭ E♭ A♭.'],
['The relative minor of A major is...','F♯ minor','A minor|C♯ minor|E minor','Three semitones below A is F♯.']]},

{t:'Primary chords and cadences',ic:'V→I',goal:'Find chords I, IV and V and hear perfect and plagal cadences.',kid:'Endings that say "THE END" or "A-men"!',b:[
['p','Build triads on notes 1, 4 and 5 of a major scale. These <b>primary chords</b> are all major and can harmonise most simple melodies.'],
['tbl',[['Key','I','IV','V'],['C','C','F','G'],['G','G','C','D'],['D','D','G','A'],['A','A','D','E'],['E','E','A','B']]],
['p','A <b>cadence</b> is a musical full stop. <b>Perfect</b>: V to I (finished). <b>Plagal</b>: IV to I (the "Amen" ending).'],
['ch','G C D'],
['link','theory-tools','Hear all cadences'],
['try','ear','med',{types:['cadence']}]],
q:[['In D major, chord V is...','A','G|E|B','D E F♯ G A: the 5th note is A.'],
['A perfect cadence is...','V to I','IV to I|I to V|V to vi','The strongest ending.'],
['A plagal cadence sounds like...','"Amen"','A question|A surprise|A siren','IV to I is used at the end of hymns.']]},

{t:'E-shape barre chords',ic:'F',goal:'Play F and other E-shape barre chords.',kid:'Your first finger becomes a moving capo!',b:[
['ch','F Fm F#m'],
['p','Take an open E chord, re-finger it with 2 3 4, then lay finger 1 flat across all strings one fret higher. That is F. Slide the shape anywhere: the root on string 6 names the chord.'],
['fb','6:1:F* 5:3:C 4:3:F* 3:2:A 2:1:C 1:1:F*',12,'F major: E shape at fret 1.'],
['steps',['Roll finger 1 slightly onto its bony side.','Keep the thumb behind the neck, low.','Use arm weight (pull back gently) instead of squeezing.','Check each string; adjust only the buzzing ones.']],
['p','Remove finger 2 for the minor shape (Fm). Start with a mini barre on 2 strings and grow it.'],
['ch','Gm'],
['try','chord','med',{pool:['F','Fm','F#m','Gm']}]],
q:[['An E-shape barre chord gets its name from the note on...','String 6','String 1|String 3|The headstock','The root is under the barre on the low E string.'],
['E-shape barre at fret 3 is...','G','F|A|C','String 6 fret 3 = G.'],
['To turn F into Fm you...','Lift finger 2 (the 3rd)','Add finger 4|Move the barre|Mute string 1','The 3rd lowers to the barre fret.']]},

{t:'A-shape barre chords',ic:'Bm',goal:'Play Bm, B♭, Cm and other A-shape barres.',kid:'A second moving shape, with the root on string 5!',b:[
['ch','Bb B Bm Cm'],
['p','The A-shape barre has its root on <b>string 5</b>. Barre with finger 1, then either use fingers 2 3 4 (or a ring-finger mini barre) for major, or the Am shape for minor.'],
['fb','5:2:B* 4:4:F# 3:4:B* 2:3:D 1:2:F#',12,'B minor: A-minor shape at fret 2.'],
['p','With both shapes you can play any major or minor chord in two places on the neck.'],
['tbl',[['Chord','E shape (root string 6)','A shape (root string 5)'],['C','fret 8','fret 3'],['D','fret 10','fret 5'],['G','fret 3','fret 10'],['Bm','fret 7','fret 2']]],
['try','chord','med',{pool:['Bm','Bb','Cm','B']}]],
q:[['An A-shape barre has its root on string...','5','6|4|1','The open A shape roots on the A string.'],
['A-shape minor barre at fret 2 is...','Bm','Am|C♯m|Dm','String 5 fret 2 = B.'],
['C major A-shape is at fret...','3','5|8|1','String 5 fret 3 = C.']]},

{t:'Travis picking',ic:'\u{1D158}',goal:'Play alternating bass with melody on top.',kid:'Your thumb goes "boom-chick" while fingers play the tune!',b:[
['p','<b>Travis picking</b> (after Merle Travis) uses a steady alternating thumb on two bass strings while the fingers add notes on top. Folk, country and fingerstyle players use it everywhere.'],
['tab','5:3 2:1 4:2 3:0 5:3 2:1 4:2 3:0','C chord: thumb on 5 and 4, fingers in between'],
['tab','6:3 1:3 4:0 2:0 6:3 1:3 4:0 2:0','G chord version'],
['steps',['Get the thumb going alone: strings 5, 4, 5, 4 on every beat.','Add one finger note on the "&" after beat 1.','Build up to a note on every "&".','Keep the thumb steady whatever the fingers do.']],
['tip','Steel-string players often use a thumb pick and palm-mute the bass lightly.']],
q:[['In Travis picking, the thumb...','Alternates between two bass strings steadily','Plays the melody on the top strings|Rests on the body and stays still|Strums all six strings on each beat','The steady bass is the engine.'],
['Travis picking is common in...','Folk and country','Death metal|Baroque opera|Drum and bass','Merle Travis was a country guitarist.'],
['Finger notes are often placed on...','The "&"s between thumb notes','Only on beat 1 of each bar|Only at the very end of the song|Only when the thumb stops playing','They fill the gaps in the thumb pattern.']]},

{t:'Natural harmonics',ic:'◇',goal:'Play bell-like harmonics at frets 12, 7 and 5.',kid:'Touch lightly over the fret wire for a magic bell sound!',b:[
['sym','Natural harmonic|Arm'],
['p','Lightly touch the string <b>directly above the fret wire</b> (do not press), pick, then lift the finger. Strongest at fret 12 (octave), 7 and 19 (octave + 5th), 5 and 24 (two octaves).'],
['fb','1:12:◇ 2:12:◇ 3:12:◇ 4:12:◇ 5:12:◇ 6:12:◇ 1:7:◇ 2:7:◇ 3:7:◇ 4:7:◇ 5:7:◇ 6:7:◇ 1:5:◇ 2:5:◇ 3:5:◇ 4:5:◇ 5:5:◇ 6:5:◇',12,'Harmonic points at frets 5, 7 and 12.'],
['p','Pick near the bridge for a brighter harmonic. Classical notation writes "arm. 12" or diamond-shaped noteheads.'],
['tip','Harmonics are also great for tuning: compare the 5th-fret harmonic of one string with the 7th-fret harmonic of the next.']],
q:[['To play a natural harmonic you...','Touch the string lightly over the fret wire','Press hard behind the fret|Bend the string|Mute with your palm','Do not press it down.'],
['The 12th-fret harmonic sounds...','An octave above the open string','The same as the open string|A 5th lower than the open string|Two octaves below the open string','It divides the string in half.'],
['Which fret gives a strong natural harmonic?','Fret 12','Fret 6|Fret 1|Fret 11','Strong harmonics ring at frets 12, 7 and 5 (and 19 and 24).']]},

{t:'Pentatonic boxes and positions',ic:'V',goal:'Connect pentatonic boxes 1 to 3 and read Roman numeral positions.',kid:'Puzzle pieces that join to cover the neck!',b:[
['sc','A','Minor pentatonic',15],
['p','The five pentatonic shapes link together up the neck. Box 1 starts at fret 5 in A. Box 2 starts at fret 7-8, box 3 at fret 9-10. Box 5 sits below box 1 (frets 2-5).'],
['fb','6:8:C 6:10:D 5:7:E 5:10:G 4:7:A* 4:10:C 3:7:D 3:9:E 2:8:G 2:10:A* 1:8:C 1:10:D',12,'A minor pentatonic box 2.'],
['p','A <b>position</b> is where your first finger sits. Classical music shows it in Roman numerals: V = fifth position (finger 1 at fret 5).'],
['sym','Position (Roman numerals)'],
['tbl',[['Roman','Number'],['I','1'],['III','3'],['V','5'],['VII','7'],['IX','9'],['XII','12']]],
['try','impro','easy',{prog:'easy'}]],
q:[['What does V mean in classical guitar music?','Fifth position','Play loudly|Strum down|Fret 15','Roman numeral V = 5.'],
['How many pentatonic box shapes are there?','5','3|7|12','One for each note of the scale.'],
['IX is...','9','11|4|6','IX = 10 minus 1 = 9.']]},

{t:'Road maps and musical form',ic:'\u{1D10B}',goal:'Follow the music road map signs (the sign, jump to the ending) and spot AB and ABA song shapes.',kid:'Signs that tell you where to jump, and plans for how songs are built!',b:[
['sym','Segno|Coda|1st and 2nd time'],
['p','Road map signs tell you where to go. <b>Go back to the sign</b> (the curly S with dots), play until it says <b>jump to the ending</b>, then skip to the ending sign (the circle with a cross).'],
['flow','Bars 1-4>Bars 5-8 (the sign is at bar 5)>Go back to the sign (bar 5)>Jump at bar 8>Ending section'],
['p','<b>Binary form</b> = A B (two sections). <b>Ternary form</b> = A B A (the first section returns).'],
['k','Binary is a sandwich with two slices. Ternary is slice, filling, slice!'],
['try','gmq','med',{}]],
q:[['"Go back to the sign" means go back to...','The curly S sign','The beginning|The ending sign|The last bar','Find the curly S with two dots and play from there.'],
['Ternary form is...','A B A','A B|A A B B|A B C D','The first section comes back.'],
['What is this sign?','The ending sign: jump here to finish','Go back to the start|Pause|Repeat','A circle with a cross marks the ending section.',['sym','Coda']]]},

{t:'Bass clef, tone production and Grade 3 review',ic:'\u{1D122}',goal:'Recognise bass clef notes and use rest strokes and free strokes.',kid:'The bass clef has its own note code, and two ways to pluck!',b:[
['sym','Bass clef'],
['p','Bass clef lines from the bottom: <b>G B D F A</b> (Good Boys Deserve Fudge Always). Spaces: <b>A C E G</b> (All Cows Eat Grass). Bass guitar and the piano left hand use it.'],
['h','Rest stroke and free stroke'],
['p','<b>Rest stroke (apoyando)</b>: the finger plucks through and rests on the next string. Strong, round tone for melodies. <b>Free stroke (tirando)</b>: the finger plucks and moves into the palm. Used for broken chords and chords.'],
['hand','pima'],
['tip','Ask students to play a melody with rest strokes, then free strokes, and describe the difference in tone.'],
['link','course-g3-check','Take the Grade 3 Final Test']],
q:[['Bass clef line notes from the bottom are...','G B D F A','E G B D F|F A C E|A C E G','Good Boys Deserve Fudge Always.'],
['A rest stroke finishes...','Resting on the next string','In the palm|On the headstock|Off the guitar','Apoyando = supported.'],
['Free stroke is mostly used for...','Broken chords and chords','Only loud melodies|Bends|Palm muting','The finger avoids the next string so it can keep ringing.']]},
];

LESSONS.g4 = [
{t:'New music words: UK note names and Italian terms',ic:'Aa',goal:'Learn the grown-up names for the notes, speeds, volumes and road map signs you already know.',kid:'You already know what these mean. Now you learn their real names, like learning a word in another language!',b:[
['h','UK names for note lengths'],
['p','In the UK and in exam books, note lengths have their own names. You already know them in plain words.'],
['tbl',[['You know it as','UK name','Beats in 4/4'],['Whole note','Semibreve','4'],['Half note','Minim','2'],['Quarter note','Crotchet','1'],['Eighth note','Quaver','½'],['Sixteenth note','Semiquaver','¼'],['Dotted half note','Dotted minim','3']]],
['rh','Semibreve,Minim,Crotchet,Quaver,Semiquaver'],
['tip','Trick: "crotchet" sounds like "crochet", a little hook. A quaver has a hook (flag) on its stem.'],
['h','Italian words for loud and soft'],
['p','Music uses Italian words. The little letters you already read are short for them.'],
['tbl',[['Letter','Italian word','Meaning'],['pp','pianissimo','very soft'],['p','piano','soft'],['mp','mezzo piano','medium soft'],['mf','mezzo forte','medium loud'],['f','forte','loud'],['ff','fortissimo','very loud'],['&lt;','crescendo (cresc.)','get louder little by little'],['&gt;','diminuendo / decrescendo (dim.)','get softer little by little']]],
['sym','p: piano|mf: mezzo forte|Crescendo hairpin|Decrescendo'],
['h','Italian words for speed'],
['tbl',[['Italian word','Meaning','Rough speed'],['Largo','very slow and broad','40 to 60 BPM'],['Adagio','slow','66 to 76'],['Andante','walking speed','76 to 108'],['Moderato','medium','108 to 120'],['Allegro','fast and lively','120 to 168'],['Presto','very fast','168 and up'],['rit. / rall.','slow down little by little',''],['accel.','speed up little by little',''],['a tempo','back to the normal speed','']]],
['h','Italian words for how to play'],
['tbl',[['Word or sign','Meaning'],['Staccato (dot)','short and detached'],['Legato (curved line)','smooth and joined'],['Tenuto (line)','hold for the full length'],['Accent (&gt;)','play this note stronger'],['Fermata (bird\'s eye)','pause and hold'],['Dolce','sweetly'],['Morendo','dying away: softer and slower at the end']]],
['h','Road map names'],
['tbl',[['You know it as','Real name'],['Go back to the start','D.C. (Da Capo)'],['The end mark','Fine (say "fee-nay")'],['Go back to the sign','D.S. (Dal Segno)'],['The curly S sign','Segno'],['The ending sign','Coda'],['Bar repeat','Simile mark (or "carry on the same way")'],['Broken chord','Arpeggio']]],
['sym','D.C. al Fine|Segno|Coda|Fermata'],
['try','gmq','med',{}]],
q:[['What is the UK name for a quarter note?','Crotchet','Minim|Quaver|Semibreve','Quarter note = crotchet = 1 beat.'],
['A minim lasts how many beats in 4/4?','2','1|3|4','Minim = half note = 2 beats.'],
['What does "forte" mean?','Loud','Soft|Fast|Slow','f = forte = loud.'],
['"Andante" means...','Walking speed','Very fast|Very slow|Get louder','Andante comes from the Italian "to walk".'],
['What does "D.C. al Fine" tell you?','Go back to the start and stop at Fine','Go to the sign, then play the coda|Repeat the bar you just played|Slow down until you reach the end','Da Capo = from the head (start). Fine = the end.'],
['"Morendo" means...','Dying away','Getting faster|Very loud|Short and bouncy','The music fades and slows as it ends.']]},
{t:'The circle of fifths',ic:'○',goal:'Use the circle of fifths to find any major key signature.',kid:'A clock of keys: go right to add sharps, left to add flats!',b:[
['cof','D'],
['p','Moving clockwise, each key is a 5th higher and adds one sharp: C G D A E B F♯. Anticlockwise, each is a 4th higher and adds a flat: F B♭ E♭ A♭ D♭ G♭.'],
['p','Sharps order: <b>F C G D A E B</b> (Father Charles Goes Down And Ends Battle). Flats: <b>B E A D G C F</b>. The last sharp is one semitone below the key note; the second-last flat names the key.'],
['link','theory-tools','Open the interactive circle'],
['try','gmq','med',{}]],
q:[['Moving clockwise round the circle adds...','A sharp','A flat|A beat|An octave','Each step is up a 5th.'],
['A major has how many sharps?','3','2|4|1','C G D A: three steps clockwise.'],
['The key with 4 flats is...','A♭ major','E♭ major|D♭ major|B♭ major','B♭ E♭ A♭ D♭: second-last flat is A♭.']]},

{t:'Four triad types',ic:'△',goal:'Build and hear major, minor, diminished and augmented triads.',kid:'Happy, sad, scary-tight and spooky-stretched!',b:[
['tbl',[['Triad','Formula','Semitones','Sound'],['Major','1 3 5','4 + 3','Bright'],['Minor','1 ♭3 5','3 + 4','Dark'],['Diminished','1 ♭3 ♭5','3 + 3','Tense'],['Augmented','1 3 ♯5','4 + 4','Unsettled']]],
['ch','C Cm Bdim Caug'],
['keys','C E G','','C major triad: C E G.'],
['link','chords','Use the chord builder'],
['try','ear','hard',{types:['chordq']}]],
q:[['A diminished triad is...','1 ♭3 ♭5','1 3 5|1 3 ♯5|1 ♭3 5','Two minor 3rds stacked.'],
['Which triad is two major 3rds stacked?','Augmented','Diminished|Minor|Major','4 + 4 semitones.'],
['C augmented contains...','C E G♯','C E G|C E♭ G♭|C E♭ G','The 5th is raised.']]},

{t:'Chords in a key',ic:'IV',goal:'Name all seven chords in a major key with Roman numerals.',kid:'Every key has a family of 7 chords!',b:[
['p','Build a triad on every note of the major scale, using only notes from the key. The pattern is always: <b>I ii iii IV V vi vii°</b>.'],
['tbl',[['Key','I','ii','iii','IV','V','vi','vii°'],['C','C','Dm','Em','F','G','Am','Bdim'],['G','G','Am','Bm','C','D','Em','F♯dim'],['D','D','Em','F♯m','G','A','Bm','C♯dim']]],
['p','Famous progressions: I V vi IV (C G Am F), vi IV I V, I vi IV V.'],
['ch','C G Am F'],
['link','theory-tools','Play progressions in any key']],
q:[['In a major key, chord vi is...','Minor','Major|Diminished|Augmented','ii, iii and vi are minor.'],
['Chord vii° in C major is...','B diminished','B minor|G major|B major','B D F.'],
['In G major, chord IV is...','C','D|Am|Em','G A B C: the 4th note is C.']]},

{t:'Inversions and slash chords',ic:'C/E',goal:'Play chords with the 3rd or 5th in the bass.',kid:'Same chord, different note at the bottom!',b:[
['p','<b>Root position</b>: root in the bass. <b>1st inversion</b>: 3rd in the bass (C/E). <b>2nd inversion</b>: 5th in the bass (C/G). The slash symbol names the bass note.'],
['fb','6:0:E 5:3:C* 4:2:E 3:0:G 2:1:C* 1:0:E',5,'C/E: play C with the open low E string in the bass.'],
['fb','6:3:G 5:3:C* 4:2:E 3:0:G 2:1:C* 1:0:E',5,'C/G: add the G on string 6.'],
['p','Inversions create smooth walking bass lines: C | C/B | Am | Am/G | F.'],
['try','chord','hard',{}]],
q:[['C/E means...','C chord with E in the bass','E chord with C in the bass|C and E only|C minor','The letter after the slash is the bass note.'],
['A 2nd inversion has which note in the bass?','The 5th','The root|The 3rd|The 7th','2nd inversion = 5th at the bottom.'],
['Why use inversions?','For smoother bass lines and voice leading','To tune the guitar more quickly|To play every chord much faster|To mute the strings you do not need','They connect chords more smoothly.']]},

{t:'Imperfect and interrupted cadences',ic:'?',goal:'Hear and use all four cadences.',kid:'A question ending and a surprise ending!',b:[
['tbl',[['Cadence','Chords','Feels like'],['Perfect','V to I','Full stop'],['Plagal','IV to I','Amen'],['Imperfect','I, ii or IV to V','Comma or question'],['Interrupted','V to vi','Surprise']]],
['p','In C: imperfect = C to G (ends on G). Interrupted = G to Am.'],
['ch','C G Am'],
['try','ear','hard',{types:['cadence']}]],
q:[['An imperfect cadence ends on...','V','I|vi|IV','It sounds unfinished.'],
['An interrupted cadence goes from V to...','vi','I|IV|ii','The expected I is replaced by vi.'],
['Which cadence sounds most final?','Perfect','Imperfect|Interrupted|None','V to I is the strongest close.']]},

{t:'7th chord types',ic:'maj7',goal:'Know all five common 7th chords.',kid:'Add a 4th note on top for jazzy, dreamy sounds!',b:[
['tbl',[['Chord','Formula','Symbol','Sound'],['Major 7','1 3 5 7','Cmaj7','Dreamy'],['Dominant 7','1 3 5 ♭7','C7','Bluesy'],['Minor 7','1 ♭3 5 ♭7','Cm7','Mellow'],['Half-diminished','1 ♭3 ♭5 ♭7','Cm7♭5 (Cø)','Dark jazz'],['Diminished 7','1 ♭3 ♭5 ♭♭7','Cdim7 (C°7)','Suspense']]],
['ch','Cmaj7 C7 Am7 Bm7b5 Cdim7'],
['p','In a major key: Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø.'],
['try','ear','hard',{types:['chordq']}]],
q:[['Which 7th chord is built 1 3 5 ♭7?','Dominant 7','Major 7|Minor 7|Diminished 7','Major triad + minor 7th.'],
['In a major key, the V chord as a 7th is...','Dominant 7','Major 7|Minor 7|Half-diminished','For example G7 in C.'],
['m7♭5 is also called...','Half-diminished','Fully diminished|Augmented|Suspended','Written ø.']]},

{t:'The CAGED system',ic:'CAGED',goal:'Play one chord in five shapes across the neck.',kid:'Five shapes that unlock the whole neck, like train carriages!',b:[
['p','The open shapes <b>C A G E D</b> can all be moved up the neck with a barre. In order up the neck they link: C shape, A shape, G shape, E shape, D shape, then C again 12 frets higher.'],
['fb','5:3:C* 4:2:E 3:0:G 2:1:C* 1:0:E',15,'C shape (open position).'],
['fb','5:3:C* 4:5:G 3:5:C* 2:5:E 1:3:G',15,'A shape at fret 3.'],
['fb','6:8:C* 5:7:E 4:5:G 3:5:C* 2:5:E 1:8:C*',15,'G shape around frets 5 to 8.'],
['fb','6:8:C* 5:10:G 4:10:C* 3:9:E 2:8:G 1:8:C*',15,'E shape at fret 8.'],
['fb','4:10:C* 3:12:G 2:13:C* 1:12:E',15,'D shape at fret 10.'],
['p','Each shape contains the root, so you can always find the chord. Link your scales to the same five shapes.']],
q:[['CAGED stands for...','The five open chord shapes C A G E D','Five scales starting on C, A, G, E, D|A tuning that uses the notes C A G E D|A strumming pattern with five beats','Every chord can be played in these 5 shapes.'],
['After the A shape (going up), which shape comes next?','G','E|D|C','C, A, G, E, D, then C again.'],
['Why learn CAGED?','To find any chord all over the neck','To tune your guitar much faster|To read bass clef music easily|To play louder without an amp','It maps chords and scales across the fretboard.']]},

{t:'Dorian and Mixolydian',ic:'Dor',goal:'Play and hear the two most common modes in rock, funk and blues.',kid:'Same notes, new home note, new mood!',b:[
['p','A <b>mode</b> starts a major scale from a different note. <b>Dorian</b> starts on note 2: a minor scale with a raised 6th (funky, jazzy). <b>Mixolydian</b> starts on note 5: a major scale with a ♭7 (rock, blues).'],
['sc','D','Dorian mode',12],
['sc','G','Mixolydian mode',12],
['tbl',[['Mode','Compared to','Special note','Example'],['Dorian','Natural minor','♮6','Oye Como Va, So What'],['Mixolydian','Major','♭7','Sweet Home Alabama, Norwegian Wood']]],
['try','scale','hard',{pool:[['D','dor'],['G','mix'],['A','dor'],['E','mix']]}]],
q:[['Dorian is like natural minor but with a raised...','6th','7th|3rd|2nd','The ♮6 gives Dorian its bright minor sound.'],
['Mixolydian is like major but with a...','♭7','♭3|♯4|♭2','It fits dominant 7th chords.'],
['D Dorian uses the notes of...','C major','D major|G major|F major','D is the 2nd note of C major.']]},

{t:'Pre-bends, release and whammy bar',ic:'w/bar',goal:'Control pre-bends, releases and tremolo-arm effects.',kid:'Push it up first, then let it fall! And make notes dive like a plane!',b:[
['sym','Pre-bend|Bend and release|Whammy bar'],
['p','<b>Pre-bend</b>: bend silently to pitch, pick, then release. <b>Bend and release</b>: pick, bend up, come back down while it rings.'],
['tab','2:8 2:10 2:8 | 3:7 3:9 3:7','Bend and release (play target notes first to check)'],
['p','The <b>whammy bar</b> (tremolo arm) on many electrics dips (and on floating bridges also raises) the pitch of all strings. Use it for vibrato, dives and "dips". Gently, as it can knock the guitar out of tune.'],
['tip','On an acoustic or classical guitar, use finger vibrato instead: there is no whammy bar.']],
q:[['In a pre-bend you bend the string...','Before picking','After picking|Never|With the whammy bar only','Then pick and release.'],
['A whammy bar changes the pitch of...','All strings at once','Only one string|Only the bass|Nothing','It moves the whole bridge.'],
['Which guitar usually has a whammy bar?','Electric','Classical|Steel-string acoustic|Ukulele','Many electric bridges are tremolo systems.']]},

{t:'Legato and hybrid picking',ic:'⌒',goal:'Play smooth legato runs and combine pick and fingers.',kid:'Pick and fingers working as a team!',b:[
['p','<b>Legato</b> playing picks as few notes as possible, joining the rest with hammer-ons, pull-offs and slides. It sounds smooth and fluid.'],
['tab','1:5 1:7 1:8 1:7 1:5 | 2:5 2:7 2:8 2:7 2:5','Pick only the first note on each string'],
['p','<b>Hybrid picking</b>: hold the pick normally and pluck higher strings with the middle and ring fingers. Great for country "chicken picking", wide intervals and fingerstyle on electric.'],
['tab','5:3+3:0 2:1 | 6:3+3:0 1:3','Pick on bass notes, fingers on the higher ones'],
['tip','Practise legato with a metronome. Uneven volume is the most common problem.']],
q:[['Legato playing uses mostly...','Hammer-ons, pull-offs and slides','Palm muting on every note|Down-strokes on every note|Harmonics at the 12th fret','Fewer picked notes = smoother sound.'],
['Hybrid picking combines...','The pick and the fingers','Two picks|Bow and pick|Slide and capo','Pick for some notes, fingers for others.'],
['"Chicken picking" is from which style?','Country','Classical|Flamenco|Baroque','A snappy hybrid-picking country technique.']]},

{t:'Tone colours and ghost notes',ic:'♪',goal:'Change tone with picking position, pizzicato and ghost notes.',kid:'Pluck in different places for bright or warm sounds!',b:[
['sym','Sul ponticello|Sul tasto|Pizzicato|Ghost note'],
['p','Where you pluck changes the colour. Near the <b>bridge</b>: bright and thin. Over the <b>neck</b>: warm and round. On electric, the pickup selector does the same: bridge = bright, neck = warm.'],
['p','<b>Pizzicato</b> (classical): rest the side of the right hand on the strings near the bridge and pluck with the thumb, for a muted, plucked sound.'],
['p','<b>Ghost notes</b> are played very quietly (shown in brackets). They add groove in funk and fingerstyle.'],
['wave','sine']],
q:[['Plucking near the bridge sounds...','Bright and thin','Warm and soft|Silent|An octave higher','Sul ponticello = near the bridge.'],
['Plucking over the neck (the fingerboard) sounds...','Warm and round','Bright and thin|Silent|An octave higher','Over the neck sounds warm. Classical music calls it sul tasto.'],
['A note in brackets in TAB is a...','Ghost note (very quiet)','Harmonic|Bend|Slide','Felt more than heard.']]},

{t:'Transposition and Grade 4 review',ic:'⇅',goal:'Transpose melodies and chords, and use enharmonics and double sharps.',kid:'Move a whole song higher or lower, like moving a picture up a wall!',b:[
['p','To <b>transpose</b>, move every note and chord by the same interval. Going from C to D (up a tone): C becomes D, F becomes G, G becomes A, Am becomes Bm.'],
['tbl',[['In C','In D','In G'],['C','D','G'],['F','G','C'],['G','A','D'],['Am','Bm','Em']]],
['sym','Double sharp|Double flat'],
['p','Enharmonic notes sound the same but are spelled differently: F♯ = G♭, B♯ = C, F\u{1D12A} = G.'],
['link','course-g4-check','Take the Grade 4 Final Test']],
q:[['Transposing C G Am F up a tone gives...','D A Bm G','C♯ G♯ A♯m F♯|E B C♯m A|D G Am F','Every chord moves up 2 semitones.'],
['F double sharp sounds the same as...','G','F♯|E|A','Two semitones above F.'],
['B♯ is enharmonic with...','C','B|A♯|D♭','B to C is a semitone, so B♯ = C.']]},
];

LESSONS.g5 = [
{t:'All keys and enharmonic pairs',ic:'♭♯',goal:'Know all major and minor keys up to 6 or 7 sharps and flats.',kid:'Now you know every key there is!',b:[
['cof','F#'],
['tbl',[['Major','Sharps/flats','Relative minor'],['B','5 ♯','G♯ minor'],['F♯ / G♭','6 ♯ / 6 ♭','D♯ / E♭ minor'],['C♯ / D♭','7 ♯ / 5 ♭','A♯ / B♭ minor'],['C♭','7 ♭','A♭ minor']]],
['p','Some keys have two names (enharmonic keys). Composers usually choose the one with fewer accidentals.'],
['try','scale','hard',{}]],
q:[['F♯ major and G♭ major are...','Enharmonic keys (same sounds)','Unrelated keys (different sounds)|Relative keys (major and minor)|Parallel keys (same key note)','6 sharps or 6 flats, same pitches.'],
['B major has how many sharps?','5','4|6|3','C G D A E B: five steps clockwise.'],
['The relative minor of E♭ major is...','C minor','G minor|E♭ minor|B♭ minor','3 semitones below E♭.']]},

{t:'Compound intervals and extended chords',ic:'9',goal:'Name 9ths, 11ths and 13ths and play extended chords.',kid:'Chords with extra sparkly notes on top!',b:[
['p','Intervals bigger than an octave are <b>compound</b>: 9th = octave + 2nd, 10th = octave + 3rd, 11th = octave + 4th, 13th = octave + 6th.'],
['p','<b>Extended chords</b> keep stacking 3rds above the 7th: 9, 11, 13. On guitar we leave out the 5th (and sometimes the root) so it is playable.'],
['ch','C9 Am9 G13'],
['tbl',[['Chord','Formula','Style'],['C9','1 3 5 ♭7 9','Funk'],['Cmaj9','1 3 5 7 9','Neo-soul'],['Cm9','1 ♭3 5 ♭7 9','R&B'],['C13','1 3 ♭7 9 13','Jazz, big band']]]],
q:[['A 9th is an octave plus a...','2nd','3rd|5th|4th','9 = 8 + 1 more step.'],
['A dominant 9 chord contains...','1 3 5 ♭7 9','1 3 5 9|1 ♭3 5 7|1 4 5 9','Dominant 7 plus the 9th.'],
['On guitar, which note is usually left out of extended chords?','The 5th','The 3rd|The 7th|The root always','The 3rd and 7th give the chord its character.']]},

{t:'Odd time and irregular divisions',ic:'7/8',goal:'Count 5/4 and 7/8 and play quintuplets and duplets.',kid:'Wonky beats: count 1-2-3, 1-2!',b:[
['p','<b>Irregular</b> time signatures group beats unevenly. 5/4 = 3+2 (Take Five) or 2+3. 7/8 = 2+2+3, 3+2+2 or 2+3+2 (Money uses 7/4).'],
['img','<svg viewBox="0 0 520 80" width="100%" style="max-width:560px">'+[2,2,3].reduce((a,n,gi)=>{let x=a.x;for(let i=0;i<n;i++){a.s+=`<rect x="${x+i*56}" y="20" width="50" height="40" rx="8" fill="${i===0?'#c9a227':'#1b2540'}"/><text x="${x+i*56+25}" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${i===0?'1':i+1}</text>`;}a.x=x+n*56+16;return a;},{x:10,s:''}).s+'</svg>'],
['p','7/8 as 2+2+3: "1 2 1 2 1 2 3".'],
['p','<b>Irregular divisions</b>: duplets (2 in the time of 3) in compound time, quintuplets (5 in the time of 4), sextuplets (6 in the time of 4).'],
['try','bar','hard',{ts:[[5,4],[7,8]]}]],
q:[['5/4 is often grouped as...','3 + 2','4 + 1|5 + 0|2 + 2 + 2','Like Take Five by Dave Brubeck.'],
['A duplet in 6/8 fits...','2 notes in the time of 3','3 in the time of 2|5 in the time of 4|4 in the time of 3','The opposite of a triplet.'],
['7/8 has how many quavers per bar?','7','8|14|6','The top number counts quavers.']]},

{t:'Chord labels and harmonising cadences',ic:'Ib',goal:'Label chords Ia, Ib, Ic and choose chords for cadences.',kid:'Little letters say which note is at the bottom!',b:[
['tbl',[['Label','Bass note','Figured bass'],['Ia','Root','5/3'],['Ib','3rd','6/3 (6)'],['Ic','5th','6/4']]],
['p','To harmonise the end of a melody, look at the last two notes. If the melody ends on the tonic (1) and the note before is 7 or 2, a <b>perfect cadence</b> (V to I) fits. If it ends on 2, 5 or 7, an <b>imperfect cadence</b> (to V) fits.'],
['p','The <b>cadential 6/4</b> (Ic V I) is a classic way to approach a perfect cadence.'],
['st','E5 D5 C5 D5 | B4/2 C5/2','lab','4/4'],
['p','Melody ends B to C (7 to 1) = perfect cadence: G to C.']],
q:[['Ib means...','Chord I with the 3rd in the bass','Chord I in root position|Chord I with the 5th in the bass|Chord II','b = 1st inversion.'],
['A melody ending 7 to 1 suggests...','A perfect cadence','A plagal cadence|An imperfect cadence|No cadence','V (with 7) to I (with 1).'],
['Ic V I is called the...','Cadential 6/4','Neapolitan|Tierce de Picardie|Picardy 7','Ic has 6/4 figures.']]},

{t:'Ornaments on guitar',ic:'tr',goal:'Play trills, mordents, turns and grace notes using slurs.',kid:'Decorations that make a note fancy!',b:[
['sym','Trill|Upper mordent|Lower mordent|Turn|Acciaccatura|Appoggiatura'],
['p','On guitar most ornaments are played with <b>slurs</b> (hammer-ons and pull-offs) on one string. A trill is a fast alternation of hammers and pulls.'],
['tab','2:1 2:3 2:1 2:3 2:1 2:3 2:1','Trill on C: rapid hammer-on and pull-off'],
['tab','2:1 2:3 2:1','Upper mordent on C: note, note above, note'],
['p','Baroque music usually starts trills on the note <b>above</b>. Check the edition notes.']],
q:[['An acciaccatura is...','A crushed grace note played very fast','A long note that leans on the beat|A fast shake between two notes|A turn around the main note','Small note with a slash.'],
['On guitar, trills are usually played with...','Hammer-ons and pull-offs','Strumming|Palm muting|Harmonics','One pick, then slurs.'],
['A turn plays...','Above, main, below, main','Main note only|Two octaves|Main, rest, main','It circles the note.']]},

{t:'All seven modes',ic:'Ⅰ…Ⅶ',goal:'Know all seven modes and their characteristic notes.',kid:'Seven flavours of the same notes!',b:[
['tbl',[['Mode','From note','Formula','Mood'],['Ionian','1','1 2 3 4 5 6 7','Happy'],['Dorian','2','1 2 ♭3 4 5 6 ♭7','Funky minor'],['Phrygian','3','1 ♭2 ♭3 4 5 ♭6 ♭7','Spanish, metal'],['Lydian','4','1 2 3 ♯4 5 6 7','Dreamy'],['Mixolydian','5','1 2 3 4 5 6 ♭7','Rock, blues'],['Aeolian','6','1 2 ♭3 4 5 ♭6 ♭7','Sad'],['Locrian','7','1 ♭2 ♭3 4 ♭5 ♭6 ♭7','Unstable']]],
['sc','E','Phrygian mode',12],
['sc','F','Lydian mode',12],
['link','scales','Explore all modes in any key'],
['try','scale','hard',{pool:[['E','dor'],['A','mix'],['C','nmin'],['G','dor']]}]],
q:[['Which mode has a ♯4?','Lydian','Dorian|Mixolydian|Phrygian','The raised 4th gives a dreamy sound.'],
['Which mode starts on the 3rd note of a major scale?','Phrygian','Dorian|Lydian|Locrian','Ionian, Dorian, Phrygian...'],
['Aeolian is another name for...','The natural minor','The major scale|Blues scale|Harmonic minor','Mode 6.']]},

{t:'Arpeggios of 7th chords',ic:'\u{1D183}',goal:'Play major 7, dominant 7 and minor 7 arpeggios.',kid:'Chords played one note at a time, up and down the neck!',b:[
['sc','C','Arpeggio: major 7th',12],
['sc','G','Arpeggio: dominant 7th',12],
['sc','A','Arpeggio: minor 7th',12],
['p','Arpeggios outline the chord. Soloing with them means every note fits the chord: this is how jazz and fusion players "play the changes".'],
['sym','Arpeggiando']],
q:[['A minor 7th arpeggio has the notes...','1 ♭3 5 ♭7','1 3 5 7|1 3 5 ♭7|1 ♭3 ♭5 ♭7','Same as the chord.'],
['G7 arpeggio notes are...','G B D F','G B D F♯|G B♭ D F|G C D F','Dominant 7th on G.'],
['Why practise arpeggios?','To outline chords in solos','To tune|To strum faster|To mute strings','Every note is a chord tone.']]},

{t:'Tapping',ic:'T',goal:'Tap notes with the picking hand.',kid:'Use your picking hand to tap notes like a drum!',b:[
['sym','Tapping'],
['p','Hammer a note onto the fretboard with a picking-hand finger (usually index or middle), then pull off to a note fretted by the other hand. Popularised by Eddie Van Halen.'],
['tab','1:12 1:5 1:8 1:12 1:5 1:8 1:12 1:5 1:8','Tap 12, pull off to 5, hammer 8 (triplets)'],
['p','Keep the pick tucked in the palm or between fingers. Mute unused strings with the fretting hand.'],
['tip','Classical and acoustic players can use tapping in percussive fingerstyle too.']],
q:[['In tapping, the higher note is played by...','The picking hand','The fretting hand only|The pick|The whammy bar','The picking hand hammers it on.'],
['After tapping you usually...','Pull off to a fretted note','Bend the string|Strum|Stop','The pull-off sounds the lower note.'],
['Who made tapping famous in rock?','Eddie Van Halen','Andrés Segovia|Bach|Merle Travis','"Eruption" (1978).']]},

{t:'Pinch harmonics and rakes',ic:'P.H.',goal:'Add squeals and percussive lead-ins on electric guitar.',kid:'A rock squeal made by brushing your thumb on the string!',b:[
['sym','Pinch harmonic|Rake'],
['p','<b>Pinch harmonic</b>: hold the pick so only a tiny tip shows. As the pick strikes, the edge of the thumb touches the string. Move along between the pickups to find the sweet spot. Needs gain (distortion).'],
['p','<b>Rake</b>: drag the pick across muted strings into the target note for a percussive "scratch".'],
['p','<b>Tremolo picking</b>: very fast alternate picking on one note, used in surf, metal and film music.'],
['wave','dist']],
q:[['A pinch harmonic is made by...','The thumb touching the string as the pick hits','Touching the 12th fret lightly with a finger|Clamping a capo onto the 5th fret|Bending the string up a whole tone','It brings out high harmonics.'],
['Pinch harmonics sound best with...','Distortion (gain)','A classical guitar|No amp|Nylon strings','Gain makes the harmonic sustain.'],
['Tremolo picking is...','Very fast alternate picking on one note','Using the whammy bar to wobble notes|A slow strum across all six strings|Playing harmonics at the 12th fret','Not the same as a tremolo effect pedal.']]},

{t:'Economy picking and 3-note-per-string scales',ic:'⇉',goal:'Play fast scales efficiently.',kid:'Different ways to move the pick for speed!',b:[
['p','<b>3-note-per-string</b> patterns put exactly three notes on each string, which makes picking patterns even.'],
['fb','6:5:A* 6:7:B 6:8:C 5:5:D 5:7:E 5:8:F 4:5:G 4:7:A* 4:9:B 3:5:C 3:7:D 3:9:E',12,'A minor 3-note-per-string (lower part).'],
['p','<b>Economy picking</b>: when changing to the next string in the same direction, keep the pick moving the same way (a small sweep). <b>Alternate picking</b> stays strict down-up.'],
['p','<b>Sweep picking</b> extends this: one smooth motion across several strings for arpeggios (Grade 6).'],
['met',80]],
q:[['Economy picking means...','Sweeping to the next string when moving in the same direction','Using only down-strokes on every string|Plucking with your fingers instead of a pick|Gliding a glass slide along the strings','It saves motion.'],
['3-note-per-string scales help because...','The picking pattern stays even','They have fewer notes|They are only for bass|They avoid frets','Same number of notes on each string.'],
['Strict alternate picking is...','Down-up every note','Down only|Random|Up only','The most consistent rhythm.']]},

{t:'Clefs and transposing instruments',ic:'\u{1D121}',goal:'Recognise alto and tenor clefs and understand transposing instruments.',kid:'Some instruments read different notes from what comes out!',b:[
['sym','Alto|Octave treble clef'],
['p','The <b>C clef</b> marks middle C. In the <b>alto clef</b> (viola) middle C is the middle line. In the <b>tenor clef</b> (cello, bassoon, trombone high parts) middle C is the 4th line.'],
['tbl',[['Instrument','Sounds'],['Guitar and bass','An octave lower than written'],['B♭ clarinet and trumpet','A tone lower'],['Horn in F','A perfect 5th lower'],['E♭ alto saxophone','A major 6th lower']]],
['p','If you play with a trumpet player, their written D sounds as C on your guitar.']],
q:[['In the alto clef, middle C is on...','The middle line','The bottom line|The top line|A ledger line','Alto clef centres on middle C.'],
['Guitar sounds...','An octave lower than written','Exactly as it is written|A tone lower than written|A 5th higher than written','That is why the octave treble clef exists.'],
['A B♭ trumpet written D sounds as...','C','D|E|B♭','A tone lower.']]},

{t:'Improvising over changes and Grade 5 review',ic:'♫',goal:'Target chord tones while improvising over a progression.',kid:'Land on the chord\'s own notes to make your solo sound amazing!',b:[
['p','Rockschool Improvisation and Interpretation and Trinity improvising tests give you a chord chart and a backing track. Good improvisers <b>target chord tones</b> on strong beats, use rhythm and space, and repeat and develop ideas.'],
['list',['Start simple: 3 to 5 notes, leave gaps','Land on the 3rd of each chord when it changes','Repeat a short idea, then vary it','Use dynamics and bends for expression']],
['try','impro','med',{prog:'med'}],
['link','course-g5-check','Take the Grade 5 Final Test']],
q:[['A "chord tone" is...','A note belonging to the current chord','Any note from any scale at all|A muted note with no pitch|An open string left ringing','Root, 3rd, 5th (and 7th).'],
['Which note best shows a chord change?','The 3rd of the new chord','The ♭5|A random note|The open E','The 3rd defines major or minor.'],
['Good improvising uses space because...','It lets phrases breathe like speech','Silence is not allowed|It is quicker|It tunes the guitar','Phrases need gaps, like sentences.']]},
];
