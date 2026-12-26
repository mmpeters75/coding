// All the news. {c} = company name. Numbers are percent price moves.

// Clues are published days ahead. `right` is the source's REAL hit rate in the
// engine, and it is shown to the player, so weighing sources is a true skill.
const SOURCES = {
  solid: { right: .75, label: 'Right about 3 times in 4' },
  okay:  { right: .6,  label: 'Right about 6 times in 10' },
  shaky: { right: .25, label: 'Right about 1 time in 4' },
};

// [sector, source quality, source, clue, lean%, headline if right, headline if wrong]
const SECTOR_CLUES = [
  ['tech','solid','Tech Trade Council','Back-to-school laptop orders look much bigger than last year',4,'Laptop orders smash records','Laptop orders turn out to be a dud'],
  ['tech','okay','Capitol Reporter','Lawmakers are leaning toward strict new rules for apps',-5,'Strict new app rules pass','App rules voted down at the last minute'],
  ['games','solid','Game Retail Survey','Stores say holiday game pre-orders are way up',4,'Game sales hit an all-time high','Players cancel pre-orders in droves'],
  ['games','okay','Showbiz Weekly','Writers may go on strike, freezing new shows and games',-5,'Writers walk out, studios go dark','Writers and studios strike a deal'],
  ['food','solid','National Weather Office','Perfect growing weather should make ingredients cheaper',4,'Huge harvest makes ingredients cheap','Surprise frost ruins the harvest'],
  ['food','okay','Farm Report','A crop disease is spreading, and wheat may get expensive',-4,'Wheat prices jump, food makers squeezed','Crop disease contained, wheat stays cheap'],
  ['style','solid','Mall Foot-Traffic Index','Shopping malls are the busiest they have been in years',4,'Clothing sales soar','Shoppers were only browsing'],
  ['style','okay','Shipping News','Dock workers may strike, leaving clothes stuck at sea',-5,'Port strike strands a season of clothes','Port strike called off'],
  ['health','solid','Medical Journal','A big study is expected to back everyday health tracking',4,'Study says health gadgets save lives','Study finds no benefit from health gadgets'],
  ['health','okay','Capitol Reporter','A bill to cap medicine prices is gaining votes',-5,'Medicine price cap becomes law','Medicine price cap fails'],
  ['energy','solid','National Weather Office','A brutal cold snap is coming, so heating use should spike',4,'Cold snap sends energy demand soaring','Cold snap fizzles into mild sunshine'],
  ['energy','okay','Oil Desk Daily','Oil countries may pump more, pushing energy prices down',-5,'Oil floods the market, prices sink','Oil countries keep the taps closed'],
  ['travel','solid','Airport Bookings Tracker','Vacation bookings are running far ahead of last year',4,'Vacation rush fills planes and hotels','Wave of cancellations hits travel'],
  ['travel','okay','Air Traffic Union','Air traffic controllers are threatening to walk out',-5,'Controllers walk out, flights grounded','Controllers reach a deal, flights on time'],
  ['money','solid','Bank Watchdog','Early results show banks passing their yearly safety test',3,'Banks ace their safety test','Shock result: banks stumble in safety test'],
  ['money','okay','Money Matters','More people are falling behind on their loans',-4,'Missed loan payments pile up at banks','Borrowers catch up on their loans'],
  ['home','solid','Builders Association','Permits for new houses are jumping',4,'New home building takes off','Home building stalls despite permits'],
  ['home','okay','Lumber Ledger','Lumber is running short, which makes building pricier',-4,'Lumber shortage bites','Lumber mills catch up, shortage over'],
  ['space','solid','Space Agency Insider','The space agency is close to approving a giant budget',5,'Giant space budget approved','Space budget slashed'],
  ['space','okay','Factory Floor Magazine','Factories may delay their robot orders until next year',-5,'Robot orders dry up','Factories go ahead with robot orders'],
];

const COMPANY_CLUES = [
  ['solid','Product Testers Lab','Early reviews of the next {c} product are glowing',8,'{c} launch is a hit','{c} launch flops despite the early buzz'],
  ['solid','Court Records','{c} looks likely to lose a big lawsuit',-8,'{c} loses lawsuit and must pay up','{c} wins its lawsuit'],
  ['okay','Business Wire','{c} is in talks for a major partnership',8,'{c} signs a major partnership','{c} partnership talks collapse'],
  ['okay','Supply Chain Blog','{c} may be running out of a key part',-8,'{c} halts production over missing parts','{c} finds a new supplier just in time'],
  ['okay','Jobs Board Tracker','{c} is hiring like crazy, which often means growth',7,'{c} announces a big expansion','{c} freezes hiring'],
  ['solid','Customer Survey','Customers say they are leaving {c}',-7,'{c} admits it is losing customers','{c} wins its customers back'],
];

const RUMORS = [
  ['a StonkTok video with 4M views','{c} is about to be bought by a giant!!','{c} really is being bought','{c} says nobody is buying it'],
  ['an anonymous forum post','{c} has a secret invention that changes everything','{c} unveils a surprise invention','{c} has no idea what the internet is talking about'],
  ['somebody\'s cousin','{c} is going to the moon, trust me','{c} jumps on a surprise mega-order','{c} remains firmly on Earth'],
  ['a blurry screenshot','{c} is teaming up with a huge celebrity','{c} confirms its celebrity deal','Celebrity has never heard of {c}'],
];

const MARKET_CLUES = [
  ['solid','Economist Panel','The central bank is expected to cut interest rates',1.6,'Interest rates cut, stocks cheer','No rate cut! Markets sulk'],
  ['solid','Economist Panel','The central bank is expected to raise interest rates',-1.6,'Interest rates raised, stocks slip','Rates left alone, stocks jump'],
  ['okay','Jobs Report Preview','The jobs report is expected to be strong',1.5,'Strong jobs report lifts the market','Weak jobs report spooks the market'],
  ['okay','Price Watch','Prices in stores may be rising faster than hoped',-1.5,'Inflation comes in hot, stocks fall','Inflation cools, stocks rally'],
];

// Surprises. Nobody gets a warning.
const SHOCKS_GOOD = {
  tech: ['{c} app tops the download charts overnight','{c} lands a giant government contract'],
  games: ['A {c} release goes viral with streamers','{c} breaks its weekend sales record'],
  food: ['A new {c} flavor sells out nationwide','{c} snack becomes a lunchroom craze'],
  style: ['A pop star wears {c} on stage','{c} sells out its new line in nine minutes'],
  health: ['{c} gets the green light from regulators','{c} trial results beat every forecast'],
  energy: ['{c} makes a surprise breakthrough','{c} wins a contract to power a whole city'],
  travel: ['{c} is voted best in the world by travelers','{c} opens in twelve new countries'],
  money: ['{c} signs up a million new customers','{c} pays off its debts early'],
  home: ['{c} goes viral on home makeover shows','{c} wins a deal with a national chain'],
  space: ['{c} nails a history-making test','{c} wins a space agency contract'],
};
const SHOCKS_BAD = {
  tech: ['{c} goes offline for 14 hours','{c} leaks user data'],
  games: ['{c} launch is full of bugs','{c} delays its biggest title by a year'],
  food: ['{c} recalls products after a factory mix-up','A lizard is found at a {c} plant'],
  style: ['{c} designer quits mid-show','{c} warehouse floods'],
  health: ['{c} trial fails','{c} product pulled for safety checks'],
  energy: ['{c} site shut down after an accident','{c} equipment fails in a storm'],
  travel: ['{c} booking system crashes on a holiday weekend','{c} strands thousands of customers'],
  money: ['{c} is hit by hackers','{c} loses money on a very bad bet'],
  home: ['{c} products recalled for wobbling','{c} loses its biggest customer'],
  space: ['{c} prototype explodes (nobody hurt)','{c} loses contact with its newest machine'],
};
const SCANDALS = [
  '{c} boss caught making up sales numbers',
  '{c} accused of faking five-star reviews',
  '{c} boss resigns after secret recordings leak',
  '{c} investigated for cheating on its taxes',
  '{c} caught dumping waste in a river',
  '{c} bought a yacht with company money',
];
const HYPE = [
  '{c} becomes a meme and the internet piles in',
  'Influencers cannot stop talking about {c}',
  'Forum users vow to send {c} to the moon',
];
const CASH_CRUNCH = [
  '{c} is running out of money',
  '{c} lays off half its staff as cash dries up',
];
// [headline, explanation, {sector: %}]
const DISASTERS = [
  ['Hurricane slams the coast','Flights and hotels are shut. Repair supplies are suddenly in demand.',{travel:-6,energy:-3,money:-2,home:3}],
  ['Volcano grounds flights on two continents','Ash clouds close airports for days.',{travel:-8,food:-2}],
  ['Earthquake halts chip factories','Anything with a computer inside just got harder to make.',{space:-5,tech:-4,games:-2}],
  ['Wildfires cut power lines','Power companies face repairs and lawsuits.',{energy:-5,home:-3,money:-2}],
  ['Drought dries up farmland','Ingredients are suddenly scarce and pricey.',{food:-5,energy:-1}],
  ['Nasty flu season arrives early','People stay home, and stock up on medicine.',{health:5,travel:-4,style:-2,games:2}],
  ['Solar storm knocks out satellites','A burst of energy from the sun fries electronics in orbit.',{space:-6,tech:-2}],
];
// [headline, explanation, market %, mood change]
const MACRO = [
  ['Trade fight breaks out between big countries','New taxes on imports make almost everything cost more.',-2.4,-10],
  ['Trade deal signed','Cheaper imports are good news for most companies.',2.0,8],
  ['Shoppers are feeling rich','People are spending more on treats and trips.',1.3,14],
  ['Shoppers get nervous','Families cut back on fun stuff first and groceries last.',-1.4,-14],
  ['Big investors panic-sell','No clear reason. Fear spreads quickly in a market.',-2.8,-9],
  ['Everyone suddenly wants in','No clear reason. Excitement spreads quickly too.',2.3,9],
  ['Government shuts down over budget fight','Uncertainty makes investors jumpy.',-1.7,-6],
];
