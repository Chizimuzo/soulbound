// ------------------------------------------------------------
// LEVEL 4: Underwater
// Coral reef -> kelp forest -> pirate ship -> dolphin ride -> the kraken
// The objective: find 3 magic pearls and open the palace gate.
// The player swims in every direction, so this level has its own movement.
// ------------------------------------------------------------
var aim = {x:1, y:0, isOn:false, isMouse:false}; // where the bubble blaster points
var sea;         // everything that moves or changes in level 4.
var seaProgress; // the blaster and the pearls, kept after losing a life.

var SEA_HEIGHT = 1150;
var RIDE_START = 5060;
var RIDE_END = 8600;
var PALACE_X = 9040; // the gate that needs the pearls
var ARENA_END = 10230;
var KRAKEN_LIVES = 16;

function resetSeaProgress()
{
	seaProgress = {hasBlaster:false, pearls:[false, false, false], pufferGone:false, isGateOpen:false, krakenBeaten:false};
}

function countPearls()
{
	return seaProgress.pearls.filter(Boolean).length;
}

function seaFloor(x)
{
	return 1080 + 14*sin(x*0.006) + 8*sin(x*0.017);
}

function startLevel4(oldCollectables, oldScore)
{
	trees_x = [];
	canyons = [];
	enemies = [];
	fish = [];
	swimmers = [];
	bushes_x = [];
	platforms = [];
	decorations = [];
	pit = {x_pos:-99999, width:0};
	boat = {x:-99999, y:0, length:0, hasPlayer:false, isSafe:false, update:function(){ return 0; }};
	flagpole = {isReached:false, x_pos:10480};
	outOfReach = {isReached:false, x_pos:-160};
	
	sea = {
		x:300, y:230, vx:0, vy:0, angle:0, facing:1,
		camera_y:0,
		air:100, energy:100,
		safe:60,     // no new hits while this counts down.
		dead:0,      // counts up when the player has no air or energy left.
		why:"",
		dash:0, dashWait:0, wasSpace:true,
		reload:0,
		message:0, words:"",
		dark:0, ink:0,
		shots:[], pops:[], hits:[],
		checkpoints:[{x:1880, y:640}, {x:3490, y:390}, {x:5000, y:560}, {x:8850, y:600}, {x:9230, y:600}],
		clam:{x:760, open:0},
		// rock and wood that can't be swum through
		solids:[
			{x:1700, y:-50, w:110, h:610}, {x:1700, y:720, w:110, h:460},
			{x:2050, y:-50, w:90, h:470},
			{x:2400, y:930, w:330, h:36}, {x:2694, y:930, w:36, h:220}, // the little cave
			{x:2920, y:540, w:90, h:640},
			{x:3330, y:-50, w:100, h:330}, {x:3330, y:460, w:100, h:720},
			// the ship: decks and walls
			{x:3580, y:560, w:330, h:24, isWood:true}, {x:4020, y:560, w:830, h:24, isWood:true},
			{x:3580, y:780, w:960, h:24, isWood:true}, {x:4680, y:780, w:180, h:24, isWood:true},
			{x:3560, y:1010, w:1304, h:140, isWood:true}, {x:3560, y:560, w:28, h:460, isWood:true},
			{x:4836, y:500, w:28, h:330, isWood:true}, {x:4836, y:960, w:28, h:60, isWood:true},
			{x:3880, y:804, w:22, h:72, isWood:true},
			// the palace
			{x:PALACE_X, y:-50, w:90, h:480}, {x:PALACE_X, y:770, w:90, h:410},
			{x:ARENA_END, y:-50, w:90, h:450}, {x:ARENA_END, y:760, w:90, h:420}],
		gates:[{x:PALACE_X, y:430, w:90, h:340, open:0}, {x:ARENA_END, y:400, w:90, h:360, open:0}],
		// air bubbles: {position, bottom, top}
		vents:[{x:520, y:seaFloor(520), top:330}, {x:1270, y:seaFloor(1270), top:330}, {x:1930, y:seaFloor(1930), top:560},
			   {x:2560, y:seaFloor(2560), top:985}, {x:3130, y:seaFloor(3130), top:320}, {x:3490, y:seaFloor(3490), top:300},
			   {x:4760, y:776, top:600}, {x:4000, y:1006, top:820}, {x:4950, y:seaFloor(4950), top:380},
			   {x:8820, y:seaFloor(8820), top:380}, {x:9200, y:seaFloor(9200), top:420}, {x:10130, y:seaFloor(10130), top:480}],
		kelp:[{x:1960, w:130}, {x:2260, w:130}, {x:2740, w:140}, {x:3070, w:130}],
		pearls:[{x:2640, y:1030}, {x:3700, y:975}, {x:8760, y:600}],
		puffer:{x:1755, y:640, hits:0, gone:0},
		dolphin:{x:RIDE_START, y:560, isRiding:false, isDone:checkpoint.isReached && checkpoint.x_pos > RIDE_END},
		mines:[], swords:[],
		kraken:{x:9880, y:600, lives:KRAKEN_LIVES, time:0, hurt:0, gone:0},
		arms:[], inks:[],
		jellies:[], sharks:[], eels:[]
	};
	
	var jellies = [[620,520,120], [930,760,150], [1130,420,140], [1420,820,160], [1540,430,110],
				   [2230,300,100], [3220,820,130], [3700,330,90], [4250,390,110], [4620,300,90]];
	for(var i=0; i<jellies.length; i++) // {position, height, how far it moves}
	{
		sea.jellies.push({x:jellies[i][0], home_y:jellies[i][1], y:jellies[i][1], range:jellies[i][2], time:i*50, colour:i%3, beaten:0});
	}
	sea.sharks = [createShark(2300, 760, 1880, 2860), createShark(2700, 340, 2200, 3280)];
	
	// {position, where it comes out, 1 = up -1 = down}
	var eels = [[4150,780,1], [4400,780,1], [4280,584,-1], [4440,1010,1], [4300,804,-1], [4160,1010,1]];
	for(var i=0; i<eels.length; i++)
	{
		sea.eels.push({x:eels[i][0], y:eels[i][1], up:eels[i][2], time:(i*70)%190, out:0, stunned:0});
	}
	
	// the ride: mines above and below a gap that keeps moving
	var gaps = [560, 420, 580, 740, 600, 430, 590, 740, 570];
	for(var i=0; i<gaps.length; i++)
	{
		for(var j=-2; j<=2; j++)
		{
			var y = gaps[i] + j*190;
			if(j != 0 && y > 60 && y < 1040)
			{
				sea.mines.push({x:5480 + i*345, y:y, time:i*30 + j*20, gone:0});
			}
		}
	}
	sea.swords = [{start:6000, x:0, y:0, wait:0, isOn:false}, {start:7050, x:0, y:0, wait:0, isOn:false}, {start:8000, x:0, y:0, wait:0, isOn:false}];
	
	if(seaProgress.isGateOpen)
	{
		sea.gates[0].open = 1;
	}
	if(checkpoint.isReached)
	{
		for(var i=0; i<sea.checkpoints.length; i++)
		{
			if(sea.checkpoints[i].x == checkpoint.x_pos)
			{
				sea.x = sea.checkpoints[i].x;
				sea.y = sea.checkpoints[i].y;
			}
		}
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createSeaCoins();
		game_score = startScore;
	}
	sea.camera_y = constrain(sea.y - height/2, 0, SEA_HEIGHT - height);
	followSwimmer(1);
}

function createSeaCoins()
{
	var spots = [// the reef
				 [450,420], [560,640], [620,900], [900,980], [1010,600], [1080,560], [1150,600], [1330,990], [1400,560], [1560,700], [1620,950],
				 // the forest
				 [1980,900], [2095,560], [2200,1000], [2300,600], [2480,1010], [2480,300], [2800,980], [2960,430], [3150,560], [3230,1000],
				 // around and inside the ship
				 [3650,470], [3965,650], [4200,470], [4210,660], [4340,700], [4480,650], [4740,680], [4610,900], [4370,880], [4230,960], [4060,900], [3800,950],
				 // the palace
				 [8700,420], [8700,800], [9300,980], [9500,960], [9700,300], [10340,540], [10340,660], [10360,600]];
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	var gaps = [560, 560, 420, 580, 740, 600, 430, 590, 740, 570]; // a trail that shows the way through the mines
	for(var i=1; i<gaps.length; i++)
	{
		coins.push({x_pos:5480 + (i-1)*345, y_pos:gaps[i], size:27, size2:38, isFound:false});
		coins.push({x_pos:5480 + (i-1)*345 - 172, y_pos:(gaps[i] + gaps[i-1])/2, size:27, size2:38, isFound:false});
	}
	return coins;
}

function createShark(x, y, from, to)
{
	return {x:x, y:y, home_y:y, from:from, to:to, inc:1, isAngry:false, rest:0, hits:0, trapped:0};
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playUnderwater()
{
	if(gameState == 'playing')
	{
		if(sea.dead > 0)
		{
			updateDrowning();
		}
		else
		{
			moveSwimmer();
			updateAim();
			updateSea();
		}
		if(level != 4)
		{
			return;
		}
	}
	drawSea();
	drawSeaItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function followSwimmer(speed) // the camera moves sideways and up and down.
{
	var wanted = sea.dolphin.isRiding ? 300 : 512 - sea.facing*60;
	if(isFightingKraken())
	{
		wanted = 330; // more room to see him
	}
	var screen_x = gameChar_x + (wanted - gameChar_x)*(speed == 1 ? 1 : 0.04);
	scrollPos = screen_x - sea.x;
	sea.camera_y += (constrain(sea.y - height/2, 0, SEA_HEIGHT - height) - sea.camera_y)*(speed == 1 ? 1 : 0.1);
	gameChar_x = screen_x;
	gameChar_y = min(sea.y - sea.camera_y, height - 1);
	gameChar_world_x = sea.x;
}

// ------------------------------
// Swimming
// ------------------------------
function moveSwimmer()
{
	var goX = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var goY = (keyIsDown(DOWN_ARROW) ? 1 : 0) - (keyIsDown(UP_ARROW) ? 1 : 0);
	var space = keyIsDown(32);
	
	if(sea.dolphin.isRiding)
	{
		rideDolphin(goY);
		followSwimmer(0);
		return;
	}
	if(goX != 0)
	{
		sea.facing = goX;
	}
	if(goX != 0 && goY != 0) // not faster when swimming diagonally.
	{
		goX *= 0.75;
		goY *= 0.75;
	}
	var push = isFlying ? 0.9 : 0.34;
	sea.vx = (sea.vx + goX*push)*0.92;
	sea.vy = (sea.vy + goY*push)*0.92;
	
	// space: a quick dash
	sea.dashWait = max(0, sea.dashWait - 1);
	sea.dash = max(0, sea.dash - 1);
	if(space && !sea.wasSpace && sea.dashWait == 0 && !isFlying)
	{
		var long = sqrt(goX*goX + goY*goY);
		sea.vx += 10*(long > 0 ? goX/long : sea.facing);
		sea.vy += 10*(long > 0 ? goY/long : 0);
		sea.dash = 16;
		sea.dashWait = 40;
		playSound('swoosh', 0.35);
		for(var i=0; i<7; i++)
		{
			addPop(sea.x - sea.vx*2 + random(-14, 14), sea.y + random(-14, 14), 6 + random(6));
		}
	}
	sea.wasSpace = space;
	
	// the strong current in front of the dolphin ride
	if(!isFlying && sea.x > RIDE_START + 170 && sea.x < RIDE_END - 20)
	{
		if(sea.dolphin.isDone) // the dolphin is gone, so it only pushes back to the palace.
		{
			sea.vx += 1.6;
		}
		else
		{
			sea.vx -= sea.x > RIDE_START + 240 ? 1.6 : 0.8;
		}
	}
	
	sea.x += sea.vx;
	sea.y += sea.vy + (isFlying ? 0 : 0.25*sin(frameCount*0.05));
	if(!isFlying)
	{
		for(var i=0; i<sea.solids.length; i++)
		{
			keepOut(sea.solids[i]);
		}
		for(var i=0; i<sea.gates.length; i++)
		{
			if(sea.gates[i].open < 0.8)
			{
				keepOut(sea.gates[i]);
			}
		}
		if(!seaProgress.pufferGone && dist(sea.x, sea.y, sea.puffer.x, sea.puffer.y) < 98)
		{
			sea.vx = -4;
			sea.x = min(sea.x, sea.puffer.x - 40) - 4;
			hurtSwimmer(15);
		}
	}
	sea.x = constrain(sea.x, -120, 10640);
	sea.y = constrain(sea.y, 34, seaFloor(sea.x) - 20);
	followSwimmer(0);
}

function keepOut(s) // pushes the player out of rocks and wood.
{
	var near_x = constrain(sea.x, s.x, s.x + s.w);
	var near_y = constrain(sea.y, s.y, s.y + s.h);
	var away_x = sea.x - near_x;
	var away_y = sea.y - near_y;
	var away = sqrt(away_x*away_x + away_y*away_y);
	if(away >= 20)
	{
		return;
	}
	if(away > 0)
	{
		sea.x = near_x + away_x/away*20;
		sea.y = near_y + away_y/away*20;
	}
	else // right inside: out through the closest side.
	{
		var sides = [sea.x - s.x, s.x + s.w - sea.x, sea.y - s.y, s.y + s.h - sea.y];
		var closest = sides.indexOf(min(sides));
		sea.x += [-sides[0] - 20, sides[1] + 20, 0, 0][closest];
		sea.y += [0, 0, -sides[2] - 20, sides[3] + 20][closest];
	}
	if(abs(away_x) > abs(away_y))
	{
		sea.vx *= 0.3;
	}
	else
	{
		sea.vy *= 0.3;
	}
}

function isInKelp()
{
	for(var i=0; i<sea.kelp.length; i++)
	{
		var k = sea.kelp[i];
		if(sea.x > k.x && sea.x < k.x + k.w && sea.y > 520)
		{
			return true;
		}
	}
	return false;
}

function isInShip(x, y)
{
	return x > 3570 && x < 4850 && y > 572 && y < 1015;
}

// ------------------------------
// Everything that happens in the sea, once every frame
// ------------------------------
function updateSea()
{
	sea.safe = max(0, sea.safe - 1);
	sea.reload = max(0, sea.reload - 1);
	sea.message = max(0, sea.message - 1);
	sea.ink = max(0, sea.ink - 1);
	
	updateAir();
	for(var i=0; i<sea.checkpoints.length; i++)
	{
		var c = sea.checkpoints[i];
		if(sea.x >= c.x - 20 && (!checkpoint.isReached || checkpoint.x_pos < c.x) && !sea.dolphin.isRiding)
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = c.x;
			sea.energy = 100;
			playSound('heal', 0.3);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		var c = collectables[i];
		if(!c.isFound && dist(sea.x, sea.y, c.x_pos, c.y_pos) < 40)
		{
			c.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	
	updateTreasures();
	updateJellies();
	updateSharks();
	updateEels();
	updateRide();
	updateKraken();
	updateBubbleShots();
	
	for(var i=sea.pops.length-1; i>=0; i--) // little bubbles going up
	{
		var p = sea.pops[i];
		p.time += 1;
		p.y -= 1.4;
		if(p.time > 50)
		{
			sea.pops.splice(i, 1);
		}
	}
	if(frameCount % 45 == 0) // breathing out
	{
		addPop(sea.x + sea.facing*18, sea.y - 16, 7);
	}
	
	if(sea.energy <= 0 && sea.dead == 0)
	{
		startDrowning("Out of energy!");
	}
	if(sea.air <= 0 && sea.dead == 0)
	{
		startDrowning("Out of air!");
	}
	if(sea.x > flagpole.x_pos - 15) // the finish.
	{
		flagpole.isReached = true;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function addPop(x, y, size)
{
	sea.pops.push({x:x, y:y, size:size, time:0});
}

function updateAir()
{
	if(isFlying || sea.dolphin.isRiding)
	{
		sea.air = min(100, sea.air + 0.3);
		return;
	}
	for(var i=0; i<sea.vents.length; i++)
	{
		var v = sea.vents[i];
		if(abs(sea.x - v.x) < 40 && sea.y < v.y + 10 && sea.y > v.top - 20)
		{
			if(sea.air < 95 && frameCount % 24 == 0)
			{
				playSound('bubble', 0.2);
			}
			sea.air = min(100, sea.air + 1.2);
			return;
		}
	}
	if(sea.y < 60) // breathing at the surface
	{
		sea.air = min(100, sea.air + 1.2);
		return;
	}
	sea.air -= 0.042; // about 40 seconds
	if(sea.air < 25 && frameCount % 50 == 0)
	{
		playSound('lowair', 0.3);
	}
}

function hurtSwimmer(amount)
{
	if(sea.safe > 0 || isFlying || sea.dead > 0)
	{
		return;
	}
	sea.energy = max(0, sea.energy - amount);
	sea.safe = 65;
	sea.hits.push({x:sea.x, y:sea.y - 40, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
}

function startDrowning(why)
{
	sea.dead = 1;
	sea.why = why;
	sea.dolphin.isRiding = false;
	playSound('bubbles', 0.5);
}

function updateDrowning() // floats up slowly, then a life is lost.
{
	sea.dead += 1;
	sea.y = max(40, sea.y - 0.7);
	if(sea.dead % 6 == 0)
	{
		addPop(sea.x + random(-16, 16), sea.y - 10, 5 + random(9));
	}
	for(var i=0; i<sea.pops.length; i++)
	{
		sea.pops[i].time = min(48, sea.pops[i].time + 1);
		sea.pops[i].y -= 2;
	}
	followSwimmer(0);
	if(sea.dead > 95)
	{
		lives -= 1;
		if(lives > 0)
		{
			startGame();
		}
		else
		{
			gameState = 'gameover';
		}
	}
}

function showSeaMessage(words)
{
	sea.words = words;
	sea.message = 240;
}

function updateTreasures()
{
	if(!sea.hasLetter && sea.x > 10385) // an invitation to level 5
	{
		sea.hasLetter = true;
		showSeaMessage("A letter: \"Come to my castle tonight... if you dare\"");
		playSound('ghost', 0.3);
	}
	// the giant clam opens when the player comes close
	var clam_y = seaFloor(sea.clam.x);
	var isNear = dist(sea.x, sea.y, sea.clam.x, clam_y) < 230;
	sea.clam.open = constrain(sea.clam.open + (isNear || seaProgress.hasBlaster ? 0.04 : -0.04), 0, 1);
	if(!seaProgress.hasBlaster && dist(sea.x, sea.y, sea.clam.x, clam_y - 30) < 58)
	{
		seaProgress.hasBlaster = true;
		showSeaMessage("Bubble Blaster! Hold the mouse or the round stick to aim");
		levelcompleteSound.play();
	}
	
	for(var i=0; i<3; i++)
	{
		var p = sea.pearls[i];
		if(!seaProgress.pearls[i] && dist(sea.x, sea.y, p.x, p.y) < 48)
		{
			seaProgress.pearls[i] = true;
			showSeaMessage(["Pearl 1! Look for the next one in the pirate ship", "Pearl 2! The dolphin outside will help you now",
							"All 3 pearls! Take them to the palace gate"][i]);
			if(countPearls() == 3)
			{
				sea.words = "All 3 pearls! Take them to the palace gate";
			}
			levelcompleteSound.play();
			playSound('heal', 0.4);
		}
	}
	
	// the palace gate
	if(countPearls() == 3 && (abs(sea.x - PALACE_X) < 300 || seaProgress.isGateOpen))
	{
		if(sea.gates[0].open == 0)
		{
			playSound('stone', 0.5);
		}
		seaProgress.isGateOpen = true;
		sea.gates[0].open = min(1, sea.gates[0].open + 0.012);
	}
	if(seaProgress.krakenBeaten)
	{
		if(sea.gates[1].open == 0)
		{
			playSound('stone', 0.5);
		}
		sea.gates[1].open = min(1, sea.gates[1].open + 0.012);
	}
	if(seaProgress.pufferGone)
	{
		sea.puffer.gone += 1;
	}
}

function updateJellies()
{
	for(var i=0; i<sea.jellies.length; i++)
	{
		var j = sea.jellies[i];
		if(j.beaten > 0)
		{
			j.beaten += 1;
			j.y -= 2;
			continue;
		}
		j.time += 1;
		j.y = j.home_y + j.range*sin(j.time*0.02);
		if(dist(sea.x, sea.y, j.x, j.y + 14) < 46)
		{
			if(sea.safe == 0 && !isFlying)
			{
				playSound('sting', 0.35);
			}
			hurtSwimmer(20);
		}
	}
}

function updateSharks()
{
	for(var i=0; i<sea.sharks.length; i++)
	{
		var s = sea.sharks[i];
		if(s.trapped > 0) // in a big bubble for a while
		{
			s.trapped -= 1;
			s.y -= 0.3;
			if(s.trapped == 0)
			{
				playNear('pop', s.x, 0.4);
			}
			continue;
		}
		if(s.rest > 0) // swims away after a bite
		{
			s.rest -= 1;
			s.isAngry = false;
		}
		else
		{
			var canSee = !isInKelp() && !isFlying && !sea.dolphin.isRiding && dist(sea.x, sea.y, s.x, s.y) < 360
						 && sea.x > s.from - 60 && sea.x < s.to + 60 && !isInCave();
			if(canSee && !s.isAngry)
			{
				playNear('growl', s.x, 0.35);
			}
			s.isAngry = canSee;
		}
		if(s.isAngry)
		{
			var away = max(1, dist(sea.x, sea.y, s.x, s.y));
			s.x += (sea.x - s.x)/away*3.1;
			s.y += (sea.y - s.y)/away*3.1;
			s.inc = sea.x < s.x ? -1 : 1;
			if(away < 58)
			{
				if(sea.safe == 0)
				{
					playSound('bite', 0.45);
				}
				hurtSwimmer(30);
				s.rest = 130;
			}
		}
		else
		{
			s.x += s.inc*1.9;
			s.y += constrain(s.home_y - s.y, -1.2, 1.2);
			if(s.x > s.to)
			{
				s.inc = -1;
			}
			if(s.x < s.from)
			{
				s.inc = 1;
			}
		}
	}
}

function isInCave()
{
	return sea.x > 2400 && sea.x < 2700 && sea.y > 960;
}

function updateEels()
{
	for(var i=0; i<sea.eels.length; i++)
	{
		var e = sea.eels[i];
		if(e.stunned > 0)
		{
			e.stunned -= 1;
			e.out = max(0, e.out - 0.08);
			continue;
		}
		e.time = (e.time + 1) % 190;
		// hidden, then looks out as a warning, then snaps
		var wanted = e.time < 90 ? 0 : (e.time < 130 ? 0.22 : 1);
		e.out += constrain(wanted - e.out, -0.06, 0.11);
		var tip = e.y - e.up*135*e.out;
		if(e.time == 131)
		{
			playNear('swoosh', e.x, 0.25);
		}
		if(e.out > 0.1 && abs(sea.x - e.x) < 38 && sea.y > min(e.y, tip) - 24 && sea.y < max(e.y, tip) + 24)
		{
			hurtSwimmer(20);
		}
	}
}

// ------------------------------
// The dolphin ride
// ------------------------------
function rideDolphin(goY)
{
	var d = sea.dolphin;
	sea.x += 7;
	sea.vy = (sea.vy + goY*0.75)*0.88;
	sea.y = constrain(sea.y + sea.vy, 110, 1000);
	sea.facing = 1;
	d.x = sea.x;
	d.y = sea.y + 26;
	if(sea.x > RIDE_END)
	{
		d.isRiding = false;
		d.isDone = true;
		sea.vx = 5;
		playSound('squeak', 0.4);
	}
}

function updateRide()
{
	var d = sea.dolphin;
	if(d.isDone && sea.x < RIDE_START + 200) // back at the start: he waits here again.
	{
		d.isDone = false;
		d.x = RIDE_START;
		d.y = 560;
	}
	if(!d.isRiding && !d.isDone && !isFlying && seaProgress.pearls[0] && seaProgress.pearls[1]
	   && dist(sea.x, sea.y, d.x, d.y) < 78)
	{
		d.isRiding = true;
		sea.x = d.x;
		sea.y = d.y - 26;
		sea.vx = 0;
		sea.vy = 0;
		sea.air = 100;
		playSound('squeak', 0.45);
	}
	for(var i=0; i<sea.mines.length; i++)
	{
		var m = sea.mines[i];
		if(m.gone > 0)
		{
			m.gone += 1;
			continue;
		}
		m.time += 1;
		if(!isFlying && dist(sea.x, sea.y, m.x, m.y + 10*sin(m.time*0.05)) < 56)
		{
			m.gone = 1;
			playSound('boom', 0.45);
			hurtSwimmer(30);
		}
	}
	for(var i=0; i<sea.swords.length; i++)
	{
		var f = sea.swords[i];
		if(d.isRiding && !f.isOn && f.wait == 0 && sea.x > f.start)
		{
			f.isOn = true;
			f.wait = 60; // first a warning
			f.y = sea.y;
			playSound('lowair', 0.3);
		}
		if(f.isOn && f.wait > 0)
		{
			f.wait -= 1;
			f.x = width - scrollPos + 80;
			if(f.wait == 0)
			{
				f.wait = -1;
				playSound('swoosh', 0.35);
			}
		}
		else if(f.isOn && f.wait < 0)
		{
			f.x -= 4;
			if(abs(sea.x - f.x) < 70 && abs(sea.y - f.y) < 34)
			{
				hurtSwimmer(25);
			}
			if(f.x + scrollPos < -200)
			{
				f.isOn = false;
			}
		}
	}
}

// ------------------------------
// The kraken
// ------------------------------
function isFightingKraken()
{
	return !seaProgress.krakenBeaten && sea.gates[0].open >= 0.8 && sea.x > PALACE_X + 110 && sea.x < ARENA_END;
}

function updateKraken()
{
	var k = sea.kraken;
	k.hurt = max(0, k.hurt - 1);
	if(seaProgress.krakenBeaten)
	{
		k.gone += 1;
		sea.arms = [];
		sea.inks = [];
		return;
	}
	k.y = 600 + 110*sin(frameCount*0.014);
	if(!isFightingKraken() || isFlying)
	{
		return;
	}
	k.time += 1;
	var isMad = k.lives <= KRAKEN_LIVES/2;
	if(k.time % (isMad ? 95 : 135) == 60) // an arm comes up under the player
	{
		sea.arms.push({x:constrain(sea.x + sea.vx*12, PALACE_X + 130, 9740), time:0});
		if(isMad)
		{
			sea.arms.push({x:constrain(sea.x + random([-170, 170]), PALACE_X + 130, 9740), time:-22});
		}
		playSound('growl', 0.3);
	}
	if(k.time % (isMad ? 120 : 160) == 0) // ink
	{
		var angle = atan2(sea.y - k.y, sea.x - (k.x - 90));
		for(var i=-1; i<=1; i++)
		{
			sea.inks.push({x:k.x - 90, y:k.y + 20, vx:3.3*cos(angle + i*0.34), vy:3.3*sin(angle + i*0.34), time:0});
		}
		playSound('bubbles', 0.35);
	}
	for(var i=sea.arms.length-1; i>=0; i--)
	{
		var a = sea.arms[i];
		a.time += 1;
		if(a.time == 55)
		{
			playSound('swoosh', 0.35);
		}
		if(a.time > 58 && a.time < 105 && abs(sea.x - a.x) < 42 && sea.y > getArmTop(a) - 14)
		{
			hurtSwimmer(20);
		}
		if(a.time > 125)
		{
			sea.arms.splice(i, 1);
		}
	}
	for(var i=sea.inks.length-1; i>=0; i--)
	{
		var b = sea.inks[i];
		b.time += 1;
		b.x += b.vx;
		b.y += b.vy;
		if(dist(sea.x, sea.y, b.x, b.y) < 40)
		{
			if(sea.safe == 0)
			{
				sea.ink = 110; // ink on the helmet
			}
			hurtSwimmer(15);
			sea.inks.splice(i, 1);
		}
		else if(b.time > 260 || b.x < PALACE_X + 100)
		{
			sea.inks.splice(i, 1);
		}
	}
	if(dist(sea.x, sea.y, k.x, k.y) < 135)
	{
		hurtSwimmer(20);
		sea.vx = -9;
	}
}

function getArmTop(a) // warning first, then it shoots up.
{
	var out = constrain((a.time - 54)/12, 0, 1)*constrain((125 - a.time)/20, 0, 1);
	return seaFloor(a.x) + 30 - 640*out;
}

// ------------------------------
// The bubble blaster
// ------------------------------
function shootBubble() // the S key
{
	if(!seaProgress.hasBlaster || sea.reload > 0 || sea.dead > 0 || gameState != 'playing')
	{
		return;
	}
	var angle = getAimAngle();
	sea.reload = 14;
	sea.shots.push({x:sea.x + 34*cos(angle), y:sea.y + 34*sin(angle), angle:angle, isAimed:aim.isOn, vx:9*cos(angle), vy:9*sin(angle), time:0});
	playSound('bubble', 0.35);
}

function getAimAngle() // any direction with the aiming stick or the mouse.
{
	if(aim.isOn)
	{
		return atan2(aim.y, aim.x);
	}
	var up = (keyIsDown(DOWN_ARROW) ? 1 : 0) - (keyIsDown(UP_ARROW) ? 1 : 0); // only the S key: forward, or tilted up or down
	return atan2(up, sea.facing);
}

function pointAtMouse(from_x, from_y) // while the mouse button is held.
{
	if(aim.isMouse)
	{
		aim.isOn = mouseIsPressed;
		aim.isMouse = mouseIsPressed;
		aim.x = mouseX - from_x;
		aim.y = mouseY - from_y;
	}
}

function updateAim()
{
	pointAtMouse(gameChar_x, gameChar_y);
	if(aim.isOn && seaProgress.hasBlaster)
	{
		if(!sea.dolphin.isRiding && abs(aim.x) > 0.25*abs(aim.y))
		{
			sea.facing = aim.x < 0 ? -1 : 1;
		}
		shootBubble(); // keeps shooting while aiming.
	}
}

function startMouseAim() // called from mousePressed()
{
	if(mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height)
	{
		aim.isMouse = true;
	}
}

function getTargets() // everything a bubble can catch: {x, y, size, hit()}
{
	var targets = [];
	sea.jellies.forEach(function(j)
	{
		if(j.beaten == 0)
		{
			targets.push({x:j.x, y:j.y, size:40, hit:function(){ j.beaten = 1; }});
		}
	});
	sea.sharks.forEach(function(s)
	{
		if(s.trapped == 0)
		{
			targets.push({x:s.x, y:s.y, size:60, hit:function()
			{
				s.hits += 1;
				if(s.hits % 2 == 0) // two bubbles for a shark
				{
					s.trapped = 260;
					s.isAngry = false;
				}
			}});
		}
	});
	sea.eels.forEach(function(e)
	{
		if(e.out > 0.15)
		{
			targets.push({x:e.x, y:e.y - e.up*90*e.out, size:52, hit:function(){ e.stunned = 240; }});
		}
	});
	sea.mines.forEach(function(m)
	{
		if(m.gone == 0)
		{
			targets.push({x:m.x, y:m.y, size:40, hit:function(){ m.gone = 1; playNear('boom', m.x, 0.35); }});
		}
	});
	if(!seaProgress.pufferGone)
	{
		targets.push({x:sea.puffer.x, y:sea.puffer.y, size:84, hit:function()
		{
			sea.puffer.hits += 1;
			if(sea.puffer.hits >= 3)
			{
				seaProgress.pufferGone = true;
				playSound('heal', 0.35);
			}
		}});
	}
	if(isFightingKraken())
	{
		targets.push({x:sea.kraken.x - 30, y:sea.kraken.y, size:120, hit:function()
		{
			if(sea.kraken.hurt > 0) // still shaking from the last one
			{
				return;
			}
			sea.kraken.lives -= 1;
			sea.kraken.hurt = 26;
			if(sea.kraken.lives <= 0)
			{
				seaProgress.krakenBeaten = true;
				levelcompleteSound.play();
				showSeaMessage("The kraken is asleep! Swim to the flag");
			}
		}});
	}
	return targets;
}

function updateBubbleShots()
{
	if(sea.shots.length == 0)
	{
		return;
	}
	var targets = getTargets();
	for(var i=sea.shots.length-1; i>=0; i--)
	{
		var b = sea.shots[i];
		b.time += 1;
		var turn = 0;
		var closest = b.isAimed ? 330 : 560; // the S key can't aim, so its bubbles help more.
		for(var j=0; j<targets.length; j++) // bends a little towards the closest enemy in front
		{
			var away = dist(b.x, b.y, targets[j].x, targets[j].y);
			var off = atan2(targets[j].y - b.y, targets[j].x - b.x) - b.angle;
			off = atan2(sin(off), cos(off));
			if(away < closest && abs(off) < (b.isAimed ? 0.5 : 0.9))
			{
				closest = away;
				turn = b.isAimed ? constrain(off, -0.04, 0.04) : constrain(off, -0.09, 0.09);
			}
		}
		b.angle += turn;
		b.vx = 9*cos(b.angle);
		b.vy = 9*sin(b.angle);
		b.x += b.vx;
		b.y += b.vy;
		var isGone = b.time > 62;
		for(var j=0; j<targets.length && !isGone; j++)
		{
			if(dist(b.x, b.y, targets[j].x, targets[j].y) < targets[j].size + 12)
			{
				targets[j].hit();
				isGone = true;
			}
		}
		for(var j=0; j<sea.solids.length && !isGone; j++)
		{
			var s = sea.solids[j];
			isGone = b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h;
		}
		if(isGone)
		{
			playNear('pop', b.x, 0.3);
			for(var j=0; j<4; j++)
			{
				addPop(b.x + random(-12, 12), b.y + random(-12, 12), 4 + random(5));
			}
			sea.shots.splice(i, 1);
		}
	}
}

// ------------------------------
// Drawing the sea
// ------------------------------
function pickSeaColour(x) // every part of the sea has its own colours: {position, top, bottom}
{
	var parts = [[0, [74,206,226], [18,92,150]], [1650, [66,190,214], [16,84,140]], [2000, [52,150,140], [8,44,62]],
				 [3200, [48,140,140], [8,42,64]], [3700, [40,104,150], [6,22,58]], [4900, [44,120,176], [8,34,84]],
				 [5400, [84,204,240], [18,84,168]], [8500, [90,196,240], [24,80,168]], [9150, [104,110,206], [32,22,92]], [10700, [120,130,220], [40,30,104]]];
	for(var i=1; i<parts.length; i++)
	{
		if(x < parts[i][0] || i == parts.length - 1)
		{
			var t = constrain((x - parts[i-1][0])/(parts[i][0] - parts[i-1][0]), 0, 1);
			var both = [];
			for(var j=1; j<=2; j++)
			{
				both.push([0,1,2].map(function(k){ return floor(parts[i-1][j][k] + (parts[i][j][k] - parts[i-1][j][k])*t); }));
			}
			return both;
		}
	}
}

function isOnScreen(x, size)
{
	return x + scrollPos > -size && x + scrollPos < width + size;
}

function drawSea()
{
	var colours = pickSeaColour(sea.x);
	var ctx = drawingContext;
	var g = ctx.createLinearGradient(0, -sea.camera_y, 0, SEA_HEIGHT - sea.camera_y);
	g.addColorStop(0, 'rgb(' + colours[0] + ')');
	g.addColorStop(1, 'rgb(' + colours[1] + ')');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, width, height);
	
	noStroke();
	for(var i=0; i<6; i++) // sunlight from above
	{
		var x = ((i*230 + scrollPos*0.3) % 1380 + 1380) % 1380 - 180;
		var see = max(0, 1 - sea.camera_y/620)*(26 + 12*sin(frameCount*0.02 + i));
		fill(255,255,255, see);
		quad(x, -10 - sea.camera_y*0.6, x + 70, -10 - sea.camera_y*0.6, x - 60, 620 - sea.camera_y*0.6, x - 190, 620 - sea.camera_y*0.6);
	}
	// hills far away
	for(var k=0; k<2; k++)
	{
		var speed = [0.15, 0.32][k];
		fill(colours[1][0]*[1.5,1.15][k] + 8, colours[1][1]*[1.35,1.1][k] + 6, colours[1][2]*[1.2,1.05][k] + 6, 190);
		beginShape();
		vertex(0, height);
		for(var x=0; x<=width; x+=32)
		{
			var wx = x - scrollPos*speed;
			vertex(x, 930 + k*70 - sea.camera_y*(0.75 + k*0.12) - 70*sin(wx*0.006 + k) - 32*sin(wx*0.017 + k*2));
		}
		vertex(width, height);
		endShape(CLOSE);
	}
	
	push();
	translate(scrollPos, -sea.camera_y);
	drawSeaSurface();
	drawFishSchools();
	drawShipBack();
	drawPalaceBack();
	drawSeaGround();
	for(var i=0; i<sea.solids.length; i++)
	{
		if(sea.solids[i].x + sea.solids[i].w + scrollPos > -80 && sea.solids[i].x + scrollPos < width + 80)
		{
			drawSolid(sea.solids[i], i);
		}
	}
	drawPalaceGates();
	for(var i=0; i<sea.vents.length; i++)
	{
		drawVent(sea.vents[i], i);
	}
	for(var i=0; i<sea.checkpoints.length; i++)
	{
		if(isOnScreen(sea.checkpoints[i].x, 80))
		{
			drawSeaLamp(sea.checkpoints[i], checkpoint.isReached && checkpoint.x_pos >= sea.checkpoints[i].x);
		}
	}
	drawKelp(false);
	drawClam();
	drawSeaTreasures();
	
	push(); // the finish flag stands on a tower of the palace
	noStroke();
	fill(122,104,190);
	rect(flagpole.x_pos - 60, 780, 190, 340, 8);
	fill(150,132,214);
	for(var i=0; i<6; i++)
	{
		rect(flagpole.x_pos - 52 + (i%2)*88, 800 + floor(i/2)*92, 80, 82, 6);
	}
	fill(255,214,110);
	rect(flagpole.x_pos - 72, 774, 214, 14, 5);
	translate(0, 774 - floorPos_y);
	renderFlagpole();
	pop();
	
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isOnScreen(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	drawSeaCreatures();
	drawKraken();
	drawDolphinAndMines();
	if(sea.safe == 0 || sea.safe % 10 >= 4 || sea.dead > 0) // blinks after a hit.
	{
		drawSwimmer();
	}
	drawKelp(true);
	drawBubbleShots();
	drawDarkness();
	drawSeaHints();
	pop();
	
	if(sea.ink > 0) // ink on the helmet
	{
		noStroke();
		fill(16,8,30, min(215, sea.ink*4));
		var spots = [[230,180,210], [700,130,170], [560,390,230], [880,420,190], [120,470,170], [410,110,110]];
		for(var i=0; i<spots.length; i++)
		{
			ellipse(spots[i][0], spots[i][1] + (110 - sea.ink)*0.4, spots[i][2], spots[i][2]*0.8);
		}
	}
}

function drawSeaSurface()
{
	if(sea.camera_y > 90)
	{
		return;
	}
	var left = -scrollPos;
	noStroke();
	fill(210,246,255,190);
	for(var x=floor(left/60)*60; x<left + width + 60; x+=60)
	{
		ellipse(x, 2 + 4*sin(frameCount*0.04 + x), 78, 18);
	}
	if(isOnScreen(300, 200)) // the little boat the player jumped from
	{
		fill(132,74,46);
		arc(300, 6, 190, 62, 0, PI);
		fill(96,52,36);
		rect(208, 0, 184, 8, 3);
	}
}

function drawSeaGround()
{
	var left = floor(-scrollPos/40)*40 - 40;
	noStroke();
	var sand = sea.x > 8900 ? [150,138,206] : [226,204,148];
	fill(sand[0]*0.8, sand[1]*0.8, sand[2]*0.8);
	beginShape();
	vertex(left, SEA_HEIGHT);
	for(var x=left; x<=left + width + 100; x+=20)
	{
		vertex(x, seaFloor(x));
	}
	vertex(left + width + 100, SEA_HEIGHT);
	endShape(CLOSE);
	fill(sand[0], sand[1], sand[2]);
	beginShape();
	vertex(left, seaFloor(left) + 12);
	for(var x=left; x<=left + width + 100; x+=20)
	{
		vertex(x, seaFloor(x));
	}
	for(var x=left + width + 100; x>=left; x-=20)
	{
		vertex(x, seaFloor(x) + 10 + 4*sin(x*0.05));
	}
	endShape(CLOSE);
	
	// corals, stones, starfish. Always the same ones in the same places.
	for(var i=floor(left/95); i<(left + width + 200)/95; i++)
	{
		var x = i*95 + abs(i*53)%50;
		if(x > 3540 && x < 4880)
		{
			continue; // the ship is here
		}
		push();
		translate(x, seaFloor(x) + 3);
		var kind = abs(i*7 + floor(i/3)) % 6;
		if(kind == 0)
		{
			drawBranchCoral(i);
		}
		else if(kind == 1)
		{
			drawTubeCoral(i);
		}
		else if(kind == 2)
		{
			drawSeaGrass(i);
		}
		else if(kind == 3)
		{
			drawFanCoral(i);
		}
		else if(kind == 4)
		{
			drawStarfish(i);
		}
		else
		{
			fill(96,110,138);
			arc(0, 0, 60, 48, PI, TWO_PI);
			fill(128,144,172);
			arc(-6, 0, 34, 34, PI, TWO_PI);
		}
		pop();
	}
}

function drawBranchCoral(i)
{
	var c = [[255,112,124], [255,150,70], [236,96,176]][abs(i)%3];
	stroke(c[0], c[1], c[2]);
	strokeWeight(9);
	line(0, 0, 0, -46);
	line(0, -16, -20, -38);
	line(-20, -38, -22, -58);
	line(0, -26, 19, -46);
	line(19, -46, 21, -68);
	line(0, -46, -5, -76);
	strokeWeight(1);
	noStroke();
	fill(255,255,255,90);
	ellipse(-5, -76, 5, 5);
	ellipse(21, -68, 5, 5);
	ellipse(-22, -58, 5, 5);
}

function drawTubeCoral(i)
{
	var c = [[176,108,230], [255,190,70], [70,200,190]][abs(i)%3];
	for(var j=0; j<4; j++)
	{
		var tall = [44, 66, 52, 32][j];
		fill(c[0]*0.85, c[1]*0.85, c[2]*0.85);
		rect(-31 + j*16, -tall, 14, tall, 5);
		fill(c[0], c[1], c[2]);
		ellipse(-24 + j*16, -tall, 16, 9);
		fill(40,24,70,170);
		ellipse(-24 + j*16, -tall, 9, 4);
	}
}

function drawSeaGrass(i)
{
	for(var j=0; j<6; j++)
	{
		var bend = 9*sin(frameCount*0.03 + j*0.7 + i);
		fill(40 + j*8, 150 + j*8, 96);
		triangle(-26 + j*10, 0, -18 + j*10, 0, -22 + j*10 + bend, -40 - (j*17)%30);
	}
}

function drawFanCoral(i)
{
	var c = abs(i)%2 == 0 ? [250,104,150] : [255,170,90];
	fill(c[0], c[1], c[2]);
	arc(0, -14, 86, 104, PI*1.08, PI*1.92);
	rect(-4, -20, 8, 20);
	stroke(c[0]*0.72, c[1]*0.72, c[2]*0.72);
	strokeWeight(2);
	for(var j=0; j<7; j++)
	{
		var a = PI*1.14 + j*PI*0.12;
		line(0, -12, 39*cos(a), -14 + 47*sin(a));
	}
	strokeWeight(1);
	noStroke();
}

function drawStarfish(i)
{
	fill(255,140,84);
	push();
	translate(0, 14);
	scale(1, 0.55);
	rotate(i);
	for(var j=0; j<5; j++)
	{
		rotate(TWO_PI/5);
		triangle(-8, 0, 8, 0, 0, -25);
	}
	ellipse(0, 0, 18, 18);
	fill(255,196,140);
	ellipse(0, 0, 7, 7);
	pop();
}

function drawSolid(s, number)
{
	noStroke();
	if(s.isWood)
	{
		fill(84,54,42);
		rect(s.x, s.y, s.w, s.h, 3);
		fill(116,78,58);
		if(s.w > s.h)
		{
			rect(s.x, s.y, s.w, 6, 3);
			fill(58,36,32);
			for(var x=s.x + 60; x<s.x + s.w - 10; x+=74)
			{
				rect(x, s.y + 6, 3, min(s.h, 24) - 6);
			}
		}
		else
		{
			rect(s.x + 4, s.y, 6, s.h, 3);
		}
		return;
	}
	var isPalace = s.x >= PALACE_X;
	var c = isPalace ? [150,132,214] : [74,88,124];
	fill(c[0]*0.75, c[1]*0.75, c[2]*0.75);
	rect(s.x, s.y, s.w, s.h, isPalace ? 6 : 20);
	if(isPalace) // stone blocks with gold
	{
		fill(c[0], c[1], c[2]);
		for(var y=s.y + 4; y<s.y + s.h - 30; y+=52)
		{
			rect(s.x + 5, y, s.w - 10, 44, 6);
		}
		fill(255,214,110);
		rect(s.x - 8, s.y < 0 ? s.y + s.h - 14 : s.y, s.w + 16, 14, 5);
		return;
	}
	for(var i=0; i<(s.w + s.h)/34; i++) // bumps make the rock look round and natural
	{
		var side = i % 2;
		if(s.h > s.w)
		{
			var y = s.y + 20 + (i*37 + number*13) % max(1, s.h - 40);
			ellipse(s.x + side*s.w, y, 26 + (i*7)%14, 48 + (i*11)%22);
		}
		else
		{
			ellipse(s.x + 16 + (i*41)%max(1, s.w - 32), s.y + side*s.h, 60, 22);
		}
	}
	fill(c[0], c[1], c[2]);
	for(var i=0; i<(s.w*s.h)/5200; i++)
	{
		ellipse(s.x + 20 + (i*29 + number*7)%max(1, s.w - 40), s.y + 24 + (i*83 + number*31)%max(1, s.h - 40), 38, 26);
	}
	fill(64,168,128); // moss
	for(var i=0; i<4 && s.y > 0; i++)
	{
		ellipse(s.x + 10 + i*(s.w - 20)/3, s.y + 2, s.w/3 + 6, 15);
	}
	if(s.y <= 0) // seaweed hanging down
	{
		for(var i=0; i<5; i++)
		{
			var x = s.x + 10 + i*(s.w - 20)/4;
			triangle(x - 5, s.y + s.h - 6, x + 5, s.y + s.h - 6, x + 6*sin(frameCount*0.03 + i), s.y + s.h + 24 + (i*13)%22);
		}
	}
}

function drawVent(v, number) // the air bubbles
{
	if(!isOnScreen(v.x, 80))
	{
		return;
	}
	noStroke();
	fill(255,255,255,24);
	rect(v.x - 38, v.top, 76, v.y - v.top, 34);
	fill(110,96,120);
	quad(v.x - 34, v.y + 6, v.x + 34, v.y + 6, v.x + 15, v.y - 20, v.x - 15, v.y - 20);
	fill(50,40,64);
	ellipse(v.x, v.y - 20, 30, 9);
	var tall = v.y - v.top;
	var count = floor(tall/42);
	for(var i=0; i<count; i++)
	{
		var t = ((frameCount*2.2 + i*42) % tall)/tall;
		var size = 10 + (i*7)%14 + t*8;
		var x = v.x + 18*sin(t*9 + i*2 + number);
		var y = v.y - 22 - t*(tall - 22);
		fill(214,246,255, 120*(1 - t*0.5));
		ellipse(x, y, size, size);
		fill(255,255,255,220);
		ellipse(x - size*0.2, y - size*0.2, size*0.28, size*0.28);
	}
}

function drawKelp(inFront) // the player can hide between the leaves
{
	noStroke();
	for(var i=0; i<sea.kelp.length; i++)
	{
		var k = sea.kelp[i];
		if(!isOnScreen(k.x + k.w/2, 200))
		{
			continue;
		}
		for(var j=(inFront ? 1 : 0); j<7; j+=2)
		{
			var base = k.x + j*k.w/6;
			var bottom = seaFloor(base) + 6;
			var top = 500 + (j*47)%80;
			var light = inFront ? 1 : 0.72;
			for(var y=bottom; y>top; y-=34)
			{
				var bend = 16*sin(frameCount*0.022 + y*0.011 + j);
				var next = 16*sin(frameCount*0.022 + (y - 34)*0.011 + j);
				fill(34*light, 120*light, 70*light);
				quad(base + bend - 4, y, base + bend + 4, y, base + next + 4, y - 35, base + next - 4, y - 35);
				fill(64*light, 168*light, 84*light, inFront ? 225 : 255);
				var side = floor(y/34) % 2 == 0 ? 1 : -1;
				push();
				translate(base + bend, y - 12);
				rotate(side*(0.9 + 0.12*sin(frameCount*0.04 + y)));
				ellipse(0, -21, 15, 46);
				pop();
			}
		}
	}
}

function drawSeaLamp(c, isLit) // checkpoints: a glowing shell on a stone
{
	push();
	translate(c.x + 44, seaFloor(c.x + 44));
	noStroke();
	fill(110,96,140);
	quad(-24, 6, 24, 6, 14, -44, -14, -44);
	if(isLit)
	{
		drawGlow(0, -68, 110 + 8*sin(frameCount*0.07), 255, 226, 140, 0.8);
	}
	fill(isLit ? color(255,214,120) : color(140,132,160));
	arc(0, -48, 60, 66, PI, TWO_PI);
	stroke(isLit ? color(226,150,70) : color(100,92,124));
	strokeWeight(2);
	for(var i=-2; i<=2; i++)
	{
		line(0, -49, i*12, -76 + abs(i)*5);
	}
	strokeWeight(1);
	noStroke();
	pop();
}

function drawClam()
{
	if(!isOnScreen(sea.clam.x, 160))
	{
		return;
	}
	var y = seaFloor(sea.clam.x);
	var open = sea.clam.open;
	push();
	translate(sea.clam.x, y);
	noStroke();
	fill(0,30,60,60);
	ellipse(0, 6, 170, 18);
	push(); // upper half, tips back when it opens
	translate(0, -26);
	rotate(-open*0.5);
	fill(150,96,196);
	arc(0, 6, 150, 110, PI, TWO_PI);
	fill(188,134,226);
	for(var i=-2; i<=2; i++)
	{
		ellipse(i*27, -18 + abs(i)*10, 17, 44 - abs(i)*7);
	}
	pop();
	if(open > 0.3)
	{
		fill(255,190,206);
		ellipse(0, -28, 132, 28*open);
		if(!seaProgress.hasBlaster)
		{
			drawGlow(0, -52, 90, 150, 240, 255, 0.7);
			push();
			translate(-4, -54 + 4*sin(frameCount*0.07));
			drawBlaster();
			pop();
		}
	}
	fill(126,76,170);
	arc(0, -26, 154, 74, 0, PI);
	fill(170,116,212);
	for(var i=-2; i<=2; i++)
	{
		ellipse(i*28, -12 - abs(i)*3, 18, 26 - abs(i)*3);
	}
	pop();
}

function drawBlaster() // held at 0,0, points to the right
{
	noStroke();
	fill(255,196,70);
	rect(-14, -8, 32, 16, 7);
	fill(240,96,96);
	rect(-10, 5, 9, 15, 3);
	fill(84,206,226);
	ellipse(-2, -11, 18, 15);
	fill(255,255,255,190);
	ellipse(-5, -14, 5, 5);
	fill(230,150,40);
	quad(17, -6, 28, -11, 28, 11, 17, 6);
}

function drawPearl(x, y, colour)
{
	var c = [[255,196,220], [255,232,150], [170,230,255]][colour];
	drawGlow(x, y, 64 + 8*sin(frameCount*0.07 + colour), c[0], c[1], c[2], 0.8);
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(x, y, 32, 32);
	fill(255);
	ellipse(x - 6, y - 7, 11, 9);
}

function drawSeaTreasures()
{
	if(!sea.hasLetter && isOnScreen(10405, 100)) // a letter in a bottle
	{
		push();
		translate(10405, 600 + 6*sin(frameCount*0.05));
		rotate(0.4);
		noStroke();
		drawGlow(0, 0, 80, 200, 150, 255, 0.5);
		fill(170,230,210,150);
		rect(-13, -20, 26, 46, 9);
		rect(-5, -34, 10, 17, 2);
		fill(150,104,70);
		rect(-5, -40, 10, 9, 2);
		fill(250,240,214);
		rect(-7, -12, 14, 32, 3);
		fill(190,30,50);
		ellipse(0, 4, 9, 9);
		pop();
	}
	if(isOnScreen(3700, 120)) // the captain's chest
	{
		noStroke();
		fill(112,70,44);
		rect(3658, 972, 84, 38, 4);
		fill(146,94,58);
		push();
		translate(3658, 972);
		rotate(-0.5);
		rect(0, -26, 84, 24, 8);
		pop();
		fill(255,214,90);
		rect(3694, 970, 13, 17, 2);
		for(var i=0; i<7; i++)
		{
			ellipse(3668 + i*11, 972 - (i%2)*4, 12, 8);
		}
	}
	if(isOnScreen(8760, 120)) // a shell holds the last pearl
	{
		noStroke();
		fill(110,96,140);
		quad(8720, seaFloor(8760) + 6, 8800, seaFloor(8760) + 6, 8778, 650, 8742, 650);
		fill(255,160,190);
		arc(8760, 640, 120, 70, 0, PI);
		arc(8760, 636, 120, 116, PI, TWO_PI);
		fill(255,206,220);
		arc(8760, 636, 94, 90, PI, TWO_PI);
	}
	for(var i=0; i<3; i++)
	{
		if(!seaProgress.pearls[i] && isOnScreen(sea.pearls[i].x, 80))
		{
			drawPearl(sea.pearls[i].x, sea.pearls[i].y + 4*sin(frameCount*0.05), i);
		}
	}
}

function drawFishSchools() // only for looks, they swim away from the player
{
	var schools = [[420,340,0], [1050,900,1], [1500,300,2], [2150,820,1], [2820,300,0], [3500,820,2], [4400,220,1], [5000,860,0],
				   [5700,900,2], [6500,250,1], [7300,900,0], [8100,260,2], [8650,300,1], [9450,240,0], [10420,860,2]];
	noStroke();
	for(var i=0; i<schools.length; i++)
	{
		var home = schools[i];
		var middle = home[0] + 190*sin(frameCount*0.006 + i);
		if(!isOnScreen(middle, 200))
		{
			continue;
		}
		var side = cos(frameCount*0.006 + i) > 0 ? 1 : -1;
		var c = [[255,206,70], [255,126,90], [120,220,255]][home[2]];
		for(var j=0; j<8; j++)
		{
			var x = middle + (j%4)*31 - 46 + 8*sin(frameCount*0.05 + j);
			var y = home[1] + floor(j/4)*28 + (j%2)*12 + 7*sin(frameCount*0.04 + j*2);
			var away = dist(x, y, sea.x, sea.y);
			if(away < 120)
			{
				x += (x - sea.x)/max(1, away)*(120 - away);
				y += (y - sea.y)/max(1, away)*(120 - away);
			}
			drawSmallFish(x, y, side, c);
		}
	}
}

function drawSmallFish(x, y, side, c)
{
	push();
	translate(x, y);
	scale(side, 1);
	fill(c[0], c[1], c[2]);
	ellipse(0, 0, 25, 15);
	triangle(-9, 0, -19, -8 + 2*sin(frameCount*0.3 + x), -19, 8);
	fill(255,255,255,130);
	rect(-3, -7, 4, 14, 2);
	fill(255);
	ellipse(7, -2, 5, 5);
	fill(0);
	ellipse(8, -2, 2.5, 2.5);
	pop();
}

// ------------------------------
// The pirate ship and the palace
// ------------------------------
function drawShipBack()
{
	if(!isOnScreen(4210, 1000))
	{
		return;
	}
	noStroke();
	stroke(66,42,36);// masts
	strokeWeight(20);
	line(3830, 566, 3800, 190);
	line(4420, 566, 4450, 110);
	strokeWeight(9);
	line(3700, 260, 3906, 246);
	line(4290, 196, 4600, 214);
	strokeWeight(2);
	line(3800, 196, 3600, 560);
	line(4450, 116, 4830, 510);
	line(4450, 116, 3840, 500);
	strokeWeight(1);
	noStroke();
	var wave = 10*sin(frameCount*0.02);
	fill(196,188,170,230);// torn sails
	beginShape();
	vertex(4300, 202); vertex(4592, 218); vertex(4600 + wave, 400); vertex(4540 + wave, 370); vertex(4500 + wave, 440);
	vertex(4440 + wave, 390); vertex(4390 + wave, 452); vertex(4330 + wave, 404); vertex(4286 + wave, 420);
	endShape(CLOSE);
	beginShape();
	vertex(3706, 266); vertex(3900, 252); vertex(3916 + wave, 380); vertex(3860 + wave, 350); vertex(3810 + wave, 402); vertex(3750 + wave, 362); vertex(3700 + wave, 390);
	endShape(CLOSE);
	fill(24,20,30);// pirate flag
	quad(4454, 112, 4560, 104 + wave, 4556, 172 + wave, 4456, 176);
	fill(240);
	ellipse(4506, 134 + wave*0.5, 27, 25);
	rect(4498, 143 + wave*0.5, 16, 10, 3);
	fill(24,20,30);
	ellipse(4500, 134 + wave*0.5, 7, 8);
	ellipse(4512, 134 + wave*0.5, 7, 8);
	
	fill(92,58,46);// the hull
	beginShape();
	vertex(3480, 520); vertex(3600, 566); vertex(4840, 566); vertex(4850, 430); vertex(4960, 420); vertex(4920, 760); vertex(4850, 1030); vertex(4780, 1110);
	vertex(3700, 1110); vertex(3590, 960); vertex(3520, 760);
	endShape(CLOSE);
	fill(255,206,110);
	rect(4852, 460, 90, 10, 4);
	for(var i=0; i<2; i++)
	{
		rect(4866 + i*38, 486, 24, 30, 4);
	}
	fill(40,28,34);// inside
	rect(3580, 580, 1262, 434);
	fill(54,38,42);
	for(var y=596; y<1010; y+=40)
	{
		rect(3584, y, 1254, 30, 3);
	}
	for(var i=0; i<8; i++) // round windows
	{
		var x = 3680 + i*150;
		for(var j=0; j<2; j++)
		{
			fill(150,108,64);
			ellipse(x, 665 + j*215, 58, 58);
			fill(56,132,176);
			ellipse(x, 665 + j*215, 42, 42);
			fill(255,255,255,60);
			ellipse(x - 8, 657 + j*215, 14, 11);
		}
	}
	// old things lying around
	fill(110,74,48);
	rect(4590, 726, 52, 54, 9);
	rect(4100, 966, 48, 44, 9);
	rect(4700, 960, 54, 50, 9);
	fill(150,150,160);
	rect(4590, 740, 52, 5);
	rect(4100, 978, 48, 5);
	rect(4700, 974, 54, 5);
	fill(44,44,54);// cannon
	rect(4480, 742, 70, 22, 10);
	ellipse(4500, 770, 26, 26);
	fill(226,220,200);// a skeleton pirate who fell asleep
	ellipse(3646, 712, 30, 28);
	rect(3638, 722, 16, 11, 3);
	rect(3643, 734, 6, 36);
	for(var i=0; i<3; i++)
	{
		rect(3633, 740 + i*9, 26, 4, 2);
	}
	fill(24,20,30);
	ellipse(3640, 712, 8, 9);
	ellipse(3652, 712, 8, 9);
	fill(190,40,50);
	arc(3646, 704, 38, 30, PI, TWO_PI);
	rect(3625, 702, 42, 5, 2);
}

function drawPalaceBack()
{
	if(sea.x < 8400)
	{
		return;
	}
	noStroke();
	for(var i=0; i<4; i++) // towers behind the arena
	{
		var x = 9330 + i*230;
		var tall = [520, 700, 640, 470][i];
		fill(98,82,168);
		rect(x - 46, 1080 - tall, 92, tall, 8);
		fill(255,170,200);
		arc(x, 1084 - tall, 122, 112, PI, TWO_PI);
		fill(255,214,110);
		ellipse(x, 1024 - tall, 17, 17);
		fill(255,236,160,180);
		for(var j=0; j<3; j++)
		{
			rect(x - 13, 1130 - tall + j*120, 26, 46, 13);
		}
	}
}

function drawPalaceGates()
{
	for(var i=0; i<2; i++)
	{
		var g = sea.gates[i];
		if(!isOnScreen(g.x, 160))
		{
			continue;
		}
		noStroke();
		var down = g.h*g.open;
		if(g.open < 1)
		{
			push();
			drawingContext.save();
			drawingContext.beginPath();
			drawingContext.rect(g.x - 10, g.y, g.w + 20, g.h);
			drawingContext.clip();
			fill(212,170,80);
			rect(g.x + 12, g.y + down, g.w - 24, g.h);
			fill(255,214,110);
			for(var j=0; j<6; j++)
			{
				rect(g.x + 18, g.y + down + 8 + j*g.h/6, g.w - 36, g.h/6 - 12, 6);
			}
			drawingContext.restore();
			pop();
		}
		if(i == 0) // three places for the pearls
		{
			for(var j=0; j<3; j++)
			{
				var y = g.y - 150 + j*46;
				fill(50,36,96);
				ellipse(g.x + 45, y, 42, 42);
				if(g.open > 0.05 + j*0.12)
				{
					drawPearl(g.x + 45, y, j);
				}
			}
		}
	}
}

// ------------------------------
// The creatures
// ------------------------------
function drawTrapBubble(x, y, size) // around something that is caught
{
	noStroke();
	fill(190,240,255,70);
	ellipse(x, y, size, size);
	noFill();
	stroke(230,250,255,210);
	strokeWeight(2);
	ellipse(x, y, size, size);
	strokeWeight(1);
	noStroke();
	fill(255,255,255,210);
	ellipse(x - size*0.24, y - size*0.26, size*0.17, size*0.12);
}

function drawSeaCreatures()
{
	for(var i=0; i<sea.jellies.length; i++)
	{
		var j = sea.jellies[i];
		if(isOnScreen(j.x, 80) && j.beaten < 260)
		{
			drawJelly(j);
			if(j.beaten > 0)
			{
				drawTrapBubble(j.x, j.y + 14, 108);
			}
		}
	}
	for(var i=0; i<sea.sharks.length; i++)
	{
		if(isOnScreen(sea.sharks[i].x, 160))
		{
			drawShark(sea.sharks[i]);
		}
	}
	for(var i=0; i<sea.eels.length; i++)
	{
		if(isOnScreen(sea.eels[i].x, 80))
		{
			drawEel(sea.eels[i]);
		}
	}
	if(sea.puffer.gone < 260 && isOnScreen(sea.puffer.x, 200))
	{
		drawPuffer();
	}
}

function drawJelly(j)
{
	var c = [[255,130,200], [150,150,255], [255,180,110]][j.colour];
	var beat = sin(j.time*0.08);
	drawGlow(j.x, j.y, 74, c[0], c[1], c[2], 0.4);
	push();
	translate(j.x, j.y);
	stroke(c[0], c[1], c[2], 210);
	strokeWeight(4);
	noFill();
	for(var i=-2; i<=2; i++)
	{
		beginShape();
		for(var k=0; k<5; k++)
		{
			vertex(i*9 + 6*sin(frameCount*0.08 + k*0.9 + i), 2 + k*13);
		}
		endShape();
	}
	strokeWeight(1);
	noStroke();
	fill(c[0], c[1], c[2], 225);
	arc(0, 4, 62 + beat*8, 66 - beat*8, PI, TWO_PI);
	ellipse(0, 4, 62 + beat*8, 13);
	fill(255,255,255,120);
	ellipse(-12, -14, 13, 18);
	fill(40,20,60);
	ellipse(-8, -4, 6, 8);
	ellipse(9, -4, 6, 8);
	stroke(40,20,60);
	noFill();
	arc(0, 3, 9, 5, PI, TWO_PI);
	noStroke();
	pop();
}

function drawShark(s)
{
	push();
	translate(s.x, s.y);
	scale(s.inc, 1);
	noStroke();
	var tail = 11*sin(frameCount*(s.isAngry ? 0.35 : 0.14));
	fill(94,116,146);
	triangle(-56, 0, -100, -36 + tail, -86, 4);
	triangle(-56, 0, -94, 28 + tail, -80, -2);
	triangle(-14, -20, 18, -24, -22, -58);
	ellipse(0, 0, 142, 52);
	fill(226,236,244);
	arc(6, 3, 124, 44, 0.05, PI - 0.25);
	fill(80,100,130);
	triangle(6, 14, 30, 12, -8, 44);
	stroke(70,88,116);
	strokeWeight(2);
	for(var i=0; i<3; i++)
	{
		line(24 - i*7, -9, 21 - i*7, 7);
	}
	strokeWeight(1);
	noStroke();
	if(s.isAngry) // open mouth with teeth
	{
		fill(140,24,40);
		arc(52, 7, 40, 34, -0.1, PI*0.86);
		fill(255);
		for(var i=0; i<4; i++)
		{
			triangle(38 + i*8, 6, 46 + i*8, 6, 42 + i*8, 15);
		}
		fill(255,60,50);
	}
	else
	{
		stroke(60,70,96);
		noFill();
		arc(48, 5, 32, 17, 0.3, PI*0.8);
		noStroke();
		fill(20,24,40);
	}
	ellipse(43, -8, 10, 10);
	fill(255);
	ellipse(45, -10, 3, 3);
	stroke(50,64,92);
	strokeWeight(3);
	line(35, -17, 50, -12);
	strokeWeight(1);
	noStroke();
	pop();
	if(s.trapped > 0)
	{
		drawTrapBubble(s.x, s.y, 196 + (s.trapped < 60 ? 5*sin(s.trapped) : 0));
	}
}

function drawEel(e)
{
	noStroke();
	fill(20,14,22);
	ellipse(e.x, e.y, 56, 15);
	if(e.out < 0.03)
	{
		return;
	}
	push();
	translate(e.x, e.y);
	scale(1, e.up);
	var long = 135*e.out;
	for(var y=0; y<long; y+=9)
	{
		fill(y % 27 < 9 ? color(240,206,70) : color(66,150,96));
		ellipse(6*sin(y*0.05 + frameCount*0.1), -y, 30, 18);
	}
	var x = 6*sin(long*0.05 + frameCount*0.1);
	fill(76,172,108);
	ellipse(x, -long, 40, 34);
	fill(130,24,40);
	arc(x, -long - 7, 27, 20*e.out, PI, TWO_PI);
	fill(255);
	triangle(x - 11, -long - 7, x - 5, -long - 7, x - 8, -long - 14);
	triangle(x + 5, -long - 7, x + 11, -long - 7, x + 8, -long - 14);
	fill(255,240,120);
	ellipse(x - 10, -long + 4, 9, 9);
	ellipse(x + 10, -long + 4, 9, 9);
	fill(0);
	ellipse(x - 10, -long + 4, 3, 7);
	ellipse(x + 10, -long + 4, 3, 7);
	pop();
}

function drawPuffer() // blocks the way until he floats off in a bubble
{
	var p = sea.puffer;
	var y = p.y - p.gone*2.4 + 4*sin(frameCount*0.05);
	var size = 146 + p.hits*5;
	push();
	translate(p.x - p.gone*0.6, y);
	noStroke();
	fill(226,150,50);
	for(var i=0; i<16; i++)
	{
		push();
		rotate(i*TWO_PI/16);
		triangle(-9, -size/2 + 7, 9, -size/2 + 7, 0, -size/2 - 16);
		pop();
	}
	triangle(size/2 - 8, 0, size/2 + 32, -24, size/2 + 32, 24);
	fill(255,206,84);
	ellipse(0, 0, size, size);
	fill(255,244,214);
	arc(0, 6, size - 14, size - 20, 0.1, PI - 0.1);
	fill(226,150,50);
	ellipse(16, -42, 24, 17);
	ellipse(44, -24, 17, 13);
	fill(255);
	ellipse(-38, -18, 36, 36);
	ellipse(2, -18, 36, 36);
	fill(30);
	ellipse(-42, -16, 14, 16);
	ellipse(-2, -16, 14, 16);
	stroke(140,84,24);
	strokeWeight(5);
	line(-56, -42, -28, -34);
	line(16, -42, -8, -34);
	strokeWeight(1);
	noStroke();
	fill(220,96,90);
	ellipse(-20, 16, 26, p.gone > 0 ? 26 : 14);
	pop();
	if(p.gone > 0)
	{
		drawTrapBubble(p.x - p.gone*0.6, y, 226);
	}
}

function drawKraken()
{
	var k = sea.kraken;
	for(var i=0; i<sea.arms.length; i++) // the arms that attack
	{
		var a = sea.arms[i];
		var bottom = seaFloor(a.x);
		noStroke();
		if(a.time > 0 && a.time < 56) // sand and bubbles are the warning
		{
			fill(255,120,120, 60 + 40*sin(a.time*0.5));
			rect(a.x - 34, 430, 68, bottom - 430, 20);
			fill(255,255,255,200);
			for(var j=0; j<6; j++)
			{
				var t = (a.time*2 + j*9) % 50;
				ellipse(a.x - 26 + j*10, bottom - t*1.6, 9, 9);
			}
		}
		else if(a.time >= 56)
		{
			drawTentacle(a.x, bottom + 30, getArmTop(a), 32);
		}
	}
	if(!isOnScreen(k.x, 420) || k.gone > 420)
	{
		return;
	}
	var y = k.y - k.gone*1.5;
	if(k.gone == 0)
	{
		for(var i=0; i<5; i++) // the arms he sits on
		{
			drawTentacle(k.x - 110 + i*58, y + 60, min(1090, y + 330 + (i%2)*40), 22 - (i%2)*4);
		}
	}
	push();
	translate(k.x + (k.hurt > 0 ? 5*sin(k.hurt*2) : 0), y);
	noStroke();
	drawGlow(0, 0, 250, 190, 90, 220, 0.4);
	fill(k.hurt > 0 ? color(255,160,190) : color(156,70,184));
	ellipse(20, -60, 250, 250);
	ellipse(0, 20, 224, 150);
	fill(188,104,214);
	ellipse(60, -126, 54, 40);
	ellipse(104, -76, 34, 26);
	ellipse(18, -152, 28, 20);
	if(k.gone > 0) // asleep
	{
		stroke(60,20,80);
		strokeWeight(6);
		noFill();
		arc(-56, -10, 46, 28, 0, PI);
		arc(24, -10, 46, 28, 0, PI);
		arc(-16, 34, 40, 20, 0, PI);
		strokeWeight(1);
		noStroke();
	}
	else
	{
		fill(255,240,170);
		ellipse(-56, -10, 62, 58);
		ellipse(26, -10, 62, 58);
		fill(30,10,40);
		var look = constrain((sea.y - y)*0.04, -11, 11);
		ellipse(-66, -8 + look, 19, 34);
		ellipse(16, -8 + look, 19, 34);
		stroke(90,30,110);
		strokeWeight(9);
		line(-92, -52, -36, -34);
		line(60, -52, 6, -34);
		strokeWeight(1);
		noStroke();
		fill(70,16,60);
		arc(-16, 42, 76, 46, 0, PI);
		fill(255);
		for(var i=0; i<4; i++)
		{
			triangle(-46 + i*16, 42, -32 + i*16, 42, -39 + i*16, 55);
		}
	}
	pop();
	if(k.gone > 0)
	{
		drawTrapBubble(k.x + 10, y - 40, 370);
	}
	for(var i=0; i<sea.inks.length; i++)
	{
		var b = sea.inks[i];
		fill(24,12,44,130);
		ellipse(b.x - b.vx*5, b.y - b.vy*5, 28, 28);
		fill(30,14,54);
		ellipse(b.x, b.y, 42 + 3*sin(b.time*0.3), 38);
		fill(110,80,160);
		ellipse(b.x - 8, b.y - 8, 10, 8);
	}
}

function drawTentacle(x, from_y, to_y, thick)
{
	noStroke();
	var long = abs(to_y - from_y);
	var side = to_y < from_y ? -1 : 1;
	for(var d=0; d<long; d+=12)
	{
		var t = d/max(1, long);
		var bend = 20*sin(frameCount*0.06 + d*0.014 + x)*t;
		var size = thick*2*(1 - t*0.7);
		fill(140,58,170);
		ellipse(x + bend, from_y + side*d, size, 24);
		if(floor(d/12) % 2 == 0)
		{
			fill(255,176,206);
			ellipse(x + bend - size*0.22, from_y + side*d, size*0.26, 10);
		}
	}
}

function drawDolphinAndMines()
{
	noStroke();
	if(sea.x > RIDE_START - 700 && sea.x < RIDE_END + 700) // lines show the strong current
	{
		stroke(255,255,255,80);
		strokeWeight(3);
		for(var i=0; i<16; i++)
		{
			var x = -scrollPos + (((i*173 - frameCount*9) % 1200) + 1200) % 1200 - 90;
			var y = sea.camera_y + (i*97) % height;
			if(x > RIDE_START + 190 && x < RIDE_END - 60)
			{
				line(x, y, x + 74, y);
			}
		}
		strokeWeight(1);
		noStroke();
	}
	for(var i=0; i<sea.mines.length; i++)
	{
		var m = sea.mines[i];
		if(!isOnScreen(m.x, 90) || m.gone > 26)
		{
			continue;
		}
		var y = m.y + 10*sin(m.time*0.05);
		if(m.gone > 0)
		{
			fill(255,200,90, 255 - m.gone*9);
			ellipse(m.x, y, 60 + m.gone*7, 60 + m.gone*7);
			fill(255,255,255, 220 - m.gone*8);
			ellipse(m.x, y, 30 + m.gone*4, 30 + m.gone*4);
			continue;
		}
		stroke(70,76,96);
		strokeWeight(4);
		line(m.x, y + 34, m.x, y + 80);
		strokeWeight(1);
		noStroke();
		fill(52,56,76);
		for(var j=0; j<8; j++)
		{
			push();
			translate(m.x, y);
			rotate(j*PI/4 + 0.2);
			rect(-5, -46, 10, 16, 3);
			pop();
		}
		ellipse(m.x, y, 68, 68);
		fill(84,90,116);
		ellipse(m.x - 9, y - 10, 36, 32);
		fill(255,70,60, 150 + 100*sin(frameCount*0.15 + i));
		ellipse(m.x, y, 15, 15);
	}
	for(var i=0; i<sea.swords.length; i++)
	{
		var f = sea.swords[i];
		if(!f.isOn)
		{
			continue;
		}
		if(f.wait > 0) // the warning at the edge of the screen
		{
			fill(255,70,60, 150 + 100*sin(f.wait*0.4));
			triangle(width - scrollPos - 66, f.y, width - scrollPos - 22, f.y - 24, width - scrollPos - 22, f.y + 24);
			continue;
		}
		push();
		translate(f.x, f.y);
		fill(76,104,176);
		ellipse(20, 0, 116, 34);
		triangle(70, 0, 104, -28, 92, 0);
		triangle(70, 0, 104, 28, 92, 0);
		triangle(8, -14, 40, -14, 36, -38);
		fill(214,226,244);
		triangle(-34, -5, -34, 5, -100, 1);
		arc(20, 3, 106, 26, 0, PI);
		fill(255);
		ellipse(-16, -4, 10, 10);
		fill(0);
		ellipse(-18, -4, 5, 5);
		pop();
	}
	var d = sea.dolphin;
	if(!d.isDone || d.x > RIDE_END - 10)
	{
		if(d.isDone) // says goodbye and swims off
		{
			d.x += 5;
			d.y -= 1.5;
		}
		drawDolphin(d.x, d.y + (d.isRiding ? 0 : 7*sin(frameCount*0.05)), d.isRiding ? sea.vy*0.05 : 0);
	}
}

function drawDolphin(x, y, angle)
{
	if(!isOnScreen(x, 160))
	{
		return;
	}
	push();
	translate(x, y);
	rotate(angle);
	noStroke();
	var tail = 10*sin(frameCount*0.25);
	fill(92,150,206);
	triangle(-62, 2, -98, -14 + tail, -84, 8 + tail);
	triangle(-62, 2, -96, 24 + tail, -80, 6 + tail);
	quad(-70, -5, -30, -17, -30, 17, -70, 9);
	ellipse(6, 0, 124, 48);
	triangle(-16, -18, 12, -21, -20, -45);
	ellipse(66, 5, 38, 15);
	fill(222,238,250);
	arc(12, 5, 104, 34, 0, PI);
	fill(76,130,186);
	triangle(16, 12, 36, 11, 2, 38);
	stroke(50,84,130);
	noFill();
	arc(64, 6, 32, 9, 0.1, PI*0.9);
	noStroke();
	fill(20,30,60);
	ellipse(44, -5, 7, 8);
	fill(255);
	ellipse(45, -7, 3, 3);
	pop();
}

function drawBubbleShots()
{
	for(var i=0; i<sea.shots.length; i++)
	{
		drawTrapBubble(sea.shots[i].x, sea.shots[i].y, 27 + 3*sin(sea.shots[i].time*0.5));
	}
	noStroke();
	for(var i=0; i<sea.pops.length; i++)
	{
		var p = sea.pops[i];
		fill(220,248,255, 200 - p.time*3.6);
		ellipse(p.x + 4*sin(p.time*0.2), p.y, p.size, p.size);
	}
	for(var i=sea.hits.length-1; i>=0; i--)
	{
		var h = sea.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(60,0,10);
		strokeWeight(3);
		fill(255,120,120);
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			sea.hits.splice(i, 1);
		}
	}
}

// ------------------------------
// The player with a diving helmet
// ------------------------------
function drawDivingHelmet(x, y)
{
	push();
	translate(x, y);
	stroke(150,104,40);
	fill(224,170,74);
	rect(-13, 9, 26, 7, 3);
	fill(190,236,255,90);
	ellipse(0, 0, 37, 37);
	noFill();
	stroke(224,170,74);
	strokeWeight(4);
	ellipse(0, 0, 36, 36);
	strokeWeight(1);
	noStroke();
	fill(255,255,255,190);
	ellipse(-8, -8, 7, 10);
	pop();
}

function drawSwimmer()
{
	var fast = sqrt(sea.vx*sea.vx + sea.vy*sea.vy);
	var wanted = sea.dolphin.isRiding ? 0.5 : constrain(fast/3, 0, 1)*1.25; // leans into the water when moving
	if(abs(sea.vx) < 1 && abs(sea.vy) > 1.2 && !sea.dolphin.isRiding)
	{
		wanted = sea.vy < 0 ? 0.1 : 2.4; // straight up, or head down
	}
	else if(!sea.dolphin.isRiding)
	{
		wanted += constrain(sea.vy*0.13, -0.6, 0.6);
	}
	sea.angle += (wanted - sea.angle)*0.14;
	var kick = sin(frameCount*(fast > 1 ? 0.35 : 0.1));
	
	push();
	translate(sea.x, sea.y);
	scale(sea.facing, 1);
	rotate(sea.dead > 0 ? -1.5 + 0.1*sin(sea.dead*0.1) : sea.angle);
	stroke(50);
	// legs with flippers
	for(var i=-1; i<=1; i+=2)
	{
		push();
		translate(i*4, 14);
		rotate(sea.dolphin.isRiding ? -0.7 : i*kick*0.42);
		fill(64,64,64);
		rect(-3.5, 0, 7, 19);
		fill(40,190,200);
		quad(-4, 18, 5, 18, 14, 31, -5, 31);
		pop();
	}
	fill(224,196,70);// air tank
	rect(-19, -13, 10, 26, 5);
	fill(255,127,80);// body
	rect(-9, -13, 18, 28, 3);
	push();// back arm
	translate(-2, -7);
	rotate(sea.dead > 0 ? 2.4 : 0.5 - kick*0.5);
	fill(255,222,173);
	rect(-3, 0, 7, 21, 4);
	pop();
	push();// front arm, holds the blaster or the dolphin
	translate(5, -7);
	rotate(sea.dead > 0 ? -2.4 : (seaProgress.hasBlaster || sea.dolphin.isRiding ? -1.3 : -0.6 + kick*0.6));
	fill(255,222,173);
	rect(-3, 0, 7, 21, 4);
	pop();
	fill(255,222,173);// head
	ellipse(1, -25, 25, 25);
	noStroke();
	fill(40);
	if(sea.dead > 0)
	{
		stroke(40);
		line(3, -29, 9, -23);
		line(9, -29, 3, -23);
		noStroke();
	}
	else
	{
		ellipse(7, -26, 4, 5);
	}
	pop();
	
	// the helmet and the blaster stay the right way up
	var turn = sea.dead > 0 ? -1.5 : sea.angle;
	drawDivingHelmet(sea.x + sea.facing*(25*sin(turn) + cos(turn)), sea.y - 25*cos(turn) + sin(turn));
	if(seaProgress.hasBlaster && sea.dead == 0)
	{
		push();
		translate(sea.x + sea.facing*(12 + 14*cos(turn - 0.2)), sea.y + 2 + 9*sin(turn - 0.4));
		if(aim.isOn)
		{
			rotate(atan2(aim.y, aim.x));
			fill(255,255,255,150);
			for(var i=0; i<9; i++) // dots show where the bubbles go
			{
				ellipse(48 + i*26 + (frameCount*1.5) % 26, 0, 6 - i*0.4, 6 - i*0.4);
			}
			scale(0.8, aim.x < 0 ? -0.8 : 0.8);
		}
		else
		{
			scale(sea.facing*0.8, 0.8);
		}
		drawBlaster();
		pop();
	}
}

function drawDarkness() // the ship and the cave are dark, the helmet has a light.
{
	var wanted = isInShip(sea.x, sea.y) ? 0.86 : (isInCave() ? 0.7 : (sea.x > 1850 && sea.x < 3300 ? 0.42*constrain(sea.y/900, 0, 1) : 0));
	if(isFlying)
	{
		wanted *= 0.4;
	}
	sea.dark += (wanted - sea.dark)*0.05;
	if(sea.dark < 0.02)
	{
		return;
	}
	var g = drawingContext.createRadialGradient(sea.x + sea.facing*40, sea.y, 70, sea.x + sea.facing*40, sea.y, 360);
	g.addColorStop(0, 'rgba(4,12,34,0)');
	g.addColorStop(1, 'rgba(4,12,34,' + sea.dark + ')');
	drawingContext.save();
	drawingContext.fillStyle = g;
	drawingContext.fillRect(-scrollPos - 10, sea.camera_y - 10, width + 20, height + 20);
	drawingContext.restore();
}

function drawSeaHints()
{
	if(gameState != 'playing')
	{
		return;
	}
	var x = sea.x;
	if(sea.dead > 0)
	{
		drawSeaHint(x, sea.y - 66, sea.why);
	}
	else if(sea.air < 30 && !isFlying)
	{
		drawSeaHint(x, sea.y - 66, "Find air bubbles!");
	}
	else if(isInKelp() && sea.x > 1850 && sea.x < 3300)
	{
		drawSeaHint(x, sea.y - 66, "Hidden from the sharks");
	}
	if(x < 560 && !checkpoint.isReached)
	{
		drawSeaHint(sea.x, sea.y - 80, "Swim with the arrows! Space or Dash is a quick burst");
	}
	else if(!seaProgress.hasBlaster && abs(x - sea.clam.x) < 380)
	{
		drawSeaHint(sea.clam.x, seaFloor(sea.clam.x) - 140, "What's in the clam?");
	}
	if(!seaProgress.pufferGone && x > 1330 && x < 1700)
	{
		drawSeaHint(1590, 520, seaProgress.hasBlaster ? "Shoot bubbles to float him away!" : "He won't move. Look in the big clam first");
	}
	if(!sea.dolphin.isDone && !sea.dolphin.isRiding && abs(x - RIDE_START) < 330)
	{
		drawSeaHint(RIDE_START - 20, 470, seaProgress.pearls[0] && seaProgress.pearls[1] ? "Hop on the dolphin! Steer up and down"
			: "The dolphin wants pearls 1 and 2 first");
	}
	if(!seaProgress.isGateOpen && x > PALACE_X - 420 && x < PALACE_X)
	{
		drawSeaHint(PALACE_X - 90, 410, countPearls() == 3 ? "The gate is opening!" : "Bring all 3 pearls");
	}
	if(isFightingKraken() && sea.kraken.time < 200)
	{
		drawSeaHint(9500, sea.camera_y + 240, "Aim at the kraken! Watch the sand for his arms");
	}
}

function drawSeaHint(x, y, words) // stays below the coins and the objective.
{
	drawHint(x, max(y, sea.camera_y + 125), words);
}

function drawSeaBar(y, value, isAir)
{
	noStroke();
	fill(10,26,60,200);
	rect(752, y, 232, 26, 13);
	if(isAir)
	{
		fill(190,240,255);
		ellipse(770, y + 14, 16, 16);
		ellipse(779, y + 7, 7, 7);
		fill(255);
		ellipse(767, y + 11, 5, 5);
	}
	else
	{
		fill(232,60,74);
		ellipse(766, y + 10, 10, 10);
		ellipse(774, y + 10, 10, 10);
		triangle(761.5, y + 12, 778.5, y + 12, 770, y + 22);
	}
	fill(60,76,120);
	rect(788, y + 7, 186, 12, 6);
	if(value < 30)
	{
		fill(255, 80 + 50*sin(frameCount*0.2), 70);
	}
	else
	{
		fill(isAir ? color(96,206,250) : color(92,214,120));
	}
	if(value > 0)
	{
		rect(788, y + 7, max(12, 186*value/100), 12, 6);
	}
}

function drawSeaItems() // coins, bars and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, sea.energy, false);
	drawSeaBar(98, sea.air, true);
	if(seaProgress.hasBlaster)
	{
		push();
		translate(42, 88);
		scale(1.05);
		drawBlaster();
		pop();
	}
	fill(10,26,60,190);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	text(seaProgress.krakenBeaten ? "Objective complete!" : "Objective: open the palace gate", 200, 32);
	text(seaProgress.krakenBeaten ? "Swim to the flag" : (seaProgress.isGateOpen ? "Beat the kraken" : "Magic pearls"), 200, 57);
	for(var i=0; i<3; i++)
	{
		if(seaProgress.pearls[i])
		{
			push();
			translate(404 + i*28, 52);
			scale(0.55);
			drawPearl(0, 0, i);
			pop();
		}
		else
		{
			noStroke();
			fill(255,255,255,50);
			ellipse(404 + i*28, 52, 18, 18);
		}
	}
	if(isFightingKraken()) // how strong the kraken still is
	{
		fill(10,26,60,200);
		rect(312, 528, 400, 28, 14);
		fill(190,90,220);
		rect(318, 534, max(16, 388*sea.kraken.lives/KRAKEN_LIVES), 16, 8);
		fill(255);
		textAlign(CENTER);
		text("Kraken", 512, 548);
	}
	if(sea.message > 0)
	{
		textAlign(CENTER);
		fill(10,26,60,225);
		rect(width/2 - 290, 150, 580, 54, 14);
		fill(170,240,255);
		textSize(23);
		text(sea.words, width/2, 185);
	}
	pop();
}
