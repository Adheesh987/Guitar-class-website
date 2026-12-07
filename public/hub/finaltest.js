/* Final Test playing tasks per grade. Each task: t (title), d (what to do), b (lesson blocks to show), s (seconds to record). */
window.FINAL_PLAY = {
debut: [
 { t: 'Open strings', d: 'Play each open string from thickest to thinnest, two times each, slowly and clearly. Say the string name as you play.', b: [['tab', '6:0 6:0 5:0 5:0 4:0 4:0 | 3:0 3:0 2:0 2:0 1:0 1:0', 'E A D G B E, two times each']], s: 40 },
 { t: 'Change chords: Em and A', d: 'Strum Em for 4 down strums, then A for 4 down strums. Do it 4 times without stopping the beat.', b: [['ch', 'Em A'], ['strum', 'D-D-D-D-', 'Em']], s: 45 },
 { t: 'First riff', d: 'Play this riff 3 times. Keep a steady beat.', b: [['tab', '6:0 6:3 5:0 5:2 | 6:0 6:3 5:0 5:0', 'Low riff on strings 6 and 5']], s: 40 },
 { t: 'E minor pentatonic', d: 'Play the scale going up and back down, one note per beat.', b: [['sc', 'E', 'Minor pentatonic', 3]], s: 45 },
 { t: 'Your piece', d: 'Play one of your Debut songs or exam pieces from start to end.', b: [['link', 'exams', 'Find a Debut exam song']], s: 180 }],
g1: [
 { t: 'Chords G, C and D', d: 'Strum G, C, D, G with the pattern below, 2 bars each. Keep your strumming hand moving down and up.', b: [['ch', 'G C D'], ['strum', 'D-DU-UDU', 'G']], s: 60 },
 { t: 'A minor pentatonic', d: 'Play position 1 up and down with alternate picking (down, up, down, up).', b: [['sc', 'A', 'Minor pentatonic', 8]], s: 45 },
 { t: 'G major scale', d: 'Play one octave up and down, slowly and evenly.', b: [['sc', 'G', 'Major', 5]], s: 45 },
 { t: 'Hammer-ons and pull-offs', d: 'Play this lick 3 times. Pick only the first note of each pair.', b: [['tab', '3:5 3:7 | 3:7 3:5 | 2:5 2:8 | 2:8 2:5', 'Pairs: hammer up, pull back']], s: 40 },
 { t: 'Your piece', d: 'Play one of your Grade 1 songs or exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 1 exam song']], s: 180 }],
g2: [
 { t: '12-bar blues in A', d: 'Play the 12-bar blues with a shuffle feel: A7 (4 bars), D7 (2), A7 (2), E7 (1), D7 (1), A7 (2).', b: [['ch', 'A7 D7 E7'], ['strum', 'D-D-D-D-', 'A7']], s: 75 },
 { t: 'Palm-muted power chords', d: 'Play this riff with your picking hand resting on the strings near the bridge.', b: [['tab', '6:0+5:2 6:0+5:2 6:3+5:5 6:3+5:5 | 6:5+5:7 6:5+5:7 6:3+5:5 6:3+5:5', 'E5, G5, A5, G5 palm-muted']], s: 40 },
 { t: 'A natural minor scale', d: 'Play one octave up and down.', b: [['sc', 'A', 'Natural minor', 5]], s: 45 },
 { t: 'Fingerpicking pattern', d: 'Play the p i m a m i pattern over C then Am, 2 times each.', b: [['tab', '5:3 3:0 2:1 1:0 2:1 3:0 | 5:0 3:2 2:1 1:0 2:1 3:2', 'C then Am']], s: 45 },
 { t: 'Your piece', d: 'Play one of your Grade 2 songs or exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 2 exam song']], s: 180 }],
g3: [
 { t: 'Barre chords', d: 'Play F, Bm, C, G (F and Bm as barre chords), 2 bars each, down-up strumming.', b: [['ch', 'F Bm C G'], ['strum', 'D-DU-UDU', 'F']], s: 60 },
 { t: 'Travis picking', d: 'Thumb alternates bass strings while fingers play on top. Play over C for 4 bars.', b: [['tab', '5:3 2:1 4:2 1:0 5:3 2:1 4:2 3:0', 'Thumb on 5 and 4, fingers on 3, 2, 1']], s: 45 },
 { t: 'Natural harmonics', d: 'Play harmonics at frets 12, 7 and 5 on strings 6 to 4. Touch lightly right over the fret wire.', b: [['tab', '6:12 5:12 4:12 | 6:7 5:7 4:7 | 6:5 5:5 4:5', 'Bell-like notes']], s: 40 },
 { t: 'Two pentatonic positions', d: 'Play A minor pentatonic positions 1 and 2 joined together, up and down.', b: [['sc', 'A', 'Minor pentatonic', 12]], s: 60 },
 { t: 'Your piece', d: 'Play one of your Grade 3 songs or exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 3 exam song']], s: 180 }],
g4: [
 { t: 'Chords in a key with inversions', d: 'Play C, Am, F, G7, then C/E, F, G/B, C. Two bars each.', b: [['ch', 'C Am F G7']], s: 60 },
 { t: 'Dorian and Mixolydian', d: 'Play A Dorian, then G Mixolydian, one octave each.', b: [['sc', 'A', 'Dorian', 12], ['sc', 'G', 'Mixolydian', 12]], s: 60 },
 { t: 'Legato run', d: 'Play this legato run with hammer-ons and pull-offs, picking as little as possible.', b: [['tab', '1:5 1:8 1:5 2:8 2:5 3:7 3:5 | 3:7 2:5 2:8 1:5 1:8', 'Smooth and even']], s: 40 },
 { t: 'Ghost notes and accents', d: 'Strum a funk pattern on E9: muted strums in between, accents on 2 and 4.', b: [['strum', 'D-DU-UDU', 'E']], s: 45 },
 { t: 'Your piece', d: 'Play one of your Grade 4 exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 4 exam song']], s: 240 }],
g5: [
 { t: '7th chord arpeggios', d: 'Play Cmaj7, Dm7, G7 and Am7 arpeggios, 1 octave each.', b: [['ch', 'Cmaj7 Dm7 G7 Am7']], s: 60 },
 { t: 'Tapping lick', d: 'Tap with your picking-hand finger at fret 12, pull off to 8, then 5.', b: [['tab', '1:12 1:8 1:5 1:8 | 1:12 1:8 1:5 1:8', 'Tap 12, pull-off 8, hammer/pull 5']], s: 40 },
 { t: 'Three-notes-per-string scale', d: 'Play G major across all strings with 3 notes on each string.', b: [['sc', 'G', 'Major', 12]], s: 60 },
 { t: 'Improvise over changes', d: 'Improvise a solo for 8 bars over Am, D7, G, Cmaj7. Target the chord notes.', b: [['ch', 'Am D7 G Cmaj7']], s: 90 },
 { t: 'Your piece', d: 'Play one of your Grade 5 exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 5 exam song']], s: 240 }],
g6: [
 { t: 'ii V I with shell voicings', d: 'Play Dm7, G7, Cmaj7 in C, then in G (Am7, D7, Gmaj7), two bars each.', b: [['ch', 'Dm7 G7 Cmaj7']], s: 60 },
 { t: 'Sweep-picked arpeggio', d: 'Sweep an A minor arpeggio across 3 strings, up and down, slowly then faster.', b: [['tab', '3:14 2:13 1:12 1:17 1:12 2:13 3:14', 'A minor sweep']], s: 40 },
 { t: 'Altered dominant lick', d: 'Play a lick over E7alt resolving to Am. Use the ♭9 and ♯9.', b: [['ch', 'E7 Am']], s: 45 },
 { t: 'Rasgueado or tremolo', d: 'Classical or flamenco: play a 4-stroke rasgueado on E, or p a m i tremolo on one note.', b: [['ch', 'E Am']], s: 45 },
 { t: 'Your piece', d: 'Play one of your Grade 6 exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 6 exam song']], s: 300 }],
g7: [
 { t: 'Melodic minor', d: 'Play A melodic minor over two octaves, up and down.', b: [['sc', 'A', 'Melodic minor', 12]], s: 60 },
 { t: 'Quartal comping', d: 'Comp quartal chords over a Dorian vamp (Am7 to D7) for 8 bars.', b: [['ch', 'Am7 D7']], s: 60 },
 { t: 'String skipping', d: 'Play a string-skipping arpeggio pattern over C, Am, F, G.', b: [['tab', '5:3 3:5 1:3 3:5 | 5:0 3:2 1:5 3:2', 'Skip a string each time']], s: 45 },
 { t: 'Reharmonise a melody', d: 'Play a simple melody (e.g. Twinkle Twinkle) with your own richer chords under it.', b: [], s: 90 },
 { t: 'Your piece', d: 'Play one of your Grade 7 exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 7 exam song']], s: 300 }],
g8: [
 { t: 'Chord melody', d: 'Play a chord-melody arrangement of a well-known tune (16 bars).', b: [], s: 120 },
 { t: 'Sight reading', d: 'Ask your teacher for a new short piece and play it at sight after 1 minute of looking.', b: [], s: 90 },
 { t: 'Improvisation', d: 'Improvise for 16 bars over a backing of your choice, with a clear beginning, middle and end.', b: [], s: 120 },
 { t: 'Technical showcase', d: 'Play your fastest clean scale or arpeggio run, then the same run slowly and expressively.', b: [], s: 60 },
 { t: 'Your piece', d: 'Play one of your Grade 8 exam pieces from start to end.', b: [['link', 'exams', 'Find a Grade 8 exam song']], s: 360 }]
};
