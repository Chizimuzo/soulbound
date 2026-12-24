// ------------------------------------------------------------
// SOUNDS: one for every action. See assets/sounds/CREDITS.txt
// ------------------------------------------------------------
var gameSounds = {};
var soundFiles = ['splash', 'burn', 'sizzle', 'freeze', 'icecrack', 'icebreak', 'shatter', 'icegrow',
				  'iceshot', 'swing', 'chop', 'thud', 'hurt', 'heal', 'door', 'chest', 'ignite',
				  'geyser', 'fireball', 'boom', 'stone', 'boing',
				  'bubble', 'bubbles', 'pop', 'swoosh', 'lowair', 'sting', 'bite', 'growl', 'squeak',
				  'ghost', 'bat', 'lever', 'organ', 'thunder', 'laugh', 'whistle',
				  'shot', 'neigh', 'screech', 'twang', 'brake',
				  'timeback', 'timeslow', 'timefast', 'portal', 'roar', 'laser', 'clang', 'bell',
				  'powerdown', 'alarm',
				  'zap', 'ufo', 'liftoff',
				  'flip', 'glitch', 'powerup', 'note', 'chirp'];
var loopFiles = ['slide', 'sled', 'wave', 'lava', 'fire', 'sea', 'castle', 'train', 'haunted', 'heartbeat', 'western', 'gallop', 'clockwork', 'rewind', 'cosmos', 'jet', 'chiptune', 'desert', 'storm']; // keep playing while something happens
var loopVolumes = {}; // how loud each loop should be right now

function loadGameSounds() // loads in the background, so the game does not have to wait.
{
	for(var i=0; i<soundFiles.length; i++)
	{
		gameSounds[soundFiles[i]] = loadSound('assets/sounds/' + soundFiles[i] + '.mp3');
	}
	for(var i=0; i<loopFiles.length; i++)
	{
		gameSounds[loopFiles[i]] = loadSound('assets/sounds/' + loopFiles[i] + '.wav');
	}
}

var isMuted = false; // the M key turns every sound off and on again

function setMuted(muted)
{
	isMuted = muted;
	masterVolume(muted ? 0 : 1);
	try
	{
		localStorage.setItem('platformer-muted', muted ? 'yes' : 'no'); // remembered for the next time
	}
	catch(e) {} // some browsers do not allow this, then it only works until the page closes
}

function loadMuted()
{
	try
	{
		setMuted(localStorage.getItem('platformer-muted') == 'yes');
	}
	catch(e) {}
}

function drawMuted() // a small crossed-out speaker when the sound is off
{
	if(!isMuted)
	{
		return;
	}
	push();
	translate(width - 40, height - 38);
	noStroke();
	fill(20,20,40,170);
	ellipse(0, 0, 46, 46);
	fill(255);
	rect(-13, -5, 8, 10);
	triangle(-9, 0, 2, -11, 2, 11);
	stroke(255,110,110);
	strokeWeight(3);
	line(6, -5, 15, 5);
	line(15, -5, 6, 5);
	pop();
}

function isSoundReady(name)
{
	return gameSounds[name] && gameSounds[name].isLoaded() && getAudioContext().state == 'running';
}

function playSound(name, volume)
{
	if(isSoundReady(name))
	{
		gameSounds[name].setVolume(volume || 0.3);
		gameSounds[name].play();
	}
}

function playNear(name, x, volume) // quieter when it happens far from the player.
{
	var away = abs(x - (gameChar_x - scrollPos));
	if(away < 600)
	{
		playSound(name, volume*(1 - away/650));
	}
}

function chooseLoops() // decides which loops can be heard, once every frame.
{
	loopVolumes = {slide:0, sled:0, wave:0, lava:0, fire:0, sea:0, castle:0, train:0, haunted:0, heartbeat:0, western:0, gallop:0, clockwork:0, rewind:0, cosmos:0, jet:0, chiptune:0, desert:0, storm:0};
	if(gameState != 'playing')
	{
		return;
	}
	var x = gameChar_x - scrollPos;
	if(level == 2)
	{
		if(snow.isInside)
		{
			loopVolumes.fire = snow.isInIgloo ? 0.1 : 0.2;
		}
		else if(snow.cold == 0 && !isPlummeting && !isFlying && isGrounded)
		{
			if(snow.sled.isRiding)
			{
				loopVolumes.sled = 0.32;
			}
			else if(isOnLake() && abs(snow.speed) > 0.6)
			{
				loopVolumes.slide = 0.2*abs(snow.speed)/4.6; // louder when faster
			}
		}
	}
	else if(level == 5)
	{
		loopVolumes.castle = castleProgress.vampireBeaten ? 0 : 0.07;
		if(!castleProgress.vampireBeaten) // the music, louder when the vampire fights
		{
			loopVolumes.haunted = isFightingVampire() ? 0.4 : 0.3;
			loopVolumes.heartbeat = isFightingVampire() ? 0.4 : 0;
		}
		loopVolumes.train = castle.train.isRiding && castle.train.up == 0 ? 0.3 : 0;
	}
	else if(level == 10)
	{
		loopVolumes.desert = isFightingMummy() || desert.camel.isRiding || desert.stone.isOn ? 0.36 : 0.26;
		loopVolumes.gallop = desert.camel.isRiding && desert.camel.up == 0 ? 0.2 : 0;
		loopVolumes.storm = abs(desert.wind) > 1 ? 0.3 : (getStorm() == 1 ? 0.12 : 0);
	}
	else if(level == 9)
	{
		loopVolumes.chiptune = arcadeProgress.glitchBeaten ? 0.14 : (isFightingGlitch() || arcade.board.isRiding ? 0.32 : 0.24);
	}
	else if(level == 8)
	{
		loopVolumes.cosmos = space.launch > 0 ? 0.15 : (isFightingShip() ? 0.4 : 0.3);
		if(space.side && space.side.number == 1 && !spaceProgress.friends[1])
		{
			loopVolumes.cosmos = 0; // silent on Krystalia, so the crystal song is easy to hear
		}
		loopVolumes.jet = space.isJetting ? 0.22 : (space.buggy.isRiding && space.buggy.up == 0 ? 0.07 : 0);
	}
	else if(level == 7)
	{
		loopVolumes.clockwork = timeProgress.evilBeaten || chrono.isRewinding ? 0 : (isFightingEvil() ? 0.38 : 0.27);
		loopVolumes.rewind = chrono.isRewinding ? 0.4 : 0;
	}
	else if(level == 6)
	{
		loopVolumes.western = westProgress.braked ? 0 : (isFightingKing() ? 0.36 : 0.26);
		loopVolumes.gallop = west.horse.isRiding && west.horse.up == 0 ? 0.3 : 0;
		loopVolumes.train = isOnTrain() && west.speed > 1 ? 0.13 : 0;
	}
	else if(level == 4)
	{
		loopVolumes.sea = 0.22;
	}
	else if(level == 3 && fire.freeze == 0)
	{
		if(fire.wave.isOn && fire.wave.end == 0)
		{
			loopVolumes.wave = 0.4;
		}
		if(x > LAVA_LEFT - 300 && x < LAVA_RIGHT + 200)
		{
			loopVolumes.lava = 0.28;
		}
	}
}

function updateLoops()
{
	chooseLoops();
	for(var i=0; i<loopFiles.length; i++)
	{
		var name = loopFiles[i];
		if(!isSoundReady(name))
		{
			continue;
		}
		var sound = gameSounds[name];
		var volume = loopVolumes[name];
		if(volume > 0)
		{
			if(!sound.isPlaying())
			{
				sound.setVolume(0);
				sound.loop();
				sound.lastVolume = 0;
			}
			if(abs(volume - sound.lastVolume) > 0.01)
			{
				sound.setVolume(volume, 0.12); // changes smoothly
				sound.lastVolume = volume;
			}
			sound.quietTime = 0;
			if(name == 'clockwork') // the music slows down together with the time
			{
				var speed = chrono.slow > 0 ? 0.6 : 1;
				if(sound.lastSpeed != speed)
				{
					sound.rate(speed);
					sound.lastSpeed = speed;
				}
			}
		}
		else if(sound.isPlaying())
		{
			if(!sound.quietTime)
			{
				sound.setVolume(0, 0.12);
				sound.lastVolume = 0;
			}
			sound.quietTime = (sound.quietTime || 0) + 1;
			if(sound.quietTime > 12)
			{
				sound.stop();
			}
		}
	}
}

function stopLoops()
{
	for(var i=0; i<loopFiles.length; i++)
	{
		if(gameSounds[loopFiles[i]] && gameSounds[loopFiles[i]].isPlaying())
		{
			gameSounds[loopFiles[i]].stop();
		}
	}
}

p5.prototype.registerMethod('post', function() // runs after every draw()
{
	if(floorPos_y)
	{
		updateLoops();
	}
});

document.addEventListener('visibilitychange', function() // quiet when the page is hidden.
{
	if(document.hidden)
	{
		stopLoops();
	}
});
