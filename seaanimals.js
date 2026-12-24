// ------------------------------------------------------------
// SEA ANIMALS of level 4. They are only for looks and never hurt the player.
// {kind, x, y, far} far makes them paler and slower, as if they swim behind.
// ------------------------------------------------------------
var SEA_ANIMALS = [
	{kind:'turtle', x:900, y:420}, {kind:'ray', x:1900, y:300}, {kind:'seahorse', x:2500, y:820}, {kind:'octopus', x:3450, y:940},
	{kind:'whale', x:5500, y:380, far:1}, {kind:'whale', x:7700, y:470, far:1},
	{kind:'turtle', x:5150, y:330}, {kind:'jelly', x:5330, y:700}, {kind:'seahorse', x:5420, y:930}, {kind:'clown', x:5560, y:1010}, {kind:'ray', x:5720, y:260},
	{kind:'jelly', x:5890, y:420}, {kind:'octopus', x:6010, y:985}, {kind:'turtle', x:6200, y:560}, {kind:'squid', x:6330, y:330}, {kind:'angel', x:6420, y:800},
	{kind:'seahorse', x:6560, y:900}, {kind:'jelly', x:6650, y:260}, {kind:'clown', x:6760, y:1010}, {kind:'ray', x:6880, y:640}, {kind:'sunfish', x:7060, y:300},
	{kind:'squid', x:7200, y:760}, {kind:'turtle', x:7330, y:430}, {kind:'octopus', x:7440, y:985}, {kind:'angel', x:7540, y:640}, {kind:'jelly', x:7680, y:860},
	{kind:'ray', x:7830, y:330}, {kind:'seahorse', x:7960, y:900}, {kind:'clown', x:8080, y:1010}, {kind:'turtle', x:8200, y:660}, {kind:'jelly', x:8330, y:330},
	{kind:'angel', x:8450, y:820}, {kind:'sunfish', x:8600, y:500}
];
var SEA_CRABS = [1250, 2900, 5260, 5830, 6280, 6990, 7280, 7790, 8390]; // they walk on the sand
var SEA_COLOURS = [[255,150,90], [255,110,150], [170,130,255], [110,220,230], [255,214,90]];

function drawSeaAnimals()
{
	var c = drawingContext;
	noStroke();
	for(var i=0; i<SEA_ANIMALS.length; i++)
	{
		var a = SEA_ANIMALS[i];
		var time = frameCount*0.01 + i*1.7;
		var wide = a.far ? 420 : (a.kind == 'turtle' || a.kind == 'ray' || a.kind == 'squid' ? 170 : 60);
		var pace = a.far ? 0.25 : 0.55;
		if(a.kind == 'octopus' || a.kind == 'clown' || a.kind == 'seahorse')
		{
			wide = 14;
		}
		var x = a.x + wide*sin(time*pace);
		var y = a.y + (a.far ? 40 : 22)*sin(time*1.3);
		if(!isOnScreen(x, a.far ? 340 : 110))
		{
			continue;
		}
		var side = cos(time*pace) > 0 ? 1 : -1;
		c.save();
		c.globalAlpha = a.far ? 0.42 : 0.85; // the water makes them a little pale
		push();
		translate(x, y);
		var colour = SEA_COLOURS[i % SEA_COLOURS.length];
		if(a.kind == 'whale') { scale(side, 1); drawWhale(time); }
		else if(a.kind == 'turtle') { scale(side, 1); rotate(0.1*sin(time*2)); drawTurtle(time); }
		else if(a.kind == 'ray') { scale(side, 1); drawRay(time); }
		else if(a.kind == 'jelly') { drawPrettyJelly(time, colour); }
		else if(a.kind == 'seahorse') { scale(i % 2 ? 1 : -1, 1); drawSeahorse(time, colour); }
		else if(a.kind == 'octopus') { drawOctopus(time, colour); }
		else if(a.kind == 'clown') { drawClownfishHome(time); }
		else if(a.kind == 'squid') { scale(side, 1); drawSquid(time, colour); }
		else if(a.kind == 'angel') { drawAngelfish(time, side); }
		else { scale(side, 1); drawSunfish(time); }
		pop();
		c.restore();
	}
	drawSardines();
	for(var i=0; i<SEA_CRABS.length; i++)
	{
		var x = SEA_CRABS[i] + 60*sin(frameCount*0.008 + i*2);
		if(isOnScreen(x, 50))
		{
			drawCrab(x, seaFloor(x) + 4, SEA_COLOURS[i % 2]);
		}
	}
}

function drawSardines() // a big silver cloud of fish that turns together
{
	for(var k=0; k<3; k++)
	{
		var mx = [5950, 7000, 8120][k] + 260*sin(frameCount*0.005 + k*2);
		var my = [760, 480, 560][k] + 60*sin(frameCount*0.008 + k);
		if(!isOnScreen(mx, 260))
		{
			continue;
		}
		var side = cos(frameCount*0.005 + k*2) > 0 ? 1 : -1;
		for(var j=0; j<46; j++)
		{
			var turn = j*2.4 + frameCount*0.012;
			var away = 18*sqrt(j);
			var x = mx + away*1.5*cos(turn);
			var y = my + away*0.62*sin(turn);
			var player = dist(x, y, sea.x, sea.y);
			if(player < 110)
			{
				x += (x - sea.x)/max(1, player)*(110 - player);
				y += (y - sea.y)/max(1, player)*(110 - player);
			}
			fill(j % 3 == 0 ? color(236,246,255,220) : color(168,204,232,200));
			ellipse(x, y, 17, 6);
			triangle(x - side*7, y, x - side*13, y - 4, x - side*13, y + 4);
		}
	}
}

function drawWhale(time)
{
	var tail = 12*sin(time*2.4);
	fill(38,74,130);
	beginShape();
	vertex(180, 6);
	bezierVertex(170, -66, 40, -80, -60, -34);
	bezierVertex(-110, -14, -140, -8 + tail*0.4, -176, tail);
	bezierVertex(-140, 14 + tail*0.4, -90, 40, -30, 56);
	bezierVertex(60, 76, 170, 60, 180, 6);
	endShape(CLOSE);
	triangle(-164, tail, -236, tail - 40, -206, tail + 4);
	triangle(-164, tail, -236, tail + 36, -206, tail + 2);
	fill(176,206,232);
	beginShape();
	vertex(180, 10);
	bezierVertex(150, 74, 40, 78, -40, 54);
	bezierVertex(40, 56, 110, 40, 180, 10);
	endShape(CLOSE);
	fill(28,58,108);
	push();
	translate(40, 44);
	rotate(0.5 + 0.2*sin(time*1.6));
	ellipse(-26, 10, 76, 24);
	pop();
	fill(255);
	ellipse(128, 2, 11, 11);
	fill(10,20,40);
	ellipse(130, 2, 6, 6);
}

function drawTurtle(time)
{
	var flap = 0.6*sin(time*4);
	fill(126,190,120);
	push(); translate(18, 6); rotate(0.7 + flap); ellipse(-20, 8, 48, 16); pop();
	push(); translate(-22, 6); rotate(0.5 - flap*0.6); ellipse(-10, 5, 26, 11); pop();
	ellipse(44, -5, 26, 20);
	fill(74,124,74);
	arc(0, 4, 78, 62, PI, TWO_PI);
	fill(214,206,140);
	rect(-39, 2, 78, 9, 5);
	fill(104,160,92);
	ellipse(0, -13, 21, 17);
	ellipse(-20, -7, 14, 11);
	ellipse(20, -7, 14, 11);
	fill(20,30,20);
	ellipse(49, -8, 5, 5);
}

function drawRay(time)
{
	var flap = 22*sin(time*3);
	fill(70,92,158);
	beginShape();
	vertex(44, 0);
	bezierVertex(20, -14, 0, -26 - flap, -26, -46 - flap);
	bezierVertex(-20, -20, -26, -6, -34, 0);
	bezierVertex(-26, 6, -14, 16 - flap*0.3, -8, 26 - flap*0.4);
	bezierVertex(10, 14, 30, 8, 44, 0);
	endShape(CLOSE);
	stroke(70,92,158);
	strokeWeight(3);
	line(-32, 0, -92, 8*sin(time*3 + 1));
	noStroke();
	fill(206,220,250);
	ellipse(6, -10, 7, 5);
	ellipse(-6, -17, 6, 4);
	fill(10,14,40);
	ellipse(32, -3, 5, 5);
}

function drawPrettyJelly(time, c) // glows softly and has no sharp colours, unlike the ones that sting
{
	var beat = 4*sin(time*4);
	drawGlow(0, 0, 60, c[0], c[1], c[2], 0.4);
	stroke(c[0], c[1], c[2], 150);
	strokeWeight(2);
	noFill();
	for(var i=-2; i<=2; i++)
	{
		bezier(i*8, 4, i*8 + 8*sin(time*3 + i), 22, i*8 - 8*sin(time*3 + i), 40, i*9, 58);
	}
	noStroke();
	fill(c[0], c[1], c[2], 190);
	arc(0, 6, 48 + beat, 46 - beat, PI, TWO_PI);
	fill(255,255,255,130);
	ellipse(-9, -6, 12, 8);
}

function drawSeahorse(time, c)
{
	noFill();
	stroke(c[0], c[1], c[2]);
	strokeWeight(10);
	bezier(2, -16, 14, -2, 4, 14, -2, 22);
	strokeWeight(6);
	bezier(-2, 22, -8, 36, 10, 42, 8, 32);
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(0, -24, 20, 18);
	rect(-24, -25, 20, 7, 3);
	triangle(2, -32, 8, -42, 10, -28);
	fill(255,240,190,200);
	triangle(9, -4 , 22, -10 + 3*sin(time*14), 11, 8);
	fill(20);
	ellipse(-3, -26, 4, 4);
}

function drawOctopus(time, c)
{
	stroke(c[0]*0.85, c[1]*0.85, c[2]*0.85);
	strokeWeight(9);
	noFill();
	for(var i=-3; i<=3; i++)
	{
		var s = 9*sin(time*3 + i);
		bezier(i*6, 6, i*13, 22, i*15 + s, 30, i*17 + s, 44 - abs(i)*3);
	}
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(0, -14, 54, 58);
	fill(255);
	ellipse(-10, -10, 14, 16);
	ellipse(10, -10, 14, 16);
	fill(20,10,30);
	ellipse(-9, -9, 6, 8);
	ellipse(11, -9, 6, 8);
	noFill();
	stroke(90,30,50);
	strokeWeight(2);
	arc(0, 3, 12, 8, 0.2, PI - 0.2);
	noStroke();
}

function drawClownfishHome(time) // an anemone with two fish that peek out
{
	stroke(236,130,190);
	strokeWeight(8);
	for(var i=-4; i<=4; i++)
	{
		line(i*7, 40, i*11 + 7*sin(time*3 + i*0.6), 0 + abs(i)*4);
	}
	noStroke();
	for(var k=0; k<2; k++)
	{
		push();
		translate((k ? 34 : -26) + 9*sin(time*2 + k*2), -20 - k*16 + 8*sin(time*3 + k));
		scale(k ? -1 : 1, 1);
		fill(255,132,40);
		triangle(-12, 0, -24, -9, -24, 9);
		ellipse(0, 0, 32, 20);
		fill(255);
		rect(2, -9, 5, 18, 3);
		rect(-9, -7, 4, 14, 3);
		fill(10);
		ellipse(11, -2, 5, 5);
		pop();
	}
}

function drawSquid(time, c)
{
	stroke(c[0], c[1], c[2]);
	strokeWeight(4);
	noFill();
	for(var i=-2; i<=2; i++)
	{
		bezier(-14, i*4, -34, i*6 + 6*sin(time*5 + i), -48, i*3 - 6*sin(time*5 + i), -64, i*7);
	}
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(12, 0, 62, 26);
	triangle(28, -20, 58, 0, 28, 20);
	fill(255);
	ellipse(-8, -4, 11, 11);
	fill(20);
	ellipse(-8, -4, 5, 5);
}

function drawAngelfish(time, side) // three together
{
	for(var i=0; i<3; i++)
	{
		push();
		translate(i*44 - 44, [0,-30,18][i] + 6*sin(time*3 + i));
		scale(side, 1);
		fill(255,226,110);
		triangle(-4, -8, -24, -32, 4, -14);
		triangle(-4, 8, -24, 32, 4, 14);
		triangle(-14, 0, -28, -9, -28, 9);
		ellipse(0, 0, 36, 32);
		fill(40,50,110);
		rect(-6, -14, 5, 28, 2);
		rect(5, -12, 4, 24, 2);
		ellipse(12, -3, 4, 4);
		pop();
	}
}

function drawSunfish(time)
{
	var flap = 5*sin(time*4);
	fill(150,166,190);
	triangle(-10, -28, -24 + flap, -74, 8, -34);
	triangle(-10, 28, -24 - flap, 74, 8, 34);
	fill(190,204,222);
	ellipse(0, 0, 88, 76);
	rect(-48, -26, 16, 52, 8);
	fill(255);
	ellipse(24, -8, 13, 13);
	fill(20);
	ellipse(25, -8, 7, 7);
	fill(150,120,140);
	ellipse(41, 4, 7, 9);
}

function drawCrab(x, y, c)
{
	var step = 2*sin(frameCount*0.25 + x*0.01);
	push();
	translate(x, y);
	stroke(c[0]*0.8, c[1]*0.8, c[2]*0.8);
	strokeWeight(3);
	for(var i=0; i<3; i++)
	{
		line(-12, -8, -24 - i*2, -4 + i*3 + (i % 2 ? step : -step));
		line(12, -8, 24 + i*2, -4 + i*3 + (i % 2 ? -step : step));
	}
	line(-14, -12, -24, -22);
	line(14, -12, 24, -22);
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(0, -10, 34, 21);
	arc(-26, -26, 16, 16, 0.5, TWO_PI - 0.8);
	arc(26, -26, 16, 16, PI + 0.8 - TWO_PI, PI - 0.5);
	fill(255);
	ellipse(-6, -21, 7, 7);
	ellipse(6, -21, 7, 7);
	fill(0);
	ellipse(-6, -21, 3, 3);
	ellipse(6, -21, 3, 3);
	pop();
}
