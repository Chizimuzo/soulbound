// ------------------------------------------------------------
// LEVEL 10: how the desert, the pyramid and the party look
// ------------------------------------------------------------
function drawDesertWorld()
{
	var c = desert;
	drawPyramidSky();
	push();
	translate(scrollPos, -c.camera_y);
	drawOldRuins();
	drawPyramidRooms();
	drawDesertGround();
	drawDesertThings();
	drawRopes();
	drawMummy();
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	drawDesertAnimals();
	drawParty();
	drawRollingStone();
	drawDesertPlayer();
	drawQuicksandFront();
	drawMummyAttacks();
	drawDesertPuffs();
	drawDesertHints();
	pop();
	drawSandstorm();
	drawFireworks();
	if(c.dead > 0)
	{
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(34);
		stroke(60,24,10);
		strokeWeight(5);
		fill(255,214,150);
		text(c.why, width/2, 250);
		pop();
	}
}

function drawPyramidSky()
{
	var c = desert;
	var late = constrain((c.x - 14500)/300, 0, 1); // the sun goes down for the party
	if(late < 1)
	{
		drawSkyColours('#3f9fdc', '#a6daf0', '#ffe3ae');
	}
	if(late > 0)
	{
		drawingContext.save();
		drawingContext.globalAlpha = late;
		drawSkyColours('#2b1a5c', '#d85a7c', '#ffb65c');
		drawingContext.restore();
	}
	var sun_y = 120 + 210*late;
	drawGlow(780, sun_y, 190, 255, 226, 140, 0.8);
	noStroke();
	fill(255, 244 - 50*late, 190 - 80*late);
	ellipse(780, sun_y, 92, 92);
	if(late > 0.5)
	{
		for(var i=0; i<40; i++)
		{
			fill(255,255,255,(130 + 90*sin(frameCount*0.05 + i))*late);
			ellipse((i*191) % 1024, (i*53) % 170, 2.5, 2.5);
		}
	}
	for(var i=0; i<5; i++) // small clouds
	{
		var x = ((i*260 + frameCount*0.15 + scrollPos*0.03) % 1300 + 1300) % 1300 - 140;
		fill(255,255,255,120);
		ellipse(x, 90 + i*37 % 90, 110, 22);
		ellipse(x + 22, 80 + i*37 % 90, 60, 24);
	}
	for(var i=0; i<4; i++) // pyramids far away
	{
		var x = ((i*430 + 120 + scrollPos*0.07) % 1720 + 1720) % 1720 - 300;
		var size = [230,150,190,120][i];
		var low = 400 + (560 - c.camera_y)*0.3;
		fill(226 - 60*late, 178 - 70*late, 112);
		triangle(x - size, low, x, low - size*1.05, x + size, low);
		fill(196 - 60*late, 144 - 60*late, 88);
		triangle(x, low - size*1.05, x + size, low, x + size*0.25, low);
	}
	for(var k=0; k<3; k++) // dunes at three distances
	{
		fill([236,224,212][k] - 50*late, [190,170,150][k] - 60*late, [124,104,88][k]);
		beginShape();
		vertex(0, height);
		for(var x=0; x<=width+32; x+=32)
		{
			var w = x - scrollPos*(0.12 + k*0.13);
			vertex(x, 352 + k*36 + 34*sin(w*0.005 + k*2) + 14*sin(w*0.013 + k) + (560 - c.camera_y)*(0.35 + k*0.1));
		}
		vertex(width + 32, height);
		endShape(CLOSE);
	}
	for(var i=0; i<4; i++) // a caravan of camels on the dunes
	{
		var x = ((frameCount*0.35 + i*58 + scrollPos*0.15) % 1500 + 1500) % 1500 - 200;
		push();
		translate(x, 372 + (560 - c.camera_y)*0.35);
		scale(0.34);
		drawCamel(0, 0, [130,84,60], frameCount*0.6 + i*9, 0);
		pop();
	}
}

function drawCamel(x, y, col, time, up)
{
	push();
	translate(x, y);
	noStroke();
	fill(col[0]*0.8, col[1]*0.8, col[2]*0.8);
	for(var i=0; i<4; i++)
	{
		push();
		translate([-34,-22,24,36][i], -46);
		rotate(up > 0 ? (i < 2 ? 0.6 : -0.6) : 0.45*sin(time*0.32 + i*1.7));
		rect(-5, 0, 10, 48, 4);
		pop();
	}
	fill(col[0], col[1], col[2]);
	ellipse(0, -58, 98, 42);
	ellipse(-14, -78, 42, 36); // the hump
	push();
	translate(44, -62);
	rotate(0.08*sin(time*0.32));
	quad(-10, 8, 8, 10, 32, -48, 16, -52);
	ellipse(32, -54, 36, 19);
	ellipse(20, -64, 9, 13);
	fill(30,20,20);
	ellipse(32, -58, 5, 5);
	pop();
	stroke(col[0], col[1], col[2]);
	strokeWeight(5);
	line(-48, -62, -60, -44 + 5*sin(time*0.2));
	noStroke();
	fill(200,50,70); // the blanket
	arc(-12, -72, 54, 46, PI, TWO_PI);
	rect(-39, -73, 54, 18, 3);
	fill(255,214,90);
	for(var i=0; i<5; i++)
	{
		ellipse(-34 + i*11, -53, 6, 6);
	}
	pop();
}

function drawOldRuins() // columns, palms and an oasis in the dunes
{
	noStroke();
	for(var i=0; i<46; i++)
	{
		var x = -220 + i*158 + (i*53) % 60;
		if(x > PYRAMID_FROM - 330 && x < PYRAMID_TO + 150 || abs(x - CAMEL_FROM) < 110 || !isInView(x, 170))
		{
			continue;
		}
		if(i % 3 == 0)
		{
			drawPalm(x, DUNE_Y + 4, 0.9 + (i % 4)*0.12, i);
		}
		else if(i % 5 == 1)
		{
			var high = 90 + (i*37) % 90;
			fill(212,176,120);
			rect(x - 17, DUNE_Y - high, 34, high);
			fill(190,150,98);
			for(var j=0; j<3; j++)
			{
				rect(x - 12 + j*10, DUNE_Y - high + 10, 4, high - 10);
			}
			fill(228,194,138);
			rect(x - 24, DUNE_Y - high - 6, 48, 16, 3);
		}
		else if(i % 4 == 2)
		{
			drawDesertCactus(x, DUNE_Y + 2, 0.7);
		}
	}
	if(isInView(6820, 900)) // the great pyramid from outside
	{
		fill(224,176,108);
		triangle(6620, DUNE_Y, 7500, 150, 8400, DUNE_Y);
		stroke(196,146,84);
		strokeWeight(3);
		for(var i=0; i<14; i++)
		{
			var y = DUNE_Y - i*60;
			line(6620 + i*62, y, 7500, y);
		}
		noStroke();
	}
}

function drawPalm(x, y, size, i)
{
	push();
	translate(x, y);
	scale(size);
	var sway = 0.05*sin(frameCount*0.02 + i) + desert.wind*0.05;
	fill(150,104,64);
	for(var j=0; j<7; j++)
	{
		quad(-8 + j*1.6, -j*22, 8 + j*1.6, -j*22, 10 + j*1.6, -j*22 - 24, -5 + j*1.6, -j*22 - 24);
	}
	translate(14, -160);
	rotate(sway);
	for(var j=0; j<7; j++)
	{
		push();
		rotate(-PI + j*PI/6);
		fill(j % 2 ? color(64,150,70) : color(86,176,84));
		beginShape();
		vertex(0, 0);
		bezierVertex(26, -20, 62, -12, 84, 22);
		bezierVertex(58, 4, 28, 2, 0, 8);
		endShape(CLOSE);
		pop();
	}
	fill(120,74,40);
	ellipse(-6, 6, 13, 13);
	ellipse(8, 8, 13, 13);
	pop();
}

function drawDesertCactus(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(70,146,84);
	rect(-13, -84, 26, 84, 13);
	rect(-38, -62, 17, 32, 8);
	rect(-32, -42, 26, 14, 7);
	rect(21, -72, 17, 36, 8);
	rect(8, -50, 26, 14, 7);
	fill(104,180,108);
	rect(-5, -78, 5, 72, 2);
	fill(255,120,160);
	ellipse(0, -86, 16, 12);
	pop();
}

function drawPyramidRooms() // the walls inside, with pictures and torches
{
	var left = max(PYRAMID_FROM, -scrollPos - 40);
	var right = min(PYRAMID_TO, -scrollPos + width + 40);
	if(right < left)
	{
		return;
	}
	noStroke();
	fill(112,78,58);
	rect(left, 200, right - left, 1100);
	for(var y=440; y<DUNE_Y; y+=56) // big stones
	{
		for(var x=floor(left/112)*112 - 56*(y/56 % 2 > 1 ? 1 : 0); x<right; x+=112)
		{
			var k = abs(floor(x/56)*7 + floor(y/56)*13) % 5;
			fill(122 + k*4, 86 + k*3, 64 + k*2);
			var from = max(x + 2, PYRAMID_FROM);
			rect(from, y + 2, max(0, min(x + 110, PYRAMID_TO) - from), 52, 3);
		}
	}
	for(var i=0; i<34; i++)
	{
		var x = 7060 + i*232;
		if(!isInView(x, 170) || (x > 9540 && x < 10260) || x > 14600)
		{
			continue;
		}
		if(i % 2 == 0) // torches
		{
			var f = 5*sin(frameCount*0.3 + i*2);
			drawGlow(x, 780, 170 + f, 255, 170, 70, 0.5);
			fill(90,56,36);
			quad(x - 7, 790, x + 7, 790, x + 3, 838, x - 3, 838);
			fill(255,140,40);
			ellipse(x, 778 - f*0.4, 20, 36 + f);
			fill(255,230,120);
			ellipse(x, 783, 10, 20);
		}
		else
		{
			drawWallPicture(x, 800, i);
		}
	}
	fill(84,56,42); // the ceiling
	rect(left, 200, right - left, 380);
	fill(146,106,74);
	rect(left, 566, right - left, 14);
	fill(214,166,70);
	for(var x=floor(left/60)*60; x<right; x+=60)
	{
		triangle(x, 566, x + 40, 566, x + 20, 552);
	}
}

function drawWallPicture(x, y, i) // old Egyptian drawings
{
	push();
	translate(x, y);
	fill(196,152,98,90);
	rect(-56, -62, 112, 124, 6);
	var c = i % 3;
	noFill();
	stroke(92,50,34);
	strokeWeight(5);
	if(c == 0) // a person who walks like an Egyptian
	{
		line(0, -16, 0, 20);
		line(0, 20, -16, 50);
		line(0, 20, 18, 50);
		line(0, -10, 24, -10);
		line(24, -10, 24, -30);
		line(0, -10, -24, -4);
		line(-24, -4, -24, 18);
		fill(92,50,34);
		ellipse(0, -32, 24, 24);
		rect(-13, -48, 26, 8);
	}
	else if(c == 1) // a cat
	{
		fill(92,50,34);
		ellipse(0, 24, 34, 50);
		ellipse(0, -14, 28, 26);
		triangle(-13, -20, -11, -40, -2, -24);
		triangle(13, -20, 11, -40, 2, -24);
		noFill();
		arc(24, 34, 30, 34, -0.4, PI*0.9);
	}
	else // birds and waves
	{
		for(var j=0; j<3; j++)
		{
			line(-38, 26 + j*11, -20, 20 + j*11);
			line(-20, 20 + j*11, 0, 26 + j*11);
			line(0, 26 + j*11, 20, 20 + j*11);
			line(20, 20 + j*11, 38, 26 + j*11);
		}
		ellipse(0, -30, 32, 32);
		line(-34, -4, 0, -10);
		line(0, -10, 34, -4);
	}
	noStroke();
	pop();
}

function drawSymbol(kind, size, c) // drawn around 0,0
{
	push();
	scale(size);
	noStroke();
	fill(c[0], c[1], c[2]);
	if(kind == 0)
	{
		ellipse(0, 0, 26, 26);
		for(var i=0; i<8; i++)
		{
			push();
			rotate(i*PI/4);
			triangle(-5, -17, 5, -17, 0, -28);
			pop();
		}
	}
	else if(kind == 1)
	{
		beginShape();
		vertex(-28, 0);
		bezierVertex(-12, -22, 12, -22, 28, 0);
		bezierVertex(12, 18, -12, 18, -28, 0);
		endShape(CLOSE);
		fill(60,34,30);
		ellipse(0, -1, 17, 17);
		fill(c[0], c[1], c[2]);
		ellipse(0, -1, 7, 7);
		rect(-3, 12, 6, 16);
	}
	else
	{
		beginShape();
		vertex(8, -26);
		bezierVertex(-32, -24, -32, 24, 8, 26);
		bezierVertex(-12, 12, -12, -12, 8, -26);
		endShape(CLOSE);
		drawSoulStar(14, 0, 9);
	}
	pop();
}

function drawDesertGround()
{
	noStroke();
	for(var i=0; i<desert.ground.length; i++)
	{
		var g = desert.ground[i];
		var left = max(g.x, -scrollPos - 40);
		var right = min(g.x + g.w, -scrollPos + width + 40);
		if(right < left)
		{
			continue;
		}
		var parts = [[left, min(right, PYRAMID_FROM), false], [max(left, PYRAMID_FROM), min(right, PYRAMID_TO), true], [max(left, PYRAMID_TO), right, false]];
		for(var j=0; j<3; j++)
		{
			var from = parts[j][0];
			var w = parts[j][1] - from;
			if(w <= 0)
			{
				continue;
			}
			fill(parts[j][2] ? color(138,100,70) : color(222,176,104));
			rect(from, DUNE_Y, w, 700);
			fill(parts[j][2] ? color(184,140,94) : color(244,208,138));
			rect(from, DUNE_Y, w, 18);
			for(var x=ceil(from/92)*92; x<from + w - 60; x+=92)
			{
				if(parts[j][2])
				{
					fill(112,78,56);
					rect(x, DUNE_Y + 18, 4, 60);
					rect(x + 46, DUNE_Y + 82, 4, 60);
				}
				else
				{
					fill(204,156,88);
					arc(x + 20, DUNE_Y + 50 + (x/92 % 3)*26, 60, 16, PI, TWO_PI);
				}
			}
		}
	}
	for(var i=0; i<3; i++) // spikes in the first pit, darkness in the others
	{
		var hole = [[8400,9420], [11100,11250], [12150,12310]][i];
		if(!isInView((hole[0] + hole[1])/2, 700))
		{
			continue;
		}
		fill(34,22,26);
		rect(hole[0], DUNE_Y, hole[1] - hole[0], 400);
		fill(170,164,176);
		for(var x=hole[0]; x<hole[1] - 10; x+=34)
		{
			triangle(x, DUNE_Y + 170, x + 34, DUNE_Y + 170, x + 17, DUNE_Y + 96);
		}
	}
	if(isInView(12960, 200))
	{
		fill(22,14,18);
		rect(12870, DUNE_Y, 180, 400);
	}
}

function drawQuicksandFront() // covers the legs of somebody who sinks
{
	noStroke();
	for(var i=0; i<desert.quicksand.length; i++)
	{
		var q = desert.quicksand[i];
		if(!isInView(q.x + q.w/2, q.w))
		{
			continue;
		}
		fill(196,140,74);
		rect(q.x, DUNE_Y, q.w, 130, 0, 0, 40, 40);
		noFill();
		strokeWeight(4);
		for(var j=0; j<4; j++) // it turns slowly
		{
			stroke(170,116,58);
			var t = (frameCount*0.35 + j*22) % 88;
			ellipse(q.x + q.w/2, DUNE_Y + 42, (q.w - 30)*(1 - t/88), 62*(1 - t/88));
		}
		noStroke();
		fill(228,176,104);
		for(var j=0; j<3; j++)
		{
			var b = (frameCount*0.6 + j*37) % 60;
			ellipse(q.x + q.w*(0.25 + j*0.25), DUNE_Y + 6, b*0.25, b*0.18);
		}
	}
}

function drawDesertThings()
{
	var c = desert;
	noStroke();
	for(var i=0; i<c.rocks.length; i++)
	{
		var r = c.rocks[i];
		if(!isInView(r.x + r.w/2, 150))
		{
			continue;
		}
		if(r.isRuin)
		{
			fill(176,130,84);
			rect(r.x + 14, r.y + r.h, 16, r.x < 5000 ? DUNE_Y - r.y - r.h + 60 : 0);
			rect(r.x + r.w - 30, r.y + r.h, 16, r.x < 5000 ? DUNE_Y - r.y - r.h + 60 : 0);
			fill(206,162,106);
			rect(r.x, r.y, r.w, r.h, 4);
			fill(236,200,142);
			rect(r.x, r.y, r.w, 9, 4);
		}
		else
		{
			fill(168,122,80);
			rect(r.x, r.y, r.w, r.h, 6);
			fill(206,162,110);
			rect(r.x, r.y, r.w, 12, 6);
			fill(140,98,66);
			rect(r.x + r.w*0.45, r.y + 12, 4, r.h - 12);
		}
	}
	for(var i=0; i<c.beams.length; i++) // low stone beams
	{
		var b = c.beams[i];
		if(isInView(b.x, 150))
		{
			fill(150,106,72);
			rect(b.x, 580, b.w, DUNE_Y - 54 - 580, 4);
			fill(255,204,80);
			for(var j=0; j<4; j++)
			{
				triangle(b.x + j*20, DUNE_Y - 54, b.x + 20 + j*20, DUNE_Y - 54, b.x + 10 + j*20, DUNE_Y - 70);
			}
		}
	}
	if(isInView(PYRAMID_FROM, 200)) // the way in, between two cat statues
	{
		fill(60,36,30);
		rect(PYRAMID_FROM - 14, 780, 28, 220);
		fill(236,196,120);
		rect(PYRAMID_FROM - 40, 752, 90, 34, 4);
		drawCatStatue(PYRAMID_FROM - 74, DUNE_Y, 1.5, true);
	}
	// the block and its plate
	if(isInView(c.plate, 700))
	{
		fill(c.block.isLocked ? color(120,230,130) : color(220,90,70));
		rect(c.plate - 44, DUNE_Y - 5, 88, 8, 3);
		var b = c.block;
		fill(182,132,82);
		rect(b.x, DUNE_Y - 72, 72, 72, 4);
		fill(214,166,108);
		rect(b.x + 6, DUNE_Y - 66, 60, 60, 4);
		push();
		translate(b.x + 36, DUNE_Y - 36);
		drawSymbol(1, 0.85, c.block.isLocked ? [255,214,90] : [146,96,60]);
		pop();
	}
	// the picture that shows the order, and the three symbols
	if(isInView(9870, 700))
	{
		fill(214,176,116);
		rect(9510, 670, 214, 92, 8);
		fill(150,104,66);
		rect(9516, 676, 202, 80, 6);
		for(var i=0; i<3; i++)
		{
			push();
			translate(9553 + i*64, 716);
			drawSymbol(c.order[i], 0.75, [250,222,160]);
			if(i > 0)
			{
				fill(250,222,160);
				triangle(-38, -5, -38, 5, -30, 0);
			}
			pop();
		}
		for(var i=0; i<3; i++)
		{
			var s = c.symbols[i];
			var isLit = s.isLit || desertProgress.scarabs[1];
			if(isLit)
			{
				drawGlow(s.x, 770, 90, 255, 210, 90, 0.8);
			}
			fill(92,60,46);
			ellipse(s.x, 770, 88, 88);
			fill(isLit ? color(255,224,130) : color(176,134,92));
			ellipse(s.x, 770, 74, 74);
			push();
			translate(s.x, 770);
			drawSymbol(s.kind, 0.95, isLit ? [200,90,40] : [92,56,42]);
			pop();
		}
	}
	for(var i=0; i<c.doors.length; i++) // stone doors slide up
	{
		var d = c.doors[i];
		if(d.open < 1 && isInView(d.x, 100))
		{
			var low = DUNE_Y - 400*d.open;
			fill(i == 2 ? color(226,176,72) : color(170,124,80));
			rect(d.x, 580, 36, max(0, low - 580));
			fill(i == 2 ? color(255,220,120) : color(204,158,106));
			rect(d.x + 5, 580, 7, max(0, low - 580));
			if(i == 2)
			{
				for(var j=0; j<3; j++)
				{
					push();
					translate(d.x + 18, 800 + j*52 - 400*d.open);
					if(desertProgress.scarabs[j]) { drawGoldScarab(0.6); }
					else { fill(120,80,40); ellipse(0, 0, 26, 30); }
					pop();
				}
			}
		}
	}
	for(var i=0; i<3; i++) // the golden scarabs
	{
		var g = GOLD_SCARABS[i];
		if(i == 2 && isInView(g.x, 80))
		{
			fill(190,144,92);
			rect(g.x - 26, 930, 52, 70, 4);
			fill(224,184,122);
			rect(g.x - 34, 922, 68, 14, 4);
		}
		if(!desertProgress.scarabs[i] && (i != 1 || c.struck == 3) && isInView(g.x, 90))
		{
			drawGlow(g.x, g.y, 64, 255, 220, 100, 0.8);
			push();
			translate(g.x, g.y + 4*sin(frameCount*0.07));
			drawGoldScarab(1.1);
			pop();
		}
	}
	if(!desertProgress.hasBoomerang && isInView(500, 80))
	{
		drawGlow(500, DUNE_Y - 46, 60, 255, 220, 120, 0.8);
		push();
		translate(500, DUNE_Y - 46 + 4*sin(frameCount*0.07));
		rotate(-0.5);
		drawBoomerangShape(1.2);
		pop();
	}
	for(var i=0; i<c.checkpoints.length; i++)
	{
		if(isInView(c.checkpoints[i] + 40, 80))
		{
			drawCatStatue(c.checkpoints[i] + 40, DUNE_Y, 1, checkpoint.isReached && checkpoint.x_pos >= c.checkpoints[i]);
		}
	}
	if(isInView(flagpole.x_pos, 200))
	{
		push();
		translate(0, DUNE_Y - floorPos_y);
		renderFlagpole();
		pop();
	}
}

function drawCatStatue(x, y, size, isOn) // its eyes shine when the place is saved
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(66,54,84);
	rect(-20, -10, 40, 10, 2);
	beginShape();
	vertex(-15, -10);
	bezierVertex(-18, -38, -10, -46, -8, -50);
	vertex(9, -50);
	bezierVertex(14, -40, 14, -20, 15, -10);
	endShape(CLOSE);
	ellipse(0, -58, 25, 23);
	triangle(-12, -62, -11, -80, -2, -67);
	triangle(12, -62, 11, -80, 2, -67);
	fill(236,190,80);
	rect(-10, -47, 20, 6, 2);
	if(isOn)
	{
		drawGlow(0, -59, 44, 120, 255, 160, 0.8);
	}
	fill(isOn ? color(130,255,170) : color(130,110,60));
	ellipse(-5, -59, 6, 5);
	ellipse(5, -59, 6, 5);
	pop();
}

function drawGoldScarab(size)
{
	push();
	scale(size);
	stroke(170,110,20);
	strokeWeight(3);
	for(var i=-1; i<=1; i++)
	{
		line(-12, i*8, -21, i*11 - 3);
		line(12, i*8, 21, i*11 - 3);
	}
	noStroke();
	fill(236,178,40);
	ellipse(0, 3, 29, 33);
	fill(255,222,110);
	ellipse(-5, 1, 9, 22);
	fill(236,178,40);
	ellipse(0, -15, 19, 13);
	fill(60,190,200);
	ellipse(0, -15, 9, 7);
	stroke(170,110,20);
	strokeWeight(2);
	line(0, -8, 0, 19);
	noStroke();
	pop();
}

function drawBoomerangShape(size)
{
	push();
	scale(size);
	noFill();
	stroke(140,74,34);
	strokeWeight(11);
	strokeJoin(ROUND);
	line(-17, 9, 0, -9);
	line(0, -9, 17, 9);
	stroke(236,150,70);
	strokeWeight(6);
	line(-17, 9, 0, -9);
	line(0, -9, 17, 9);
	noStroke();
	fill(70,200,210);
	ellipse(-13, 5, 5, 5);
	ellipse(13, 5, 5, 5);
	pop();
}

function drawRopes()
{
	for(var i=0; i<desert.ropes.length; i++)
	{
		if(isInView(desert.ropes[i].x, 330))
		{
			var end = getRopeEnd(i);
			stroke(120,84,46);
			strokeWeight(9);
			line(desert.ropes[i].x, ROPE_TOP, end.x, end.y);
			stroke(206,160,96);
			strokeWeight(4);
			line(desert.ropes[i].x, ROPE_TOP, end.x, end.y);
			noStroke();
			fill(206,160,96);
			ellipse(end.x, end.y, 19, 19);
		}
	}
	noStroke();
}

function drawDesertAnimals()
{
	var c = desert;
	for(var i=0; i<c.scorpions.length; i++)
	{
		var s = c.scorpions[i];
		if(s.out < 30 && isInView(s.x, 70))
		{
			push();
			translate(s.x, DUNE_Y - s.out*3);
			rotate(s.out*0.2);
			scale(s.dir, 1);
			var step = 3*sin(frameCount*0.4);
			stroke(120,40,40);
			strokeWeight(4);
			for(var j=0; j<3; j++)
			{
				line(-8 + j*9, -12, -12 + j*10 + (j % 2 ? step : -step), 0);
			}
			noFill();
			strokeWeight(7);
			bezier(-16, -14, -40, -20, -34, -50, -10, -46);
			line(16, -14, 28, -20);
			noStroke();
			fill(180,60,50);
			ellipse(2, -14, 38, 18);
			ellipse(33, -22, 15, 12);
			fill(255,210,90);
			triangle(-12, -52, -12, -40, 2, -42);
			fill(255);
			ellipse(14, -17, 6, 6);
			fill(0);
			ellipse(15, -17, 3, 3);
			pop();
		}
	}
	for(var i=0; i<c.cobras.length; i++)
	{
		var s = c.cobras[i];
		if(!isInView(s.x, 80))
		{
			continue;
		}
		var t = getCobraTime(s);
		var up = s.out > 0 ? 0 : constrain(min(t - 60, 190 - t)/16, 0.15, 1);
		push();
		translate(s.x, DUNE_Y);
		scale(c.x < s.x ? -1 : 1, 1);
		noFill();
		stroke(80,150,80);
		strokeWeight(13);
		var sway = 7*sin(frameCount*0.09);
		bezier(0, -20, -10, -40, 10 + sway, -40 - 26*up, sway, -44 - 50*up);
		noStroke();
		fill(230,190,80);
		ellipse(sway - 1, -52 - 50*up, 32, 36);
		fill(80,150,80);
		ellipse(sway, -54 - 50*up, 23, 34);
		ellipse(sway + 7, -64 - 50*up, 24, 15);
		fill(255,60,60);
		ellipse(sway + 11, -67 - 50*up, 5, 5);
		if(t > 112 && t < 130 && s.out == 0) // about to spit
		{
			fill(180,255,110);
			ellipse(sway + 22, -64 - 50*up, 11, 11);
		}
		fill(176,96,58); // the pot
		ellipse(0, -21, 54, 44);
		fill(206,122,72);
		rect(-19, -48, 38, 10, 4);
		fill(240,190,110);
		rect(-24, -26, 48, 6);
		pop();
	}
	noStroke();
	c.spits.forEach(function(p)
	{
		fill(150,240,90);
		ellipse(p.x, p.y, 14, 12);
	});
	for(var i=0; i<c.obstacles.length; i++)
	{
		var o = c.obstacles[i];
		if(!isInView(o.x, 90))
		{
			continue;
		}
		if(o.kind == 'cactus')
		{
			drawDesertCactus(o.x, DUNE_Y + 2, 0.72);
		}
		else if(o.kind == 'hole')
		{
			fill(120,78,44);
			ellipse(o.x, DUNE_Y + 9, 96, 26);
			fill(60,36,26);
			ellipse(o.x, DUNE_Y + 11, 80, 18);
		}
		else if(!o.isBroken)
		{
			var flap = 16*sin(frameCount*0.25);
			push();
			translate(o.x, DUNE_Y - 128);
			fill(80,60,60);
			triangle(-4, 0, 20, 2, 34, -20 - flap);
			triangle(4, 0, -16, 2, -30, -20 - flap);
			ellipse(0, 3, 38, 20);
			fill(250,220,210);
			ellipse(-22, -3, 15, 13);
			fill(255,190,70);
			triangle(-28, -5, -40, 1, -28, 2);
			fill(0);
			ellipse(-23, -5, 3, 3);
			pop();
		}
	}
	if(!c.camel.isRiding)
	{
		drawCamel(c.camel.isDone ? CAMEL_TO + 30 : CAMEL_FROM, DUNE_Y, [206,150,92], 0, 0);
	}
}

function drawDesertPlayer()
{
	var c = desert;
	if(c.camel.isRiding)
	{
		drawCamel(c.camel.x, DUNE_Y - c.camel.up, [206,150,92], c.clock, c.camel.up);
	}
	var b = c.boomerang;
	if(b.isOut)
	{
		push();
		translate(b.x, b.y);
		rotate(c.clock*0.6);
		drawBoomerangShape(1);
		pop();
	}
	if(c.dead == 0 && c.safe > 0 && c.safe % 10 < 4) // blinks after a hit.
	{
		return;
	}
	push();
	translate(c.x - (c.camel.isRiding ? 14 : 0), c.y + c.sink + (c.camel.isRiding ? 14 : 0));
	if(c.dead > 0 && c.sink < 60)
	{
		rotate(-min(PI/2, c.dead*0.07));
	}
	else if(c.rope >= 0)
	{
		rotate(-getRopeAngle()*0.6);
	}
	if(c.isDucking)
	{
		scale(1, 0.58);
	}
	push();
	translate(-gameChar_x, 0); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = 0;
	drawGameChar();
	gameChar_y = real_y;
	pop();
	if(desertProgress.hasBoomerang)
	{
		noStroke();
		fill(200,60,60); // a scarf that blows in the wind
		rect(-11, -52, 22, 7, 3);
		var blow = 5*sin(frameCount*0.25);
		quad(-c.facing*8, -51, -c.facing*8, -44, -c.facing*(32 + abs(c.vx)*2), -42 + blow, -c.facing*(30 + abs(c.vx)*2), -51 + blow);
		if(!b.isOut)
		{
			push();
			translate(c.facing*13, -27);
			rotate(c.facing*1.2);
			drawBoomerangShape(0.62);
			pop();
		}
	}
	pop();
}

function drawRollingStone()
{
	var s = desert.stone;
	if(!s.isOn)
	{
		return;
	}
	push();
	translate(s.x, DUNE_Y - 98 + s.fall*s.fall*0.16);
	noStroke();
	fill(110,82,66);
	ellipse(0, 0, 200, 200);
	fill(154,118,92);
	ellipse(-6, -8, 178, 176);
	rotate(s.angle);
	fill(122,90,70);
	ellipse(-46, -30, 40, 30);
	ellipse(38, -46, 30, 24);
	ellipse(26, 44, 48, 34);
	ellipse(-34, 48, 26, 20);
	stroke(100,72,58);
	strokeWeight(4);
	line(-10, -70, 6, -34);
	line(6, -34, -8, -6);
	noStroke();
	pop();
	fill(230,206,160,150);
	for(var i=0; i<5 && s.fall == 0; i++)
	{
		ellipse(s.x - 70 - i*24, DUNE_Y - 8 - abs(12*sin(frameCount*0.3 + i)), 34 - i*4, 24 - i*3);
	}
}

function drawMummy()
{
	var c = desert;
	var m = c.mummy;
	if(!isInView(MUMMY_X, 420))
	{
		return;
	}
	noStroke();
	fill(186,136,60); // the throne
	rect(MUMMY_X + 30, 690, 150, 310, 8);
	fill(236,190,90);
	rect(MUMMY_X + 30, 676, 150, 24, 8);
	ellipse(MUMMY_X + 105, 660, 60, 60);
	if(m.state == 'gone')
	{
		drawMummyEnd(m);
		return;
	}
	var isUp = m.state != 'sleep';
	var shake = m.hurt > 0 ? 5*sin(frameCount*1.6) : 0;
	var bare = MUMMY_LIVES - m.lives; // how many bandages are gone
	push();
	translate(MUMMY_X + shake, DUNE_Y + (isUp ? 4*sin(frameCount*0.05) : 26));
	stroke(214,204,176);
	strokeWeight(40);
	line(-40, -20, -34, -110);
	line(40, -20, 32, -110);
	// arms
	var lift = m.state == 'attack' && m.kind == 1 ? -90 : (m.state == 'open' ? 70 : -10);
	line(-62, -206, -112, -190 + lift*0.6);
	line(-112, -190 + lift*0.6, -150, -200 + lift);
	strokeWeight(34);
	line(62, -206, 104, -160);
	noStroke();
	fill(226,216,188);
	rect(-76, -240, 152, 150, 34);
	ellipse(0, -280, 124, 118);
	fill(80,64,70); // the dark face
	rect(-46, -298, 86, 32, 12);
	fill(m.state == 'open' ? color(150,220,255) : (isUp ? color(255,80,60) : color(90,70,70)));
	if(m.state == 'open')
	{
		noFill();
		stroke(190,230,255);
		strokeWeight(4);
		arc(-26, -282, 18, 18, frameCount*0.2, frameCount*0.2 + 4.6);
		arc(18, -282, 18, 18, frameCount*0.2, frameCount*0.2 + 4.6);
		noStroke();
	}
	else
	{
		ellipse(-26, -282, 19, isUp ? 15 : 4);
		ellipse(18, -282, 19, isUp ? 15 : 4);
	}
	// bandages. They come off one by one and gold shines through
	for(var i=0; i<12; i++)
	{
		var y = -326 + i*20;
		if(abs(y + 282) < 20)
		{
			continue;
		}
		var half = i < 6 ? 54 - abs(y + 280)*0.45 : 72;
		if(i % 6 < bare)
		{
			fill(i % 2 ? color(236,180,60) : color(60,130,190));
			rect(-half, y - 8, half*2, 17, 6);
		}
		else
		{
			stroke(186,174,144);
			strokeWeight(3);
			line(-half, y + 5*sin(i*2), half, y - 5*sin(i*2));
			noStroke();
		}
	}
	for(var i=0; i<bare; i++) // loose ends
	{
		stroke(226,216,188);
		strokeWeight(9);
		noFill();
		var from = -70 + i*28;
		bezier(from, -120, from - 20, -80, from + 20*sin(frameCount*0.08 + i), -60, from - 10, -20);
		noStroke();
	}
	fill(120,40,50); // the red stone on the chest
	ellipse(-26, -158, 54, 54);
	if(m.state == 'open')
	{
		drawGlow(-26, -158, 80 + 10*sin(frameCount*0.3), 255, 90, 90, 0.9);
		fill(255,110,110);
		ellipse(-26, -158, 44, 44);
		fill(255,230,230);
		ellipse(-34, -167, 12, 12);
	}
	else
	{
		fill(84,56,62);
		rect(-52, -164, 52, 12, 4);
	}
	pop();
}

function drawMummyEnd(m) // the bandages fly away and a small pharaoh is left
{
	var t = m.gone;
	if(t < 90)
	{
		for(var i=0; i<16; i++)
		{
			push();
			translate(MUMMY_X + cos(i*2.1)*t*4.4, 820 + sin(i*2.1)*t*3.4 + t*t*0.03);
			rotate(t*0.1 + i);
			fill(226,216,188, 255 - t*2.7);
			rect(-34, -6, 68, 12, 5);
			pop();
		}
		drawGlow(MUMMY_X, 850, 240 - t*1.6, 255, 230, 140, 0.9 - t*0.009);
	}
	if(desert.x < PYRAMID_TO + 40)
	{
		drawPharaohCat(MUMMY_X, DUNE_Y - max(0, 60 - t)*2, 1.2, true);
	}
}

function drawPharaohCat(x, y, size, isHappy)
{
	var up = isHappy ? abs(sin(frameCount*0.1))*12 : 0;
	push();
	translate(x, y - up);
	scale(size);
	noFill();
	stroke(240,160,70);
	strokeWeight(7);
	bezier(14, -8, 34, -6, 34, -30, 24, -36 + 5*sin(frameCount*0.12));
	noStroke();
	fill(240,160,70);
	ellipse(0, -20, 34, 42);
	ellipse(-9, -2, 14, 9);
	ellipse(9, -2, 14, 9);
	fill(60,130,200); // the striped head cloth
	quad(-20, -66, 20, -66, 29, -30, -29, -30);
	fill(255,210,80);
	for(var i=0; i<3; i++)
	{
		rect(-21 - i*3, -62 + i*11, 42 + i*6, 5, 2);
	}
	fill(240,160,70);
	ellipse(0, -48, 38, 32);
	triangle(-17, -56, -15, -76, -4, -62);
	triangle(17, -56, 15, -76, 4, -62);
	fill(255,210,80);
	rect(-16, -64, 32, 7, 3);
	ellipse(0, -69, 9, 12);
	fill(40,30,40);
	ellipse(-7, -49, 6, 8);
	ellipse(7, -49, 6, 8);
	fill(255,130,140);
	triangle(-3, -43, 3, -43, 0, -39);
	stroke(60,40,40);
	strokeWeight(1.5);
	line(-10, -42, -23, -44);
	line(-10, -40, -23, -38);
	line(10, -42, 23, -44);
	line(10, -40, 23, -38);
	noStroke();
	pop();
}

function drawMummyAttacks()
{
	var c = desert;
	var m = c.mummy;
	noStroke();
	if(m.state == 'attack' && m.kind == 0 && m.time % 76 > 0 && m.time % 76 < 46 && m.time < 230) // a warning line shows where it flies
	{
		var y = DUNE_Y - (m.isHigh ? 78 : 20);
		fill(m.isHigh ? color(255,170,60,70 + 60*sin(frameCount*0.5)) : color(90,210,255,70 + 60*sin(frameCount*0.5)));
		rect(MUMMY_LEFT, y - 15, MUMMY_X - 90 - MUMMY_LEFT, 30, 8);
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(26);
		fill(255);
		text(m.isHigh ? "DUCK!" : "JUMP!", c.x, c.y - 100);
		textAlign(LEFT);
	}
	c.bands.forEach(function(b)
	{
		var y = DUNE_Y - (b.isHigh ? 78 : 20);
		fill(236,226,196);
		rect(b.x - 44, y - 14, 96, 28, 10);
		fill(b.isHigh ? color(255,170,60) : color(90,210,255));
		rect(b.x - 44, y - 4, 96, 8, 4);
		fill(236,226,196,110);
		rect(b.x + 46, y - 8, 90, 14, 6);
	});
	c.slams.forEach(function(s)
	{
		var t = min(1, s.time/54);
		fill(40,20,20,50 + 120*t);
		ellipse(s.x, DUNE_Y + 5, 60 + 84*t, 20);
		var y = s.time < 40 ? 640 + 4*sin(s.time) : (s.time < 54 ? lerp(640, DUNE_Y - 44, (s.time - 40)/14) : DUNE_Y - 44 - max(0, s.time - 66)*12);
		fill(226,216,188);
		rect(s.x - 26, 540, 52, max(0, y - 560), 10);
		rect(s.x - 62, y - 36, 124, 80, 28);
		stroke(186,174,144);
		strokeWeight(3);
		for(var i=0; i<4; i++)
		{
			line(s.x - 58, y - 20 + i*17, s.x + 58, y - 26 + i*17);
		}
		noStroke();
	});
	c.beetles.forEach(function(b)
	{
		push();
		translate(b.x, DUNE_Y - 14);
		stroke(30,20,40);
		strokeWeight(3);
		for(var i=-1; i<=1; i++)
		{
			line(i*9, 4, i*12 + 3*sin(frameCount*0.6 + i), 15);
		}
		noStroke();
		fill(50,60,120);
		ellipse(0, 0, 42, 28);
		fill(90,110,190);
		ellipse(4, -5, 22, 11);
		fill(255,80,80);
		ellipse(-17, -1, 5, 5);
		pop();
	});
}

function drawParty() // everybody from the adventure comes to celebrate
{
	if(!desertProgress.mummyBeaten || !isInView(15250, 760))
	{
		return;
	}
	var f = frameCount;
	stroke(120,80,60);
	strokeWeight(3);
	noFill();
	for(var i=0; i<5; i++) // flags and lights on a line
	{
		arc(14950 + i*160, 780, 160, 60, 0, PI);
	}
	noStroke();
	for(var i=0; i<40; i++)
	{
		var t = (i % 8)/8;
		var c = [[255,90,110], [255,214,80], [90,210,255], [130,255,150]][i % 4];
		fill(c[0], c[1], c[2]);
		var x = 14870 + i*20;
		triangle(x, 780 + 30*sin(PI*((i % 8) + 0.5)/8), x + 16, 780 + 30*sin(PI*((i % 8) + 0.5)/8), x + 8, 802 + 30*sin(PI*((i % 8) + 0.5)/8));
	}
	drawPharaohCat(14890, DUNE_Y, 1.1, true);
	push(); // a robot from level 1
	translate(14975, DUNE_Y - 40 - abs(sin(f*0.11))*20);
	fill(255,140,0);
	ellipse(0, 0, 50, 50);
	rect(-14, 22, 9, 16, 3);
	rect(5, 22, 9, 16, 3);
	fill(154,205,50);
	rect(-17, -12, 34, 25, 5);
	fill(255);
	ellipse(-7, -3, 9, 9);
	ellipse(7, -3, 9, 9);
	fill(0);
	arc(0, 4, 15, 9, 0, PI);
	pop();
	push(); // a penguin from level 2
	translate(15055, DUNE_Y - abs(sin(f*0.13 + 1))*16);
	rotate(0.1*sin(f*0.13));
	fill(40,46,70);
	ellipse(0, -28, 38, 56);
	fill(255);
	ellipse(2, -23, 25, 42);
	ellipse(-6, -42, 8, 8);
	ellipse(7, -42, 8, 8);
	fill(0);
	ellipse(-5, -42, 4, 4);
	ellipse(8, -42, 4, 4);
	fill(255,170,50);
	triangle(-4, -38, 6, -38, 1, -30);
	ellipse(-9, -2, 15, 7);
	ellipse(9, -2, 15, 7);
	pop();
	drawBlob(15140, DUNE_Y, 1, [255,110,170], 1, true);
	drawCrystalFolk(15210, DUNE_Y, 1, [120,230,255], 2, true);
	push();
	translate(15285, DUNE_Y - 26 - abs(sin(f*0.12 + 2))*18);
	drawOneAlien(1.15, true, 1);
	pop();
	drawFloof(15365, DUNE_Y, 1, [255,214,120], 3, true, false);
	drawCamel(15610, DUNE_Y, [206,150,92], f*0.2, 0);
}

function drawFireworks()
{
	var c = desert;
	if(!desertProgress.mummyBeaten || c.x < PYRAMID_TO)
	{
		return;
	}
	noStroke();
	for(var i=0; i<4; i++)
	{
		var t = (frameCount + i*34) % 130;
		var n = floor((frameCount + i*34)/130)*3 + i;
		var x = 120 + (n*271) % 800;
		var y = 100 + (n*97) % 130;
		var col = [[255,110,130], [255,226,110], [120,220,255], [180,255,140], [220,150,255]][n % 5];
		if(t < 34)
		{
			fill(255,240,190);
			ellipse(x, lerp(420, y, t/34), 5, 12);
			continue;
		}
		var k = (t - 34)/96;
		fill(col[0], col[1], col[2], 255*(1 - k));
		for(var j=0; j<22; j++)
		{
			var away = (j % 2 ? 90 : 56)*sqrt(k);
			drawSoulStar(x + away*cos(j*0.571), y + away*sin(j*0.571) + 40*k*k, 6*(1 - k) + 1.5);
		}
	}
}

function drawSandstorm()
{
	var c = desert;
	var see = min(1, abs(c.wind)/4) + (getStorm() == 1 ? 0.25 : 0);
	if(see < 0.04)
	{
		return;
	}
	noStroke();
	fill(226,172,96,95*see);
	rect(0, 0, width, height);
	stroke(255,232,180,170*see);
	strokeWeight(2.5);
	for(var i=0; i<46; i++)
	{
		var x = 1100 - ((frameCount*(15 + i % 7*2) + i*97) % 1250);
		var y = (i*83) % 576 + 12*sin(frameCount*0.05 + i);
		line(x, y, x + 34 + i % 5*12, y - 3);
	}
	noStroke();
}

function drawDesertPuffs()
{
	var c = desert;
	noStroke();
	for(var i=c.pops.length-1; i>=0; i--)
	{
		var p = c.pops[i];
		p.time += 1;
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 16 - p.time*0.25, 16 - p.time*0.25);
		if(p.time > 40)
		{
			c.pops.splice(i, 1);
		}
	}
	for(var i=c.hits.length-1; i>=0; i--)
	{
		var h = c.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(60,20,10);
		strokeWeight(3);
		fill(255,110,100);
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			c.hits.splice(i, 1);
		}
	}
}

function drawDesertHint(x, y, words)
{
	var half = 230; // stays on the screen and below the objective
	drawHint(constrain(x, half - scrollPos, width - half - scrollPos), max(y, desert.camera_y + (desert.message > 0 ? 235 : 135)), words);
}

function drawDesertHints()
{
	var c = desert;
	if(gameState != 'playing' || c.dead > 0 || isFlying)
	{
		return;
	}
	if(!desertProgress.hasBoomerang)
	{
		drawDesertHint(c.x < 330 ? 260 : 500, 830, c.x < 330 ? "The last adventure! Find 3 golden scarabs" : "Take the boomerang!");
	}
	else if(c.sink > 4)
	{
		drawDesertHint(c.x, 850, "Quicksand! Press Jump again and again to get out");
	}
	else if(getStorm() > 0)
	{
		drawDesertHint(c.x, 800, "Sandstorm! Hold Down so the wind can't push you");
	}
	else if(c.x > 7060 && c.x < 7900 && !c.block.isLocked)
	{
		drawDesertHint(7500, 850, "Push the stone block onto the red plate");
	}
	else if(c.x > 7600 && c.x < 8120 && !desertProgress.scarabs[0])
	{
		drawDesertHint(7880, 710, "Jump from the block up to the scarab");
	}
	else if(c.x > 8230 && c.x < 8420 && c.rope < 0)
	{
		drawDesertHint(8330, 780, "Jump to the rope, then hold right to leap to the next one");
	}
	else if(c.x > 9480 && c.x < 10250 && c.struck < 3 && !desertProgress.scarabs[1] && c.message == 0)
	{
		drawDesertHint(9700, 885, "Hit the signs in the same order as the picture");
	}
	else if(c.x > 13060 && c.x < 13300 && countScarabs() < 3)
	{
		drawDesertHint(c.x, 800, "The pharaoh's door needs all 3 scarabs");
	}
	else if(c.mummy.state == 'open' && c.message == 0)
	{
		drawDesertHint(c.x, c.y - 130, "He's dizzy! Hit the red stone");
	}
	else if(desertProgress.mummyBeaten && c.x < 14700 && c.message == 0)
	{
		drawDesertHint(14560, 800, "Everybody is waiting outside!");
	}
}

function drawDesertItems() // coins, energy and the objective.
{
	push();
	noStroke();
	fill(60,30,24,190);
	rect(8, 10, 172, 54, 10);
	fill(255);
	textSize(32);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 48);
	drawSeaBar(68, desert.energy, false);
	fill(60,30,24,215);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	var n = countScarabs();
	var isDone = desertProgress.mummyBeaten;
	text(isDone ? "Objective complete!" : (n == 3 ? "Objective: wake the pharaoh" : "Objective: find the golden scarabs"), 200, 32);
	text(isDone ? "Go to the party!" : (n == 3 ? "Unwrap the mummy" : "Golden scarabs"), 200, 57);
	for(var i=0; i<3; i++)
	{
		if(desertProgress.scarabs[i])
		{
			push();
			translate(400 + i*30, 55);
			drawGoldScarab(0.55);
			pop();
		}
		else
		{
			fill(130,84,60);
			ellipse(400 + i*30, 54, 17, 20);
		}
	}
	if(isFightingMummy())
	{
		fill(60,30,24,225);
		rect(362, 540, 300, 28, 10);
		for(var i=0; i<MUMMY_LIVES; i++)
		{
			fill(i < desert.mummy.lives ? color(232,220,186) : color(120,80,60));
			rect(374 + i*47, 547, 40, 14, 4);
		}
	}
	if(desert.message > 0)
	{
		textAlign(CENTER);
		fill(60,30,24,235);
		rect(width/2 - 310, 150, 620, 54, 14);
		fill(255,232,170);
		textSize(22);
		text(desert.words, width/2, 185);
	}
	pop();
}
