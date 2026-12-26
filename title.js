// ------------------------------------------------------------
// THE TITLE SCREEN, and the colour of the page around the game
// ------------------------------------------------------------
var isTitle = true; // until the player starts

// the page takes the colour of the level. The first one is for the title screen
var PAGE_COLORS = ['#13264d', '#2c7a3f', '#2d5583', '#7c2a18', '#0c6680', '#262b45', '#a4552a', '#76591f', '#101a3c', '#1b6b6f', '#a87430'];

var LEVEL_NAMES = ["Skybound Meadows", "Winter's Veil", "The Burning Core", "Abyssal Depths", "The Haunted Citadel", "Outlaw Express", "The Lost Hour", "Beyond the Stars", "Reality.exe", "Sands of Eternity"];
var nameTime = 0; // how long the name of the level is still on the screen

// the ten worlds that fly around the player: colour, and the colour of the land on it
var TITLE_WORLDS = [[[92,190,90], [52,128,62]], [[225,240,255], [150,195,235]], [[224,82,40], [255,186,60]], [[40,165,200], [130,225,225]], [[92,98,140], [240,214,120]],
					[[222,136,70], [150,78,40]], [[214,172,84], [128,92,40]], [[70,96,190], [190,205,255]], [[60,205,190], [255,110,170]], [[238,200,120], [196,142,66]]];

function getPageColor()
{
	return PAGE_COLORS[isTitle || isMapOpen ? 0 : level];
}

function startFromTitle() // a new player starts at once, others choose on the map
{
	if(unlockedLevel > 1)
	{
		openMap(0);
	}
	else
	{
		goToLevel(1);
	}
	playSound('powerup', 0.3);
}

function drawTitleWorld(i, angle)
{
	var near = sin(angle); // -1 is far away, 1 is in front
	var size = 40 + near*13;
	var x = width/2 + cos(angle)*370;
	var y = 408 + near*62;
	var w = TITLE_WORLDS[i];
	var dark = 0.72 + 0.28*(near + 1)/2;
	noStroke();
	fill(w[0][0], w[0][1], w[0][2], 40);
	ellipse(x, y, size*1.5, size*1.5);
	fill(w[0][0]*dark, w[0][1]*dark, w[0][2]*dark);
	ellipse(x, y, size, size);
	fill(w[1][0]*dark, w[1][1]*dark, w[1][2]*dark);
	ellipse(x - size*0.14, y - size*0.12, size*0.44, size*0.24);
	ellipse(x + size*0.18, y + size*0.17, size*0.36, size*0.2);
	fill(255,255,255,70);
	ellipse(x - size*0.2, y - size*0.27, size*0.24, size*0.14);
}

function drawTitleWord(word, x, y, front, glow)
{
	var c = drawingContext;
	c.save();
	c.font = '900 96px "Trebuchet MS", Verdana, sans-serif';
	c.textAlign = 'left';
	c.lineJoin = 'round';
	c.shadowColor = glow;
	c.shadowBlur = 26 + 8*sin(frameCount*0.04);
	c.lineWidth = 12;
	c.strokeStyle = 'rgb(16,26,60)';
	c.strokeText(word, x, y);
	c.fillStyle = front;
	c.fillText(word, x, y);
	c.restore();
}

function drawTitle()
{
	var f = frameCount;
	var c = drawingContext;
	push();
	var sky = c.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, 'rgb(9,16,44)');
	sky.addColorStop(0.65, 'rgb(28,58,116)');
	sky.addColorStop(1, 'rgb(62,128,164)');
	noStroke();
	c.fillStyle = sky;
	c.fillRect(0, 0, width, height);
	for(var i=0; i<90; i++) // stars
	{
		fill(255,255,255,120 + 110*sin(f*0.03 + i*1.7));
		ellipse((i*137 + 40) % width, (i*83 + 15) % 400, 1.5 + i % 3, 1.5 + i % 3);
	}

	for(var i=0; i<10; i++) // the worlds behind the player
	{
		var angle = f*0.006 + i*TWO_PI/10;
		if(sin(angle) < 0)
		{
			drawTitleWorld(i, angle);
		}
	}
	fill(24,70,60); // the hill
	ellipse(width/2, height + 150, 900, 420);
	fill(40,112,72);
	ellipse(width/2, height + 166, 900, 420);

	// the human turns into the soul and back
	var turn = f % 360;
	var chosen = isSoul;
	isSoul = turn >= 180;
	if(turn % 180 == 0)
	{
		changeTime = 26;
	}
	push();
	translate(width/2, height - 48);
	scale(1.7);
	var sway = 0.1*sin(f*0.05);
	drawSoul(0, 0, {arms:[0.25 + sway, -0.25 - sway], legs:[-0.08, 0.08], world:f*0.4});
	drawChange(0, 0);
	pop();
	isSoul = chosen;

	for(var i=0; i<10; i++) // the worlds in front
	{
		var angle = f*0.006 + i*TWO_PI/10;
		if(sin(angle) >= 0)
		{
			drawTitleWorld(i, angle);
		}
	}

	c.save(); // the name of the game, in the middle whatever the font is
	c.font = '900 96px "Trebuchet MS", Verdana, sans-serif';
	var soul = c.measureText('SOUL').width;
	var bound = c.measureText('BOUND').width;
	c.restore();
	var left = (width - soul - bound)/2;
	drawTitleWord('SOUL', left, 168, 'rgb(255,255,255)', 'rgba(130,185,255,0.95)');
	drawTitleWord('BOUND', left + soul, 168, 'rgb(255,150,104)', 'rgba(255,150,104,0.55)');
	c.save();
	c.textAlign = 'center';
	c.font = 'italic 600 27px "Trebuchet MS", Verdana, sans-serif';
	c.fillStyle = 'rgb(214,232,255)';
	c.fillText('One soul. Ten worlds.', width/2, 220);
	c.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
	c.globalAlpha = 0.72 + 0.28*sin(f*0.08);
	c.fillStyle = 'rgb(255,255,255)';
	c.fillText(isTouchScreen() ? 'Tap here to play' : 'Press Space or click to play', width/2, 272);
	c.restore();
	pop();
}

function drawLevelName() // the name of the level, for a moment after entering it
{
	if(nameTime <= 0 || gameState != 'playing')
	{
		return;
	}
	nameTime -= 1;
	var c = drawingContext;
	var see = min(1, nameTime/35, (170 - nameTime)/18);
	push();
	c.save();
	c.globalAlpha = see;
	var band = c.createLinearGradient(0, 0, width, 0);
	band.addColorStop(0, 'rgba(8,14,34,0)');
	band.addColorStop(0.5, 'rgba(8,14,34,0.72)');
	band.addColorStop(1, 'rgba(8,14,34,0)');
	c.fillStyle = band;
	c.fillRect(0, 118, width, 122);
	c.textAlign = 'center';
	c.lineJoin = 'round';
	c.fillStyle = 'rgb(255,176,132)';
	c.font = '700 21px "Trebuchet MS", Verdana, sans-serif';
	c.fillText('LEVEL ' + level, width/2, 152);
	c.font = '900 56px "Trebuchet MS", Verdana, sans-serif';
	c.shadowColor = 'rgba(130,185,255,0.8)';
	c.shadowBlur = 18;
	c.fillStyle = 'rgb(255,255,255)';
	c.fillText(LEVEL_NAMES[level - 1].toUpperCase(), width/2, 212);
	c.restore();
	pop();
}
