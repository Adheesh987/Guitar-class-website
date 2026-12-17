/* Studio packages: one per grade, added after the 12 weekly lessons. ['studio','mixer,pedals'] embeds live studio tools. */
window.LESSONS = window.LESSONS || {};
const STUDIO_LESSONS = {
debut: {t:'Studio: what is sound?',ic:'REC',studio:1,goal:'Understand sound waves, loud and soft, and record yourself.',kid:'Sound is the air wiggling! Big wiggles are loud, small wiggles are quiet.',b:[
['p','When a string vibrates it pushes the air back and forth. Those waves travel to your ear. The <b>size</b> of the wave is the volume. How <b>fast</b> it wiggles is the pitch.'],
['wave','sine'],['wave','loud'],
['k','Fast wiggles = high notes. Slow wiggles = low notes. Big wiggles = loud.'],
['h','Try it: the volume fader'],
['p','Press play on the mixing desk. Move each <b>Volume</b> slider. That is all a fader does: it makes one instrument louder or quieter.'],
['studio','mixer'],
['h','Record yourself'],
['steps',['Use the voice recorder on a phone.','Put the phone about an arm\'s length from the guitar.','Play your Debut riff and listen back.','Was it steady? Were all the notes clear?']],
['tip','Recording students from Debut builds the habit of listening back, which is the core of every later studio skill.']],
q:[['Volume is shown by the wave\'s...','Size (height)','Colour|Speed|Name','Bigger waves = louder sound.'],
['A high note vibrates...','Faster','Slower|Not at all|Backwards','More vibrations per second = higher pitch.'],
['A fader on a mixing desk changes...','Volume','Pitch|Key|Speed','Faders slide volume up and down.']]},

g1: {t:'Studio: amps and tone',ic:'AMP',studio:1,goal:'Know what an amp does and how gain and EQ change the sound.',kid:'The amp is the electric guitar\'s voice box!',b:[
['flow','Guitar>Cable>Amp>Speaker'],
['p','An electric guitar is quiet on its own. The amp makes the signal louder. <b>Gain</b> pushes the signal harder (clean to crunchy). <b>Bass, mid and treble</b> shape the tone. <b>Master volume</b> sets how loud it is.'],
['wave','sine'],['wave','dist'],
['p','Distortion happens when the signal is pushed so hard the wave gets squared off. Guitarists use it on purpose for rock sounds.'],
['h','Try it: overdrive'],
['p','Press play, then tap <b>Overdrive</b>. Move the drive knob from 1 to 100 and listen to it go from warm to fuzzy.'],
['studio','pedals'],
['tip','Classical and acoustic guitars don\'t need an amp, but electro-acoustics can plug into an acoustic amp or a PA for gigs.']],
q:[['Turning up the gain makes the sound...','More distorted','Quieter|Higher pitched|Slower','Gain pushes the signal into distortion.'],
['Which control shapes bass and treble?','EQ (bass, mid, treble)','Gain|Tuner|Capo','EQ controls the tone.'],
['Distortion squares off the...','Sound wave','Strings|Frets|Amp handle','Clipping flattens the wave peaks.']]},

g2: {t:'Studio: effects pedals',ic:'FX',studio:1,goal:'Hear what each common pedal does and why the order matters.',kid:'Pedals are magic boxes that change your sound!',b:[
['tbl',[['Pedal','What it does','Kid words'],['Compressor','Evens out loud and quiet notes','Makes everything the same loudness'],['Overdrive','Warm crunch','Rock sound'],['Chorus','Shimmery doubled sound','Like two guitars at once'],['Delay','Repeats (echo)','Echo echo echo'],['Reverb','Room or hall space','Big room sound']]],
['flow','Tuner>Compressor>Drive>Chorus>Delay>Reverb>Amp'],
['p','Dynamics and drive go first, modulation (chorus) in the middle, time effects (delay, reverb) last. If reverb went before drive, the distortion would mash the echoes into mush.'],
['h','Try it: build a board'],
['p','Switch pedals on one at a time. Then try them all together. If you have a recording of your own clean guitar, load it to hear your real playing through the pedals.'],
['studio','pedals'],
['tip','Acoustic players use reverb and compression too, often in a small acoustic preamp pedal.']],
q:[['Which pedal makes echoes?','Delay','Chorus|Compressor|Tuner','Delay repeats the sound after a set time.'],
['Time effects (delay and reverb) usually go...','At the end of the chain','First|Before the tuner|Inside the guitar','So the drive doesn\'t mash the echoes.'],
['Chorus sounds like...','Two slightly different guitars playing together','A loud bang when you hit a string|Echoes that repeat again and again|A drum beat playing along with you','It doubles the signal with a wobbling delay.']]},

g3: {t:'Studio: EQ, bass, mids and treble',ic:'EQ',studio:1,goal:'Use EQ to boost or cut frequencies.',kid:'EQ is like super-precise bass and treble knobs!',b:[
['p','Every sound is made of many frequencies. Low E is about 82 Hz. Pick attack and string noise live up in the thousands of hertz. <b>EQ</b> turns ranges of frequencies up (boost) or down (cut).'],
['tbl',[['Range','Hz','On guitar'],['Bass','60 to 250','Body, boom'],['Low mids','250 to 500','Warmth, can be boxy'],['Mids','500 to 2k','The guitar\'s voice'],['Upper mids','2k to 4k','Bite and attack'],['Air','6k+','Sparkle']]],
['h','Try it: sweep the EQ'],
['p','Press play. Set a big boost (+12 dB), then slowly move the frequency from left to right. Listen to each part of the guitar jump out. Then try a cut.'],
['studio','eq'],
['tip','A good habit: cut what sounds bad before boosting what sounds good.']],
q:[['EQ changes...','How loud different frequencies are','How fast the song is played|Which key the song is in|Which strings you should play','Boost or cut frequency ranges.'],
['The low E string is about...','82 Hz','8,200 Hz|20 Hz|1,000 Hz','E2 is about 82 Hz.'],
['A good EQ habit is to...','Cut before you boost','Boost everything|Never use EQ|Only boost treble','Cutting problems often sounds more natural.']]},

g4: {t:'Studio: microphones and recording guitar',ic:'MIC',studio:1,goal:'Choose a mic and a mic position for each guitar type.',kid:'Where you point the microphone changes the sound!',b:[
['tbl',[['Mic type','Good for'],['Dynamic (e.g. SM57)','Loud guitar amps, tough'],['Condenser','Acoustic and classical guitar, vocals; needs 48V phantom power'],['Ribbon','Smooth, vintage tone; fragile']]],
['p','<b>Electric</b>: mic close to the amp speaker. Centre = bright, edge = darker. <b>Steel-string acoustic</b>: condenser 15 to 30 cm away aimed at the 12th to 14th fret. <b>Classical</b>: a little further back in a quiet room.'],
['h','Try it: move the mic'],
['studio','mic'],
['p','Notice: pointing into the soundhole makes it boomy. That is why engineers aim at the neck joint instead.']],
q:[['A classic mic for a guitar amp is a...','Dynamic mic like the SM57','Ribbon only|USB webcam|Phone speaker','Dynamic mics handle loud amps.'],
['Condenser mics need...','48V phantom power','A capo|A pick|Batteries in the guitar','Phantom power runs through the XLR cable.'],
['Pointing a mic into the soundhole sounds...','Boomy','Thin|Silent|Distorted','Too much bass builds up there.']]},

g5: {t:'Studio: compression and dynamics',ic:'COMP',studio:1,goal:'Understand threshold, ratio and how compression evens out playing.',kid:'A compressor is an automatic volume knob that squashes loud bits!',b:[
['wave','comp'],
['p','When the sound goes above the <b>threshold</b>, the compressor turns it down by the <b>ratio</b>. At 4:1, 8 dB over the threshold comes out only 2 dB over. <b>Make-up gain</b> brings the whole thing back up.'],
['studio','comp'],
['h','Hear it on a band'],
['p','Play the band, switch the master compressor on and lower the threshold. The mix gets more even and punchy. Too much and it sounds squashed and lifeless.'],
['studio','mixer']],
q:[['A 4:1 ratio turns 8 dB over the threshold into...','2 dB over','8 dB|4 dB under|16 dB','8 divided by 4 = 2.'],
['Compression is used to...','Even out loud and quiet parts','Change the key of the song|Tune the guitar strings|Add echoes after each note','It reduces dynamic range.'],
['Make-up gain...','Brings the level back up after compressing','Adds distortion to the sound|Mutes the whole track|Changes the tempo of the song','It restores overall loudness.']]},

g6: {t:'Studio: mixing a band',ic:'MIX',studio:1,goal:'Balance a band with levels, panning and reverb.',kid:'Mixing is making all the sounds fit together like a puzzle!',b:[
['steps',['Set levels first: drums and bass solid, then guitars, then the lead.','Pan: kick, snare, bass and lead in the centre; rhythm guitars left and right.','Add reverb with sends, more on things you want further back.','Check by muting and soloing, then listen to the whole band.']],
['p','<b>Double tracking</b>: record a rhythm part twice and pan one left and one right. It sounds huge because the two takes are slightly different.'],
['studio','mixer'],
['tip','Ask students to make the lead guitar sit "behind" the drums, then "in front", using only volume and reverb.']],
q:[['What should you usually set first in a mix?','Levels','Reverb|Mastering|Delay time','Balance solves most problems.'],
['Rhythm guitars are often panned...','Left and right','Both centre|Muted|Up and down','It makes room for the centre instruments.'],
['More reverb makes a sound seem...','Further away','Closer|Faster|Higher in pitch','Reflections suggest distance.']]},

g7: {t:'Studio: delay, time and MIDI',ic:'MIDI',studio:1,goal:'Set delay to the tempo and understand MIDI programming.',kid:'Make echoes land on the beat, and tell the computer which notes to play!',b:[
['p','Delay sounds best in time with the song. Quarter note in ms = 60,000 ÷ BPM. The famous dotted-eighth delay (U2\'s The Edge) is 0.75 of a beat.'],
['studio','comp'],
['p','Press <b>Use</b> next to a delay time to send it to the pedalboard below.'],
['studio','pedals'],
['h','MIDI'],
['p','<b>MIDI</b> is not sound: it is instructions (note, how hard, how long) that play virtual instruments. Drum parts, bass lines and keys are often programmed in a piano roll, then quantised to the grid.']],
q:[['At 120 BPM a quarter note lasts...','500 ms','120 ms|1,000 ms|250 ms','60,000 ÷ 120 = 500.'],
['A dotted eighth is what fraction of a beat?','0.75','0.5|0.25|1.5','Eighth (0.5) + half of it (0.25).'],
['MIDI sends...','Note instructions, not sound','Audio recordings|Video|Electricity','A virtual instrument turns it into sound.']]},

g8: {t:'Studio: mastering and sharing',ic:'LUFS',studio:1,goal:'Finish a track: master it, check loudness and export.',kid:'The final polish so your song sounds great everywhere!',b:[
['steps',['Leave headroom in the mix: peaks around -6 dBFS.','Master: gentle EQ, gentle compression, then a limiter with a ceiling of about -1 dBTP.','Check loudness: many streaming services normalise to about -14 LUFS.','Compare with a reference track at the same volume.','Export a 24-bit WAV master and an MP3 for sharing.']],
['wave','clip'],
['p','If the master hits 0 dBFS the wave clips (flat tops) and sounds harsh. The limiter stops that happening.'],
['studio','mixer'],
['studio','terms']],
q:[['A limiter...','Stops peaks going over a ceiling','Adds echoes after every note|Changes the key of the whole song|Tunes all the guitars together','A very fast compressor with a hard ceiling.'],
['Many streaming services normalise to about...','-14 LUFS','0 LUFS|-60 LUFS|+6 LUFS','Loudness normalisation.'],
['The best file for a master is...','A 24-bit WAV','A low-quality MP3|A photo|A MIDI file','Uncompressed, full quality.']]},
};
Object.entries(STUDIO_LESSONS).forEach(([g, l]) => { if (LESSONS[g]) LESSONS[g].push(l); });
