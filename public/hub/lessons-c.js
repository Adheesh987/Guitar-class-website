/* Lesson packages: Grade 6, 7, 8 */
window.LESSONS = window.LESSONS || {};
LESSONS.g6 = [
{t:'Non-chord tones',ic:'≈',goal:'Identify passing notes, auxiliary notes, suspensions and appoggiaturas.',kid:'Notes that are not in the chord but help the tune move!',b:[
['tbl',[['Type','How it works','Example over C'],['Passing note','Steps between two chord notes','C D E (D passes)'],['Auxiliary / neighbour','Steps away and back','E F E'],['Appoggiatura','Leaps to a dissonance on the beat, then steps','C leaps up to F, then steps down to E'],['Suspension','Held over from the previous chord, then falls a step','F held over C, resolves to E'],['Anticipation','Arrives a little early','C played before the chord changes to C'],['Échappée','Steps away, then leaps back','E F D']]],
['st','C5 D5 E5 F5 | E5/2 G5/2 | F5/2 E5/2','lab','4/4'],
['p','Ask: is the note in the chord? If not, how did it arrive and leave? That decides its name.']],
q:[['A passing note...','Moves by step between two chord notes','Is held over from the last chord|Leaps away and back|Arrives early','It fills the gap.'],
['A suspension resolves...','Down by step','Up by a 5th|It never resolves|By leap','4-3 and 9-8 suspensions fall a step.'],
['An auxiliary note...','Steps away and returns to the same note','Leaps to a note, then steps away|Is held over from the last chord|Is always the root of the chord','Also called a neighbour note.']]},

{t:'Secondary dominants',ic:'V/V',goal:'Use V of V and other secondary dominants.',kid:'A borrowed "go home" chord that points to a different chord!',b:[
['p','Any major or minor chord in a key can have its own V7. In C major: <b>V7/V</b> = D7 (leads to G), <b>V7/ii</b> = A7 (leads to Dm), <b>V7/vi</b> = E7 (leads to Am).'],
['tbl',[['Target','Secondary dominant (in C)'],['ii (Dm)','A7'],['iii (Em)','B7'],['IV (F)','C7'],['V (G)','D7'],['vi (Am)','E7']]],
['ch','C A7 Dm G7'],
['p','The raised note (C♯ in A7) is a chromatic leading note pulling up to the target root.']],
q:[['In C major, V/V is...','D7','G7|A7|E7','The V of G is D.'],
['E7 in C major usually resolves to...','Am','C|F|G','E is V of A.'],
['Secondary dominants add...','Forward pull and chromatic colour','Silence|A key change always|Only rhythm','They borrow the "pull" of a V chord.']]},

{t:'Modulation and pivot chords',ic:'↪',goal:'Change key smoothly using pivot chords.',kid:'The song moves house to a new key!',b:[
['p','<b>Modulation</b> moves to a new key. Related keys are the dominant (C to G), subdominant (C to F) and relative minor (C to Am). A <b>pivot chord</b> belongs to both keys and links them.'],
['tbl',[['Chord','In C','In G'],['Am','vi','ii'],['C','I','IV'],['Em','iii','vi']]],
['p','C | F | Am (pivot: vi in C = ii in G) | D7 | G. The D7 confirms G major.'],
['ch','C F Am D7 G'],
['p','A <b>truck driver\'s modulation</b> (common in pop) simply jumps up a semitone or tone for the last chorus.']],
q:[['A pivot chord is...','A chord shared by both keys','The last chord|A diminished chord only|A chord with no 3rd','It belongs to old and new keys.'],
['The dominant key of C major is...','G major','F major|A minor|D major','A 5th above.'],
['Am is a good pivot between C and G because...','It is vi in C and ii in G','It is I in both|It has no notes|It is a power chord','Shared chord.']]},

{t:'Voice leading',ic:'↔',goal:'Connect chords smoothly with the nearest notes.',kid:'Each note takes the shortest walk to the next chord!',b:[
['p','Keep common notes in the same voice. Move other voices by step. Avoid parallel 5ths and octaves in classical writing. On guitar, this means choosing voicings close together on the neck.'],
['fb','4:5:G 3:5:C 2:5:E',12,'C (G C E) on strings 4-3-2.'],
['fb','4:5:G 3:5:C 2:6:F',12,'F/C: only E moves to F.'],
['fb','4:5:G 3:4:B 2:6:F',12,'G7: C moves down to B. Tiny movements, smooth sound.'],
['tip','Have students find three-note voicings of a progression on strings 2-3-4 without moving more than 2 frets.']],
q:[['Good voice leading moves notes...','By the smallest possible steps','By big leaps|All in the same direction always|Randomly','Shortest path.'],
['Common notes between chords should...','Stay in the same voice','Jump an octave|Be left out|Be doubled','Keep them still.'],
['Classical harmony avoids...','Parallel 5ths and octaves','All 3rds|Major chords|Minor keys','They weaken voice independence.']]},

{t:'Borrowed chords',ic:'♭VI',goal:'Use chords from the parallel minor in a major key.',kid:'Borrowing chords from the sad twin for extra feeling!',b:[
['p','<b>Modal mixture</b> borrows chords from the parallel minor. In C major, borrow <b>iv</b> (Fm), <b>♭VI</b> (A♭), <b>♭VII</b> (B♭) and <b>♭III</b> (E♭).'],
['ch','C F Fm C'],
['p','I IV iv I gives a bittersweet sound (Creep, many Beatles songs). ♭VI ♭VII I is a classic rock "Mario cadence".'],
['ch','C Bb']],
q:[['In C major, the borrowed iv chord is...','Fm','F|Dm|Am','Minor iv from C minor.'],
['♭VII in C major is...','B♭','B|Bdim|G','A whole tone below C.'],
['Borrowed chords come from...','The parallel minor key','The relative minor|The dominant key|Nowhere','Same tonic, different mode.']]},

{t:'ii V I and tritone substitution',ic:'ii-V',goal:'Play the jazz ii V I and substitute the V with the tritone sub.',kid:'The jazz handshake: ii, V, I!',b:[
['p','The <b>ii V I</b> is the core of jazz: Dm7 | G7 | Cmaj7. The 3rd and 7th of each chord move by step (guide tones).'],
['ch','Dm7 G7 Cmaj7'],
['p','<b>Tritone substitution</b>: replace V7 with the dominant 7th a tritone away. G7 becomes D♭7. They share the same 3rd and 7th (B and F), so the pull to C stays.'],
['try','impro','hard',{prog:'hard'}]],
q:[['In C major, the ii V I is...','Dm7 G7 Cmaj7','Am7 D7 G|C F G|Em7 A7 Dm','ii = Dm7, V = G7, I = Cmaj7.'],
['The tritone substitute for G7 is...','D♭7','D7|C♯ m7|F7','A tritone above G.'],
['Why does the tritone sub work?','It shares the 3rd and 7th with the original V7','It has the same root as the original V7|It is a minor chord, so it sounds softer|It is a power chord with no 3rd at all','B and F (C♭ and F) are in both.']]},

{t:'Altered dominants',ic:'7♯9',goal:'Play 7♭9, 7♯9 and altered chords.',kid:'Extra-spicy chords that really want to go home!',b:[
['tbl',[['Chord','Notes (on E)','Sound'],['E7♭9','E G♯ B D F','Spanish, dark'],['E7♯9','E G♯ B D G','The "Hendrix chord"'],['E7♯5','E G♯ C D','Augmented tension'],['E7alt','Altered 5ths and 9ths','Maximum tension']]],
['fb','5:7:E* 4:6:G# 3:7:D 2:8:G',12,'E7♯9: the major 3rd (G♯) and ♯9 (G) clash on purpose.'],
['p','Use altered chords on the V before resolving to I or i. Over them you can play the <b>altered scale</b> (Grade 7).']],
q:[['The "Hendrix chord" is...','7♯9','maj7|m7♭5|sus4','Purple Haze uses E7♯9.'],
['Altered dominants are used...','On V before resolving','Only on I|Never in jazz|At the start of every song','They add tension that resolves.'],
['A 7♭9 chord on E includes...','F','F♯|G♯ only|C♯','♭9 of E = F.']]},

{t:'Drop 2 and shell voicings',ic:'▦',goal:'Play compact jazz voicings across string sets.',kid:'Clever chord shapes jazz players use!',b:[
['p','<b>Shell voicings</b> use only root, 3rd and 7th: the essential sound of a 7th chord. Great for comping (accompanying).'],
['fb','6:3:G* 4:3:F 3:4:B',12,'G7 shell: root, 7th, 3rd.'],
['fb','5:3:C* 4:2:E 3:4:B',12,'Cmaj7 shell.'],
['p','<b>Drop 2</b>: take a close-position 7th chord and drop the second-highest note an octave. Gives playable 4-note voicings on strings 1-4 or 2-5.'],
['tip','Comp on beats 2 and 4 with shells while a student solos.']],
q:[['A shell voicing contains...','Root, 3rd and 7th','Root and 5th|All notes|Only the 9th','The 3rd and 7th define the chord.'],
['Drop 2 means...','Dropping the second-highest note an octave','Lowering every note by an octave|Removing two notes from the chord|Detuning two strings down a tone','A voicing technique.'],
['"Comping" means...','Accompanying with chords','Composing|Competing|Compressing','Short for accompanying.']]},

{t:'Artificial harmonics',ic:'A.H.',goal:'Play harmonics anywhere using both hands.',kid:'A bell sound made with both hands working together!',b:[
['sym','Artificial harmonic'],
['p','Fret a note normally. With the picking hand, touch the string lightly with the index finger <b>12 frets higher</b> and pluck with the thumb (or ring finger). The harmonic sounds an octave above the fretted note.'],
['fb','3:2:A 3:14:◇',15,'Fret A (string 3 fret 2), touch at fret 14, pluck.'],
['p','Classical and fingerstyle players use them for "harp harmonics": alternating harmonics and normal notes (Chet Atkins, Lenny Breau, Tommy Emmanuel).']],
q:[['For an artificial harmonic, touch the string...','12 frets above the fretted note','Always exactly at the 12th fret|Right at the nut of the guitar|Just behind the fretted note','The fretted note moves the harmonic point.'],
['Which hand touches the harmonic point?','The picking hand','The fretting hand|Neither|A capo','Index touches, thumb plucks.'],
['"Harp harmonics" alternate...','Harmonics and normal notes','Bends and slides|Two guitars|Palm mutes','A cascading harp-like effect.']]},

{t:'Rasgueado, golpe and tambora',ic:'rasg.',goal:'Play flamenco-style strums and percussive effects.',kid:'Fiery flamenco tricks: flicks, taps and drum hits!',b:[
['sym','Rasgueado|Tambora'],
['p','<b>Rasgueado</b>: curl the fingers into the palm, then flick them out one after another (c a m i) across the strings for a rolling strum. <b>Golpe</b>: tap the top of the guitar with the ring finger. <b>Tambora</b>: strike the strings near the bridge with the side of the thumb.'],
['steps',['Practise single finger flicks (i) down and up.','Then 4-finger rasgueado: c a m i.','Keep the wrist still: the power comes from the fingers.','Add golpe on accents.']],
['tip','Classical guitars with a golpeador (tap plate) protect the top during golpe.']],
q:[['Rasgueado is...','Flicking the fingers out one after another','Playing a slow arpeggio with the thumb|Bending a note with two fingers|Touching the string for a harmonic','A flamenco strum.'],
['Golpe means...','Tapping the guitar top','Tuning|Sliding|Muting','Percussive tap.'],
['Tambora is played with...','The side of the thumb near the bridge','A pick, strummed over the soundhole|A slide, glided along the strings|The palm, resting on the neck','Like a little drum.']]},

{t:'Classical tremolo',ic:'p a m i',goal:'Play p-a-m-i tremolo.',kid:'Fingers rattle quickly to make one long, shimmering note!',b:[
['p','The thumb plays a bass note, then <b>a m i</b> repeat one melody note quickly. Played evenly, it sounds like a sustained melody over a moving bass. Famous example: Recuerdos de la Alhambra (Tárrega).'],
['tab','6:0 1:0 1:0 1:0 4:2 1:0 1:0 1:0 5:2 1:0 1:0 1:0','p a m i pattern on E minor'],
['p','Steel-string and electric players do <b>tremolo picking</b> instead: fast alternate picking on one note.'],
['met',60]],
q:[['Classical tremolo order is...','p a m i','p i m a|i m i m|a a a a','Thumb, then ring, middle, index.'],
['Which famous piece uses tremolo?','Recuerdos de la Alhambra','Smoke on the Water|Stairway to Heaven|Hotel California','By Francisco Tárrega.'],
['The goal of tremolo is...','An even, continuous-sounding melody','Loud strums on every single beat|Short, muted notes played quickly|Bell-like harmonics on each string','Evenness is everything.']]},

{t:'Sweep picking and musical forms',ic:'↡',goal:'Start sweep picking and know rondo and song forms.',kid:'One smooth pick motion across the strings!',b:[
['p','<b>Sweep picking</b> plays one note per string with a single smooth pick motion, like a slow strum, while the fretting hand lifts each note after playing it.'],
['tab','3:9 2:10 1:8 2:10 3:9','A minor 3-string sweep: down down down, then up up'],
['tbl',[['Form','Pattern','Example'],['Rondo','A B A C A','Classical finales'],['Theme and variations','A A1 A2 A3','Sor, Mozart variations'],['32-bar AABA','A A B A','Jazz standards'],['Verse-chorus','V C V C B C','Pop and rock']]],
['link','course-g6-check','Take the Grade 6 Final Test']],
q:[['In sweep picking, each string gets...','One note, in one pick motion','Many alternate-picked notes|Bends|Harmonics','Like a controlled strum.'],
['Rondo form is...','A B A C A','A B|A A B A|A B C','The A section keeps returning.'],
['AABA is common in...','Jazz standards','Sonatas|Fugues|Blues only','32-bar song form.']]},
];

LESSONS.g7 = [
{t:'Neapolitan and augmented sixth chords',ic:'N6',goal:'Recognise chromatic pre-dominant chords.',kid:'Special chords from outside the key for drama!',b:[
['p','The <b>Neapolitan 6th</b> is a major chord on the ♭2, usually in first inversion. In A minor: B♭/D. It leads to V.'],
['tbl',[['Augmented 6th','Notes (in A minor)','Name'],['Italian','F A D♯','It+6'],['French','F A B D♯','Fr+6'],['German','F A C D♯','Ger+6']]],
['p','All three contain the interval F to D♯ (an augmented 6th), which expands outwards to an octave E on the V chord.']],
q:[['The Neapolitan chord is built on...','♭2','♭6|5|♯4','Major chord on the flattened 2nd.'],
['Augmented 6th chords usually resolve to...','V','I|IV|vi','The aug 6th expands to the dominant octave.'],
['Which augmented 6th chord adds the note B (in A minor)?','French','Italian|German|Neapolitan','The French sixth is F A B D♯: it adds B, the 2nd note of A minor.']]},

{t:'Sequences',ic:'↗↗',goal:'Use melodic and harmonic sequences.',kid:'A pattern that walks up or down like stairs!',b:[
['p','A <b>sequence</b> repeats a pattern starting on different notes. The <b>circle-of-fifths sequence</b> moves roots down a 5th: Am Dm G C F Bdim E Am (Autumn Leaves, Fly Me to the Moon, baroque music).'],
['ch','Am Dm G C F'],
['tab','1:5 1:7 1:8 2:5 | 1:7 1:8 1:10 1:5 | 1:8 1:10 1:12 1:7','A melodic sequence: the 4-note idea repeats a step higher']],
q:[['A sequence repeats a pattern...','At a different pitch','Exactly the same|Backwards|Silently','Same shape, new starting note.'],
['Circle-of-fifths sequence roots move...','Down a 5th (up a 4th)','Up a semitone|Down a 3rd|Randomly','Am to Dm to G...'],
['Which song uses a circle-of-fifths sequence?','Autumn Leaves','Smoke on the Water|Twinkle Twinkle|Happy Birthday','ii V I chains.']]},

{t:'Counterpoint and canon',ic:'\u{1D1A0}',goal:'Play two independent lines at once.',kid:'Two tunes playing together and still fitting!',b:[
['p','<b>Counterpoint</b> combines independent melodies. Contrary motion (one up, one down) keeps lines clear. A <b>canon</b> (round) is the same tune entering later. A <b>fugue</b> develops a subject with answers in different keys.'],
['tab','5:0+1:0 5:2+2:3 4:0+2:1 4:2+2:0 | 4:3+3:2 4:2+3:0','Two-voice texture: bass climbs while melody falls'],
['p','Baroque lute and guitar music (Bach, Weiss) is full of counterpoint. Use p for the bass voice and i m a for the upper voice.']],
q:[['Contrary motion means...','Voices move in opposite directions','Voices move the same way|One voice is silent|Same notes','It keeps voices independent.'],
['A canon is...','A melody imitated by another voice entering later','A very loud chord at the very end|A scale played over two octaves|A guitar part with no melody at all','Like Row, Row, Row Your Boat.'],
['Which Bach music do guitarists often play?','His lute suites','His rock songs|His film scores|His jazz standards','Bach wrote suites for the lute, and guitarists play them today.']]},

{t:'Pedal point',ic:'↓↓',goal:'Use a held or repeated bass note under changing harmony.',kid:'One note stays put while the others move!',b:[
['p','A <b>pedal point</b> sustains or repeats one note (usually tonic or dominant) while chords change above it. On guitar, open strings make perfect pedals.'],
['tab','6:0+2:5 6:0+2:7 6:0+2:8 6:0+2:7 | 6:0+1:7 6:0+1:8 6:0+1:10 6:0+1:8','Melody over an open E pedal (classic metal and flamenco idea)'],
['ch','D Dsus4 Dsus2 D'],
['p','Inverted pedal: the held note is on top (like an open high E ringing over moving chords).']],
q:[['A pedal point is...','A held or repeated note under changing harmony','A guitar effect pedal like a delay|A very fast scale up the neck|A long rest in every voice','Named after organ pedals.'],
['Which notes are common pedals?','Tonic and dominant','Only the 7th|Random notes|The ♭2','Home and V.'],
['On guitar, easy pedal notes come from...','Open strings','Harmonics only|The whammy bar|Capo','They ring while you fret above.']]},

{t:'Polyrhythm and hemiola',ic:'3:2',goal:'Feel 3 against 2 and hemiola.',kid:'Two rhythms at once that don\'t match but still fit!',b:[
['p','<b>Polyrhythm</b>: two rhythms together, for example 3 against 2 (thumb plays 2, fingers play 3). Say "nice cup of tea" to feel 3:2.'],
['img','<svg viewBox="0 0 520 110" width="100%" style="max-width:560px"><text x="6" y="30" font-size="15" font-weight="800" fill="currentColor">3:</text>'+[0,1,2].map(i=>`<circle cx="${80+i*140}" cy="25" r="16" fill="#c9a227"/>`).join('')+'<text x="6" y="85" font-size="15" font-weight="800" fill="currentColor">2:</text>'+[0,1].map(i=>`<circle cx="${80+i*210}" cy="80" r="16" fill="#1b2540"/>`).join('')+'</svg>'],
['p','<b>Hemiola</b>: in 3/4, two bars are felt as three groups of two (like one bar of 3/2). Common at baroque cadences and in Latin music.'],
['met',60]],
q:[['3 against 2 means...','3 even notes in the time of 2 even notes','3 bars then 2 bars|A 3/2 time signature only|3 guitarists','Two layers at once.'],
['Hemiola makes two bars of 3/4 feel like...','Three groups of two','Four beats|One beat|5/4','Like a bar of 3/2.'],
['A phrase to feel 3:2 is...','"Nice cup of tea"','"Happy birthday"|"Do re mi"|"1 e & a"','The syllables line up with both pulses.']]},

{t:'Metric modulation and rubato',ic:'♩=♩.',goal:'Change tempo through note values and use expressive timing.',kid:'Stretch time like elastic, or switch speed with a clever trick!',b:[
['p','<b>Metric modulation</b>: a note value in the old tempo becomes the beat of the new one (for example the old dotted crotchet = the new crotchet). Used by Elliott Carter, prog rock and metal.'],
['p','<b>Rubato</b>: flexible time. Push and pull the tempo for expression, especially in Romantic music (Tárrega, Barrios). The accompaniment often keeps steadier than the melody.'],
['tbl',[['Marking','Meaning'],['rit. / rall.','Gradually slower'],['accel.','Gradually faster'],['a tempo','Back to speed'],['rubato','Freely'],['L\'istesso tempo','Same beat speed']]]],
q:[['Rubato means...','Flexible, expressive timing','Very loud|Very short|Exactly in time','"Stolen time".'],
['Metric modulation changes tempo by...','Making an old note value the new beat','Turning the metronome off|Changing key|Using a capo','A precise tempo relationship.'],
['L\'istesso tempo means...','Keep the same beat speed','Faster|Slower|Pause','Even if the time signature changes.']]},

{t:'Whole tone and diminished scales',ic:'◇◇',goal:'Play symmetrical scales.',kid:'Scales built from a repeating pattern!',b:[
['sc','C','Whole tone',12],
['p','<b>Whole tone</b>: six notes, all tones apart. Dreamy and floaty (Debussy, film dream sequences). Fits 7♯5 chords.'],
['sc','G','Diminished (half-whole)',12],
['p','<b>Diminished (half-whole)</b>: S T S T... Eight notes. Fits dominant 7♭9 chords. Its pattern repeats every 3 frets, so shapes move in minor 3rds.']],
q:[['The whole tone scale has how many notes?','6','7|8|5','12 semitones / 2.'],
['The half-whole diminished scale fits...','7♭9 chords','maj7 chords|Minor triads only|Power chords','It contains the ♭9, ♯9, 3 and ♭7.'],
['Diminished scale shapes repeat every...','3 frets','5 frets|12 frets|2 frets','Symmetry in minor 3rds.']]},

{t:'Melodic minor modes and bebop',ic:'alt',goal:'Use the altered scale and Lydian dominant.',kid:'Very clever jazz scales!',b:[
['tbl',[['Mode of melodic minor','From','Use over'],['Melodic minor','1','m(maj7)'],['Lydian dominant','4','7♯11'],['Altered (super Locrian)','7','7alt']]],
['sc','D','Melodic minor',12],
['p','G altered = A♭ melodic minor from G: G A♭ B♭ B D♭ E♭ F. Over G7alt it contains every tension.'],
['p','<b>Bebop scales</b> add a chromatic passing note (e.g. mixolydian + major 7th) so chord tones land on the beats.']],
q:[['The altered scale is the 7th mode of...','Melodic minor','Harmonic minor|Major|Whole tone','Super Locrian.'],
['Lydian dominant fits...','7♯11 chords','maj7 chords|m7♭5|sus2','A dominant with a ♯4.'],
['Bebop scales add...','A chromatic passing note','Two octaves|A bend|A harmonic','So chord tones fall on beats.']]},

{t:'Quartal harmony and upper structures',ic:'4ths',goal:'Build chords in 4ths and triads over basses.',kid:'Chords stacked in 4ths for a modern, open sound!',b:[
['p','<b>Quartal harmony</b> stacks 4ths instead of 3rds. "So What" voicings (Miles Davis): three 4ths and a major 3rd. Guitar\'s 4ths tuning makes these easy.'],
['fb','6:5:A 5:5:D 4:5:G 3:5:C',12,'A stack of 4ths at fret 5.'],
['p','<b>Upper structure triads</b>: play a simple triad over a different bass to imply extensions. D major over a C bass gives C with a 9th, ♯11 and 13th: a bright, dreamy Lydian sound.']],
q:[['Quartal chords are stacked in...','4ths','3rds|Octaves|Semitones','Quartal = 4ths.'],
['"So What" voicings are from...','Miles Davis\'s modal jazz','Baroque|Metal|Flamenco','Kind of Blue (1959).'],
['An upper structure triad is...','A triad over a different bass note','A power chord played on two strings|A scale made of only three notes|A bend that rises by a 3rd','It creates extended sounds.']]},

{t:'Reharmonisation',ic:'♺',goal:'Give a melody new chords.',kid:'Give an old song a brand new outfit of chords!',b:[
['steps',['Keep the melody note as a chord tone or extension of the new chord.','Try relative substitutes: I can become vi or iii.','Add a ii before every V (ii V I).','Use tritone subs or passing diminished chords between chords a tone apart.']],
['tbl',[['Original','Reharmonised'],['C | C | F | G','Cmaj7 Am7 | Dm7 G7 | Fmaj7 F♯dim7 | G7sus4 G7']]],
['try','ear','hard',{types:['chordq']}]],
q:[['A simple substitute for I is...','vi or iii','V|vii°|♭II always','They share two notes.'],
['A passing diminished chord often goes between...','Chords a tone apart','The same chord|Unrelated keys|Power chords only','For example F F♯dim7 G.'],
['Reharmonisation keeps...','The melody','The chords|The tempo only|The lyrics only','New chords, same tune.']]},

{t:'Campanella and extended techniques',ic:'\u{1D195}',goal:'Let notes ring across strings and explore extended techniques.',kid:'Let notes ring together like little bells!',b:[
['sym','Campanella'],
['p','<b>Campanella</b>: play consecutive scale notes on different strings (often using open strings) so they overlap like bells. Baroque guitar and modern fingerstyle love it.'],
['tab','3:0 2:3 1:0 2:0 1:2 1:3','Ringing scale fragment using open strings'],
['p','<b>Extended techniques</b>: prepared guitar (objects between strings), bowing (EBow or violin bow), behind-the-nut notes, string scratches, percussive body hits (Kaki King, Andy McKee).']],
q:[['Campanella means...','Letting scale notes ring across strings','Muting every note very quickly|Playing all the notes on one string|Strumming with the pick only','"Little bells".'],
['A prepared guitar has...','Objects placed on or between the strings','No strings at all on the neck|Extra frets added to the neck|A capo clamped on every fret','An avant-garde technique.'],
['Percussive fingerstyle players include...','Andy McKee and Kaki King','Bach and Handel|Segovia only|Mozart','Modern acoustic innovators.']]},

{t:'Advanced picking: sweeps and string skipping',ic:'⇌',goal:'Play 5-string sweeps and string-skipping arpeggios.',kid:'Super-fast ways to fly across the strings!',b:[
['tab','5:12 4:14 3:14 2:13 1:12 1:17 1:12 2:13 3:14 4:14 5:12','A minor 5-string sweep with a tap at the top'],
['p','<b>String skipping</b> jumps over strings for wide intervals (Paul Gilbert). Mute skipped strings with both hands.'],
['tab','6:5 6:8 4:7 4:5 3:5 3:9 1:5 1:8','String-skipping arpeggio idea'],
['link','course-g7-check','Take the Grade 7 Final Test']],
q:[['String skipping creates...','Wide interval leaps','Chords only|Harmonics|Bends','Jumping strings breaks up scale sounds.'],
['When sweeping, each note should...','Sound separately, not as a strum','Ring together like a strummed chord|Be bent up by a semitone|Be muted with the palm','Lift fingers after each note.'],
['Muting in fast playing uses...','Both hands','Neither hand|Only a capo|The whammy bar','Fretting fingers and picking palm.']]},
];

LESSONS.g8 = [
{t:'Sonata form and large forms',ic:'\u{1D11E}',goal:'Analyse large-scale forms.',kid:'Seeing the big plan behind long pieces!',b:[
['tbl',[['Section','What happens'],['Exposition','Theme 1 in tonic, theme 2 in a new key (often dominant)'],['Development','Themes broken up and moved through keys'],['Recapitulation','Both themes return in the tonic'],['Coda','Final ending']]],
['p','Other large forms: <b>fugue</b> (subject, answer, episodes), <b>suite</b> (dance movements), <b>concerto</b> (soloist and orchestra; Rodrigo\'s Concierto de Aranjuez), <b>through-composed</b> (no repeats).']],
q:[['In sonata form, the second theme in the exposition is usually in...','A related key such as the dominant','The tonic, the same as theme 1|No key at all, because it is atonal|A random key chosen each time','It returns in the tonic in the recapitulation.'],
['The development section...','Breaks up themes and moves through keys','Ends the piece|Repeats the intro exactly|Is always silent','The adventurous middle.'],
['Concierto de Aranjuez is by...','Joaquín Rodrigo','Bach|Hendrix|Sor','Guitar concerto, 1939.']]},

{t:'Renaissance and Baroque',ic:'\u{1D196}',goal:'Know early guitar music and baroque dances.',kid:'Music from hundreds of years ago, played on guitar\'s ancestors!',b:[
['p','The guitar\'s ancestors include the <b>lute</b> and Spanish <b>vihuela</b> (Luis Milán). The 5-course baroque guitar was used by Gaspar Sanz. Bach and Weiss wrote lute suites now played on guitar.'],
['tbl',[['Baroque dance','Character','Time'],['Allemande','Moderate, flowing','4/4'],['Courante','Lively','3/2 or 3/4'],['Sarabande','Slow, stately, accent on beat 2','3/4'],['Gigue','Fast, jig-like','6/8 or 12/8'],['Bourrée','Bright, starts on an upbeat','2/2']]],
['p','Performance practice: ornaments added on repeats, trills starting from the upper note, terraced dynamics.']],
q:[['A sarabande is...','Slow with an accent on beat 2','Fast and jig-like, in 6/8 time|A march with a strong beat 1|Bright, starting on an upbeat','Stately baroque dance.'],
['Gaspar Sanz wrote for the...','Baroque guitar','Electric guitar|Ukulele|Piano','17th-century Spain.'],
['The vihuela is...','A Renaissance Spanish guitar-like instrument','A Renaissance Spanish drum played with sticks|A modern effects pedal for electric guitar|A Baroque violin with only four strings','Ancestor of the guitar.']]},

{t:'Classical and Romantic guitar',ic:'♩',goal:'Know key composers and their styles.',kid:'The golden age of guitar composers!',b:[
['tbl',[['Composer','Period','Known for'],['Fernando Sor','Classical','Studies, Variations on a theme of Mozart'],['Mauro Giuliani','Classical','Concertos, sonatas'],['Johann Kaspar Mertz','Romantic','Bardenklänge'],['Francisco Tárrega','Romantic','Recuerdos de la Alhambra, Lágrima'],['Agustín Barrios','Romantic/20th c.','La Catedral'],['Andrés Segovia','Performer','Made the guitar a concert instrument']]],
['p','Romantic style: singing melodies, rubato, rich tone colour, vibrato, slides (portamento) between notes.']],
q:[['Recuerdos de la Alhambra is by...','Tárrega','Sor|Bach|Barrios','Famous tremolo study.'],
['Who made the guitar a major concert instrument in the 20th century?','Andrés Segovia','Jimi Hendrix|Bach|Merle Travis','He commissioned many works.'],
['Romantic style often uses...','Rubato and expressive tone colour','Strict mechanical timing|Only power chords|No dynamics','Personal expression.']]},

{t:'20th century: atonality and serialism',ic:'12',goal:'Understand atonal and twelve-tone music.',kid:'Modern composers broke the old rules to find new sounds!',b:[
['p','<b>Atonal</b> music has no home key. <b>Twelve-tone serialism</b> (Schoenberg) orders all 12 notes into a <b>tone row</b>, used in prime, retrograde (backwards), inversion (upside down) and retrograde inversion forms.'],
['sc','C','Chromatic',12],
['p','Guitar works: Britten\'s Nocturnal (1963), Villa-Lobos\'s Études (colourful, not serial), Henze, Brouwer.']],
q:[['Atonal music has...','No home key','One key only|Only major chords|No rhythm','No tonal centre.'],
['A tone row uses...','All 12 notes in a fixed order','Only the 7 notes of a major scale|Only chords, never single notes|Random rhythms with no fixed notes','Schoenberg\'s method.'],
['Retrograde means...','Backwards','Upside down|Louder|Twice as fast','Read the row in reverse.']]},

{t:'Minimalism and modern techniques',ic:'∞',goal:'Explore minimalism, polytonality and extended guitar sounds.',kid:'Repeat little patterns that slowly change!',b:[
['p','<b>Minimalism</b> (Steve Reich, Philip Glass): short patterns repeated and slowly changed. Reich\'s <i>Electric Counterpoint</i> was written for Pat Metheny on multiple guitars.'],
['p','<b>Polytonality</b>: two keys at once. <b>Looping</b> lets guitarists build minimalist layers live.'],
['flow','Play a phrase>Looper records>Add a layer>Change one note>Repeat']],
q:[['Minimalism uses...','Repeated patterns that slowly change','Very long melodies only|Atonal rows|No rhythm','Process music.'],
['Electric Counterpoint is by...','Steve Reich','Bach|Tárrega|Van Halen','Written for Pat Metheny, 1987.'],
['Polytonality means...','Two or more keys at once','No key|Only minor|Changing key once','Layers of keys.']]},

{t:'Jazz guitar and advanced harmony',ic:'♭9',goal:'Know jazz guitar history and advanced harmony.',kid:'Very clever chord ideas used by jazz players!',b:[
['tbl',[['Player','Known for'],['Django Reinhardt','Gypsy jazz, two-finger technique'],['Charlie Christian','Early electric jazz soloing'],['Wes Montgomery','Octaves with the thumb'],['Joe Pass','Solo chord-melody'],['Pat Metheny','Modern fusion']]],
['p','<b>Modal jazz</b> uses long stretches of one mode (So What). <b>Coltrane changes</b> move keys in major 3rds (Giant Steps). Slash chords and polychords layer harmonies.']],
q:[['Wes Montgomery is famous for...','Octaves played with the thumb','Tapping|Classical tremolo|Slide guitar','A warm thumb tone.'],
['Coltrane changes move through keys a...','Major 3rd apart','Semitone apart|5th apart only|Octave apart','Giant Steps.'],
['Django Reinhardt played...','Gypsy jazz','Heavy metal|Baroque|Bluegrass','Hot Club of France.']]},

{t:'Blues, rock and metal history',ic:'⚡',goal:'Trace electric guitar styles and their techniques.',kid:'How the electric guitar changed music forever!',b:[
['tbl',[['Era','Players','Techniques'],['Delta blues (1930s)','Robert Johnson','Fingerpicking, slide'],['Rock and roll (1950s)','Chuck Berry','Double stops, boogie'],['1960s rock','Hendrix, Clapton, Page','Bends, feedback, wah'],['1980s','Van Halen','Tapping, whammy'],['Metal','Iommi, Hetfield, Petrucci','Palm muting, drop tunings, sweeps'],['Modern','Tim Henson, Mateus Asato','Hybrid, slaps, extended range']]],
['wave','dist']],
q:[['Robert Johnson was a...','Delta blues guitarist','Metal shredder|Classical composer|Jazz organist','1930s Mississippi.'],
['Tapping became famous through...','Eddie Van Halen','Chuck Berry|Segovia|Django','"Eruption".'],
['Metal often uses...','Palm muting and drop tunings','Nylon strings and soft fingertips|Rasgueado strums on every chord|No distortion at all, only clean','Heavy, tight riffs.']]},

{t:'Composing for solo guitar',ic:'✎',goal:'Write idiomatic music for solo guitar.',kid:'Making your own music for guitar!',b:[
['p','Solo guitar music combines <b>melody, bass and harmony</b>. Write the melody on top, a bass line using open strings where possible, and fill harmony in the middle.'],
['list',['Keys that suit guitar: E, A, D, G, C and their minors (open strings ring)','Check every stretch is playable','Use idiomatic effects: harmonics, campanella, slurs, tone colour','Mark fingerings, strings and positions']],
['tab','6:0+2:0 3:1 2:0 6:0+1:0 3:1 2:0 | 5:0+2:1 3:2 2:1 5:0+1:0 3:2 2:1','Melody on top, bass on open strings']],
q:[['Idiomatic writing means...','Writing what suits the instrument','Writing randomly|Copying piano music exactly|No fingerings','Playable and natural.'],
['Which keys suit solo guitar best?','Keys using open strings such as E, A, D','Keys with 7 flats, like C♭ major|Keys with 6 sharps, like F♯ major|Only atonal music with no key','Open strings ring and free the hands.'],
['A solo guitar texture typically has...','Melody, bass and harmony','Only bass|Only chords|Drums','Three layers.']]},

{t:'Arranging and chord melody',ic:'♫',goal:'Arrange a song for solo guitar.',kid:'Play the tune and the chords at the same time!',b:[
['steps',['Choose a key where the melody sits on strings 1 and 2.','Put the melody note on top of each chord voicing.','Use shell voicings or partial chords underneath.','Fill long notes with bass movement or inner voices.']],
['fb','5:3:C* 3:4:B 2:5:E',12,'Cmaj7 with E on top: the melody note is the highest note.'],
['p','Joe Pass, Chet Atkins and Tommy Emmanuel are masters of chord melody.']],
q:[['In chord melody, the melody note should be...','The highest note of the voicing','The lowest note of the voicing|Left out so the chords can ring|Muted so only the chords are heard','So it is heard clearly.'],
['Long melody notes can be filled with...','Bass movement or inner voices','Silence, so the melody can rest|Feedback from the amplifier|A capo moved up the neck','Keeps the music moving.'],
['A master of chord melody is...','Joe Pass','Steve Reich|Schoenberg|Robert Johnson','His album Virtuoso (1973) is a landmark.']]},

{t:'Sight reading and quick study',ic:'\u{1D15F}',goal:'Read fluently in all positions.',kid:'Read new music quickly by spotting patterns!',b:[
['p','Rockschool Grades 6 to 8 use a <b>Quick Study Piece</b>: a short unseen piece you prepare in the exam. Trinity and ABRSM use sight reading.'],
['list',['First check: key, time signature, tempo, dynamics, tricky rhythms','Choose a position that covers the range','Read ahead: eyes one bar in front','Keep going: rhythm matters more than every note']],
['try','sight','hard',{}]],
q:[['When sight reading, the most important thing is to...','Keep going in time','Stop to fix every mistake|Play as fast as possible|Ignore the key','Steady rhythm wins marks.'],
['Before starting, check...','Key, time signature, tempo and dynamics','Only the title and the composer|Just the last note of the piece|Nothing, just start straight away','The 30-second scan.'],
['RSL Grades 6 to 8 use a...','Quick Study Piece','Ear test only|Improvisation only|Theory paper','An unseen piece to prepare.']]},

{t:'Performance, tone and stagecraft',ic:'★',goal:'Prepare and deliver a convincing performance.',kid:'Playing so the audience feels the music!',b:[
['list',['Warm up hands and ears before playing','Tune carefully, then check again','Plan dynamics, tone colour and phrasing for each section','Practise performing: record yourself, play for friends','Manage nerves: slow breathing, focus on the music','Stage: bow, check gear, keep going after slips']],
['tbl',[['Guitar','Tone tools'],['Electric','Pickup choice, amp gain/EQ, effects, picking strength'],['Acoustic','Pick thickness, strumming position, capo, dynamics'],['Classical','Nail shape, angle of attack, sul pont/sul tasto, vibrato']]]],
q:[['After a slip in performance you should...','Keep going','Stop and restart|Apologise loudly|Leave','Recovery shows professionalism.'],
['On classical guitar, tone colour is shaped by...','Nails, angle and plucking position','The whammy bar and the amp settings|The capo and the tuning pegs|The pickups and the volume knob','Right-hand control.'],
['A good way to practise performing is...','Recording yourself and playing for others','Only practising alone in your room|Never listening back to yourself|Skipping warm-ups to save time','Performance is a skill too.']]},

{t:'Produce your own track',ic:'REC',goal:'Record, mix and master an original track.',kid:'Record, mix it, make it shine, and share it!',b:[
['flow','Write>Set tempo and click>Record guitar>Add bass and drums>Mix>Master>Export'],
['wave','loud'],
['p','Record at 24-bit with peaks around -12 dBFS. Double-track rhythm guitars and pan them left and right. High-pass guitars around 80 to 100 Hz. Use compression and reverb gently. Master to around -14 LUFS for streaming.'],
['wave','clip'],
['p','Avoid <b>clipping</b>: if the waveform hits 0 dBFS, the tops are chopped off and it distorts harshly.'],
['link','production','Open the full production chapter'],
['link','course-g8-check','Take the Grade 8 Final Test']],
q:[['Recording peaks should sit around...','-12 dBFS','0 dBFS|+6 dBFS|-60 dBFS','Leaves headroom.'],
['Double-tracked guitars are usually panned...','Left and right','Both centre|Both left|Muted','Width and size.'],
['Streaming services often normalise to about...','-14 LUFS','0 LUFS|-40 LUFS|+3 LUFS','Loudness normalisation.']]},
];
