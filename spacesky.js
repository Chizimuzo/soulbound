// ------------------------------------------------------------
// THE SKY OF SPACE in level 8, and the holographic screens.
// Everything here is far away and only for looks.
// ------------------------------------------------------------
var galaxyPicture; // drawn once, then only turned
var HOLOGRAMS = [{x:330, y:760, kind:0}, {x:830, y:720, kind:4}, {x:1720, y:750, kind:1}, {x:2400, y:740, kind:2}, {x:3800, y:700, kind:3}, {x:4700, y:700, kind:0},
				 {x:5480, y:690, kind:4}, {x:6400, y:700, kind:1}, {x:10760, y:790, kind:2}, {x:11290, y:780, kind:3}, {x:11780, y:790, kind:0}, {x:12240, y:790, kind:1},
				 {x:12640, y:780, kind:4}, {x:14640, y:760, kind:2}];

function makeGalaxy()
{
	galaxyPicture = createGraphics(420, 420);
	var g = galaxyPicture;
	g.noStroke();
	for(var i=0; i<900; i++)
	{
		var t = i/900;
		var turn = t*9 + (i % 2)*PI + 0.5*sin(i*12.9);
		var away = 14 + t*180 + 14*sin(i*7.7);
		var c = [[255,226,190], [190,160,255], [130,190,255]][floor(t*2.99)];
		g.fill(c[0], c[1], c[2], 190 - t*130);
		var size = 1 + 2.6*abs(sin(i*3.3));
		g.ellipse(210 + away*cos(turn), 210 + away*sin(turn), size, size);
	}
	for(var i=9; i>0; i--)
	{
		g.fill(255,236,214,26);
		g.ellipse(210, 210, i*10, i*10);
	}
}

function drawSpaceSky()
{
	if(!galaxyPicture)
	{
		makeGalaxy();
	}
	var f = frameCount;
	push();
	translate(170 + scrollPos*0.004 % 100, 140);
	scale(1, 0.55);
	rotate(f*0.0012);
	image(galaxyPicture, -210, -210);
	pop();
	noStroke();
	
	// a giant planet with a ring and its moon
	var px = ((560 + scrollPos*0.03) % 1700 + 1700) % 1700 - 300;
	var turn = f*0.008;
	push();
	translate(px, 330);
	if(sin(turn) < 0)
	{
		fill(214,206,190);
		ellipse(120*cos(turn), 26*sin(turn), 17, 17);
	}
	rotate(-0.3);
	noFill();
	stroke(230,190,150,120);
	strokeWeight(7);
	arc(0, 0, 176, 44, PI, TWO_PI);
	noStroke();
	fill(196,120,110);
	ellipse(0, 0, 96, 96);
	fill(226,160,130);
	ellipse(0, -16, 88, 14);
	ellipse(0, 12, 94, 12);
	fill(150,80,96,130);
	arc(0, 0, 96, 96, -0.4, PI - 0.9);
	noFill();
	stroke(240,206,166,210);
	strokeWeight(7);
	arc(0, 0, 176, 44, 0, PI);
	noStroke();
	rotate(0.3);
	if(sin(turn) >= 0)
	{
		fill(214,206,190);
		ellipse(120*cos(turn), 26*sin(turn), 17, 17);
	}
	pop();
	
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
	
	// a whale made of stars swims by
	drawStarWhale(((f*0.35 + scrollPos*0.02) % 1900 + 1900) % 1900 - 400, 420 + 26*sin(f*0.012));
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

var STAR_WHALE = [[0,0], [40,-34], [100,-44], [160,-30], [204,-4], [240,-34], [250,20], [204,-4], [150,22], [90,34], [40,26], [0,0]];
function drawStarWhale(x, y)
{
	stroke(150,200,255,70);
	strokeWeight(1);
	for(var i=1; i<STAR_WHALE.length; i++)
	{
		var a = STAR_WHALE[i-1];
		var b = STAR_WHALE[i];
		line(x - a[0], y + a[1] + a[0]*0.05*sin(frameCount*0.04), x - b[0], y + b[1] + b[0]*0.05*sin(frameCount*0.04));
	}
	noStroke();
	fill(210,232,255,190);
	for(var i=1; i<STAR_WHALE.length; i++)
	{
		var a = STAR_WHALE[i];
		var size = 4 + 2*sin(frameCount*0.06 + i);
		ellipse(x - a[0], y + a[1] + a[0]*0.05*sin(frameCount*0.04), size, size);
	}
	ellipse(x - 34, y - 8, 4, 4);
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
