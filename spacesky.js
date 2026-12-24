// ------------------------------------------------------------
// THE SKY OF SPACE in level 8, and the holographic screens.
// Everything here is far away and only for looks.
// ------------------------------------------------------------
var HOLOGRAMS = [{x:330, y:760, kind:0}, {x:830, y:720, kind:4}, {x:1720, y:750, kind:1}, {x:2400, y:740, kind:2}, {x:3800, y:700, kind:3}, {x:4700, y:700, kind:0},
				 {x:5480, y:690, kind:4}, {x:6400, y:700, kind:1}, {x:10760, y:790, kind:2}, {x:11290, y:780, kind:3}, {x:11780, y:790, kind:0}, {x:12240, y:790, kind:1},
				 {x:12640, y:780, kind:4}, {x:14640, y:760, kind:2}];

function drawSpaceSky()
{
	var f = frameCount;
	noStroke();
	drawConstellations();
	
	// a belt of asteroids
	for(var i=0; i<16; i++)
	{
		var size = 7 + (i*5) % 16;
		var x = ((i*83 + f*(0.25 + size*0.012) + scrollPos*0.06) % 1140 + 1140) % 1140 - 50;
		var y = 250 + 60*sin(x*0.004 + 1) + (i*37) % 60;
		push();
		translate(x, y);
		rotate(f*0.01*(i % 2 ? 1 : -1) + i);
		fill(84,80,112);
		beginShape();
		for(var j=0; j<7; j++)
		{
			var r = size*(0.8 + 0.3*sin(i*3 + j*2));
			vertex(r*cos(j*0.9), r*sin(j*0.9));
		}
		endShape(CLOSE);
		fill(62,58,88);
		ellipse(size*0.2, -size*0.1, size*0.5, size*0.4);
		pop();
	}
	
	// a comet with a long tail
	var t = f % 900;
	if(t < 620)
	{
		drawComet(1120 - t*2.1, 40 + t*0.42, 1);
	}
	t = (f + 520) % 1300;
	if(t < 700)
	{
		drawComet(-90 + t*1.8, 330 - t*0.28, 0.6);
	}
	
	// a meteor shower, every 20 seconds
	t = f % 1200;
	if(t > 500 && t < 860)
	{
		for(var i=0; i<16; i++)
		{
			var k = (t*11 + i*137) % 1100;
			var see = min(1, (t - 500)/60, (860 - t)/60)*(1 - k/1100);
			stroke(255,220 - (i % 3)*30,170,230*see);
			strokeWeight(1 + i % 3);
			var x = 1180 - (i*91) % 900 - k*0.75;
			line(x, k*0.55 - 60, x + 46 + i % 3*14, k*0.55 - 94 - i % 3*10);
		}
		noStroke();
	}
	
	// a star that suddenly shines
	t = f % 760;
	if(t < 120)
	{
		var sx = 120 + floor(f/760)*271 % 800;
		var sy = 60 + floor(f/760)*97 % 200;
		var big = sin(PI*t/120);
		drawGlow(sx, sy, 10 + 70*big, 200, 230, 255, 0.7*big);
		stroke(255,255,255,220*big);
		strokeWeight(2);
		line(sx - 44*big, sy, sx + 44*big, sy);
		line(sx, sy - 44*big, sx, sy + 44*big);
		noStroke();
	}
	
	// ships and a satellite
	for(var i=0; i<4; i++)
	{
		var x = (f*2.2 + 1500 - (i % 3)*54) % 2400 - 300;
		var y = 120 + abs(1 - i)*20 + 8*sin(f*0.02);
		fill(150,220,255,140);
		triangle(x - 34 - 6*sin(f*0.8), y, x - 12, y - 3, x - 12, y + 3);
		fill(190,198,226);
		triangle(x + 12, y, x - 13, y - 7, x - 13, y + 7);
	}
	push();
	translate(1080 - (f*0.5) % 1250, 480 + 20*sin(f*0.01));
	rotate(0.4 + f*0.004);
	fill(74,120,200);
	rect(-36, -7, 24, 14);
	rect(12, -7, 24, 14);
	fill(210,214,230);
	rect(-9, -9, 18, 18, 3);
	fill(f % 50 < 12 ? color(255,90,90) : color(110,40,50));
	ellipse(0, -13, 5, 5);
	pop();
	
}

function drawComet(x, y, size)
{
	var c = drawingContext;
	var isLeftward = size == 1;
	var dx = isLeftward ? 190 : -210;
	var dy = isLeftward ? -38 : 33;
	var g = c.createLinearGradient(x, y, x + dx*size, y + dy*size);
	g.addColorStop(0, 'rgba(180,240,255,0.85)');
	g.addColorStop(1, 'rgba(90,120,255,0)');
	c.save();
	c.fillStyle = g;
	c.beginPath();
	c.moveTo(x, y - 9*size);
	c.lineTo(x + dx*size, y + dy*size - 4);
	c.lineTo(x + dx*size, y + dy*size + 12);
	c.lineTo(x, y + 9*size);
	c.fill();
	c.restore();
	drawGlow(x, y, 34*size, 200, 246, 255, 0.9);
	noStroke();
	fill(255);
	ellipse(x, y, 15*size, 15*size);
}

// ------------------------------
// Pictures made of stars. Every list is one line from star to star.
// {y, lines, stars} stars are single ones without a line, for the eyes
// ------------------------------
var CONSTELLATIONS = [
	{y:400, isSwimming:true, lines:[[[-120,0],[-80,-34],[-20,-44],[40,-30],[84,-4],[120,-34],[130,20],[84,-4],[30,22],[-30,34],[-80,26],[-120,0]]], stars:[[-86,-8]]}, // the whale
	{y:170, lines:[[[-100,-30],[-60,-42],[-28,-20],[10,-8],[16,36],[76,40],[88,-6],[10,-8]]], stars:[]}, // the big spoon
	{y:330, lines:[[[0,-76],[24,-40],[24,24],[0,40],[-24,24],[-24,-40],[0,-76]], [[24,10],[50,46],[14,34]], [[-24,10],[-50,46],[-14,34]], [[-8,48],[0,76],[8,48]]], stars:[[0,-18]]}, // the rocket
	{y:200, lines:[[[-96,10],[-44,-14],[0,0],[44,-26],[96,-22]], [[0,-74],[0,0],[6,46],[-6,84]]], stars:[]}, // the swan
	{y:420, lines:[[[0,44],[-58,-10],[-50,-44],[-22,-50],[0,-24],[22,-50],[50,-44],[58,-10],[0,44]]], stars:[]}, // the heart
	{y:160, lines:[[[-70,34],[-80,-34],[-38,0],[0,-50],[38,0],[80,-34],[70,34],[-70,34]]], stars:[[0,14]]}, // the crown
	{y:340, lines:[[[110,-50],[84,-20],[92,14],[56,36],[14,22],[-20,-6],[-60,-14],[-92,-40]], [[-60,-14],[-98,8]], [[-20,-6],[-30,28]], [[14,22],[0,52]]], stars:[]}, // the scorpion
	{y:210, lines:[[[-44,-62],[-30,-20],[-50,16],[0,50],[50,16],[30,-20],[44,-62],[14,-36],[-14,-36],[-44,-62]], [[-10,24],[0,32],[10,24]]], stars:[[-18,0],[18,0]]}, // the cat
	{y:410, lines:[[[-112,20],[-80,-12],[-44,14],[-8,-18],[30,12],[66,-22],[104,-10],[116,-34],[92,-46],[66,-22]], [[-8,-18],[-26,-66],[30,-44],[30,12]]], stars:[[100,-30]]}, // the dragon
	{y:180, lines:[[[0,-60],[14,-18],[58,-18],[22,8],[36,50],[0,24],[-36,50],[-22,8],[-58,-18],[-14,-18],[0,-60]]], stars:[]} // the big star
];

function drawConstellations() // they drift past slowly, about three at a time
{
	var f = frameCount;
	var far = CONSTELLATIONS.length*330;
	// on the moon the low ones move up, or the hills would hide them
	var up = space.x < 9000 ? map(space.x, PLANETS_FROM, PLANETS_FROM + 900, 1, 0, true) : map(space.x, STATION_TO - 1500, STATION_TO - 600, 0, 1, true);
	for(var i=0; i<CONSTELLATIONS.length; i++)
	{
		var k = CONSTELLATIONS[i];
		var x = ((i*330 + 260 + f*0.18 + scrollPos*0.04) % far + far) % far - 200;
		if(x > width + 160)
		{
			continue;
		}
		var y = k.y - (k.y > 300 ? up*(k.y - 215) : 0) + 10*sin(f*0.01 + i);
		var glow = 0.75 + 0.25*sin(f*0.025 + i*1.9);
		for(var j=0; j<k.lines.length; j++)
		{
			for(var n=0; n<k.lines[j].length; n++)
			{
				var a = moveStar(k, k.lines[j][n]);
				if(n > 0)
				{
					var b = moveStar(k, k.lines[j][n-1]);
					stroke(150,200,255,105*glow);
					strokeWeight(1.5);
					line(x + b[0], y + b[1], x + a[0], y + a[1]);
				}
				drawSkyStar(x + a[0], y + a[1], 4.5 + 1.8*sin(f*0.06 + n*2 + i), glow);
			}
		}
		for(var n=0; n<k.stars.length; n++)
		{
			drawSkyStar(x + k.stars[n][0], y + k.stars[n][1], 4, glow);
		}
	}
	noStroke();
}

function moveStar(k, star) // the tail of the whale swings
{
	return k.isSwimming ? [star[0], star[1] + (star[0] + 120)*0.06*sin(frameCount*0.04)] : star;
}

function drawSkyStar(x, y, size, glow)
{
	noStroke();
	fill(150,200,255,45*glow);
	ellipse(x, y, size*2.8, size*2.8);
	fill(226,240,255,230*glow);
	ellipse(x, y, size, size);
}

// ------------------------------
// Holographic screens
// ------------------------------
function drawHolograms()
{
	for(var i=0; i<HOLOGRAMS.length; i++)
	{
		if(isInView(HOLOGRAMS[i].x, 160))
		{
			drawHologram(HOLOGRAMS[i].x, HOLOGRAMS[i].y + 5*sin(frameCount*0.03 + i), (HOLOGRAMS[i].kind + floor((frameCount + i*90)/420)) % 5, i);
		}
	}
}

function drawHologram(x, y, kind, number) // 180 wide and 110 high, x, y is the middle
{
	var f = frameCount;
	var c = kind == 4 ? [255,130,110] : (kind == 2 ? [140,255,170] : [110,225,255]);
	var see = (f + number*31) % 190 < 5 ? 0.35 : 1; // it flickers
	var ctx = drawingContext;
	push();
	noStroke();
	fill(70,76,110); // the projector
	rect(x - 18, MOON_Y - 10, 36, 10, 4);
	fill(c[0], c[1], c[2], 34*see);
	quad(x - 6, MOON_Y - 10, x + 6, MOON_Y - 10, x + 80, y + 55, x - 80, y + 55);
	ctx.save();
	ctx.globalAlpha = see;
	translate(x, y);
	fill(c[0]*0.2, c[1]*0.2, c[2]*0.3, 150);
	stroke(c[0], c[1], c[2], 220);
	strokeWeight(2);
	rect(-90, -55, 180, 110, 8);
	ctx.beginPath();
	ctx.rect(-88, -53, 176, 106);
	ctx.clip();
	noFill();
	textFont("Courier New");
	textSize(13);
	if(kind == 0) // a planet that turns
	{
		ellipse(-34, 0, 74, 74);
		for(var i=0; i<4; i++)
		{
			ellipse(-34, 0, 74*abs(cos(f*0.015 + i*PI/4)), 74);
		}
		line(-71, 0, 3, 0);
		noStroke();
		fill(c[0], c[1], c[2]);
		text("SECTOR " + (7 + number), 16, -26);
		text("LIFE: YES", 16, -6);
		text("FRIENDS", 16, 14);
		rect(16, 24, 30 + 24*sin(f*0.03), 7);
	}
	else if(kind == 1) // a map of the stars with a route
	{
		for(var i=0; i<7; i++)
		{
			var sx = -72 + i*24;
			var sy = 28*sin(i*2.1 + number);
			if(i > 0)
			{
				line(sx - 24, 28*sin((i-1)*2.1 + number), sx, sy);
			}
			ellipse(sx, sy, 9, 9);
		}
		var k = f*0.02 % 6;
		var from = floor(k);
		var part = k - from;
		var ry = lerp(28*sin(from*2.1 + number), 28*sin((from + 1)*2.1 + number), part);
		fill(255,240,150);
		noStroke();
		ellipse(-72 + k*24, ry, 9, 9);
		fill(c[0], c[1], c[2]);
		text("STAR MAP", -80, -38);
	}
	else if(kind == 2) // an alien says hello
	{
		translate(-40, 12);
		drawOneAlien(1.5, true, number);
		noStroke();
		fill(c[0], c[1], c[2]);
		text(["HELLO!", "BLIP BLOP", "WELCOME", "ZORP?"][floor(f/80 + number) % 4], 48, -18);
		for(var i=0; i<6; i++)
		{
			rect(48 + i*11, 18, 7, -6 - 14*abs(sin(f*0.12 + i)));
		}
	}
	else if(kind == 3) // the music of the stars
	{
		beginShape();
		for(var i=-84; i<=84; i+=6)
		{
			vertex(i, 6 + 26*sin(i*0.09 + f*0.1)*cos(i*0.03 + f*0.03));
		}
		endShape();
		noStroke();
		fill(c[0], c[1], c[2]);
		text("SIGNAL FOUND", -80, -38);
	}
	else // a warning
	{
		strokeWeight(4);
		if(f % 40 < 26)
		{
			triangle(-52, 28, -20, -28, 12, 28);
			line(-20, -8, -20, 10);
			line(-20, 19, -20, 20);
		}
		noStroke();
		fill(c[0], c[1], c[2]);
		text("METEORS", 22, -10);
		text("LOOK UP!", 22, 12);
	}
	ctx.restore();
	noStroke();
	fill(255,255,255,16*see);
	for(var i=0; i<11; i++) // lines that move down
	{
		rect(-90, -55 + (i*10 + f*0.5) % 108, 180, 2);
	}
	pop();
}
