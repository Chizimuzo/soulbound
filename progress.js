// ------------------------------------------------------------
// WHICH LEVELS CAN BE PLAYED
// While testing, every level is open and F turns flying on.
// In the finished game a level opens when the one before it is complete.
// ------------------------------------------------------------
var isTesting = true; // change this to false when the game is ready
var LAST_LEVEL = 10;
var unlockedLevel = 1; // the highest level the player has reached

function canPlayLevel(number)
{
	return number >= 1 && number <= LAST_LEVEL && (isTesting || number <= unlockedLevel);
}

function unlockLevel(number)
{
	if(number <= unlockedLevel || number > LAST_LEVEL)
	{
		return;
	}
	unlockedLevel = number;
	try
	{
		localStorage.setItem('platformer-unlocked', String(number)); // remembered for the next time
	}
	catch(e) {} // some browsers do not allow this
}

function loadUnlocked()
{
	try
	{
		unlockedLevel = constrain(int(localStorage.getItem('platformer-unlocked') || 1), 1, LAST_LEVEL);
	}
	catch(e) {}
}

function setTesting(isOn) // switches between testing and the finished game
{
	isTesting = isOn;
	isFlying = false;
	goToLevel(canPlayLevel(level) ? level : unlockedLevel);
}
