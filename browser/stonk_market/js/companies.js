// The Stonk 100: ten industries, ten invented companies each.
// pe / growth / margin are "typical for this industry"; mood and rate say how
// strongly the industry reacts to shopper mood and the wider economy.
const SECTORS = [
  { id: 'tech',   name: 'Tech & Apps',    emoji: '💻', pe: 28, growth: .14, margin: .20, vol: 1.1, beta: 1.2, mood: .5 },
  { id: 'games',  name: 'Games & Shows',  emoji: '🎮', pe: 24, growth: .11, margin: .16, vol: 1.1, beta: 1.1, mood: 1.0 },
  { id: 'food',   name: 'Food & Drink',   emoji: '🍔', pe: 19, growth: .05, margin: .10, vol: .75, beta: .6, mood: -.2 },
  { id: 'style',  name: 'Fashion',        emoji: '👟', pe: 20, growth: .07, margin: .12, vol: 1.0, beta: 1.1, mood: 1.5 },
  { id: 'health', name: 'Health',         emoji: '🩺', pe: 22, growth: .08, margin: .17, vol: .9, beta: .7, mood: -.4 },
  { id: 'energy', name: 'Energy',         emoji: '⚡', pe: 12, growth: .04, margin: .11, vol: .9, beta: .8, mood: -.3 },
  { id: 'travel', name: 'Travel',         emoji: '✈️', pe: 16, growth: .07, margin: .09, vol: 1.0, beta: 1.2, mood: 1.3 },
  { id: 'money',  name: 'Banks & Money',  emoji: '🏦', pe: 11, growth: .04, margin: .24, vol: .8, beta: 1.0, mood: .2 },
  { id: 'home',   name: 'Homes & Stuff',  emoji: '🛋️', pe: 14, growth: .04, margin: .09, vol: .85, beta: .9, mood: .8 },
  { id: 'space',  name: 'Space & Robots', emoji: '🚀', pe: 35, growth: .20, margin: .12, vol: 1.3, beta: 1.4, mood: .1 },
];

// ticker | name | logo | personality | size 1-3 | what it does
// personality: s steady, n normal, g fast-growing, v struggling, r risky and losing money
const COMPANY_LINES = {
  tech: `
BARN|ByteBarn|🐄|s|3|Stores everyone's photos, files and forgotten homework.
PIGN|Pigeonly|🐦|n|3|Group chat app. Famous for its angry pigeon stickers.
NAPP|NapTime Labs|😴|g|2|Sleep-tracking apps that politely judge your bedtime.
LOOP|Loopdeloop|🌀|g|3|Short videos that are very hard to stop watching.
CLWN|ClownCar Computing|🤡|v|1|Makes budget laptops. The hinges have a reputation.
MAPL|Maplewise|🗺️|n|2|Maps that warn you about traffic, hills and geese.
PASS|Password123|🔑|s|2|Online security, despite the name.
QBIT|Qubitty|🐱|r|1|Quantum computers. Might change the world, might not turn on.
ECHO|Echo Chamber|📣|v|2|An aging social network, mostly used by your uncle.
BRNY|Brainy Bot|🧠|r|2|Homework-helper AI. Popular, but costs a fortune to run.`,
  games: `
GOBL|Goblin Forge|👺|g|2|Fantasy games with suspiciously good loot.
PIXL|Pixel Pickle|🥒|n|2|Cozy farming games for people who are stressed.
COUC|CouchFlix|🍿|s|3|Streams movies. Asks if you are still watching.
BOOP|Boop Toys|🧸|s|2|Squishy toys and the cartoons that sell them.
LAGG|LagZero|🎧|n|1|Headsets and keyboards with far too many lights.
KRKN|Kraken Arcade|🐙|v|1|Runs arcades in malls. Fewer malls every year.
DRGN|DragonDrop|🐉|r|1|Virtual reality headsets. Bring a bucket.
TIKT|TicketGoblin|🎟️|n|2|Sells concert tickets, plus fees, plus fees on the fees.
WOOF|Woofball League|🏈|s|2|Professional sports, but every player is a dog.
SPIN|SpinCycle Music|🎵|g|3|Music streaming with a scarily accurate mood mix.`,
  food: `
BRGR|Burger Baron|🍔|s|3|Burgers in every town, and most airports.
BOBA|Boba Fête|🧋|g|2|Bubble tea shops opening faster than you can sip.
CRNH|Crunchwell|🥣|s|3|Breakfast cereals since 1922.
TACO|Taco Tuesday Inc.|🌮|n|2|Open seven days a week. The name is a sore subject.
FIZZ|Fizzwick|🥤|s|3|Sodas, sparkling waters and one cursed pickle cola.
PZZA|Pizza Orbit|🍕|n|2|Pizza delivery in 25 minutes, usually.
KALE|Kale Yeah|🥬|r|1|Vegan snacks. Loved by critics, less so by snackers.
CHOC|Cocoa Loco|🍫|n|2|Chocolate bars. Depends heavily on cocoa prices.
SPUD|Spudnik|🥔|v|1|Frozen fries in a world going fresh.
NOOD|Noodle Doodle|🍜|g|1|Instant noodles with fancy flavors and cute cups.`,
  style: `
SOLE|SoleMate|👟|g|3|Sneakers people line up overnight to buy.
HDDY|Hoodwinked|🧥|n|2|Hoodies. Just hoodies. Very good hoodies.
GLAM|Glamburger|💄|n|2|Makeup sold by influencers with great lighting.
SOCK|Sock Exchange|🧦|s|1|Sends you socks every month. Oddly profitable.
DNIM|Denim & Gloom|👖|v|2|Jeans brand your parents wore. Waiting for a comeback.
SHDE|Throwing Shade|🕶️|n|1|Sunglasses for indoors, outdoors and drama.
THRF|Thriftopia|♻️|g|2|Resale app for second-hand clothes.
LUXE|Maison Fancé|👜|s|3|Handbags that cost more than a car.
CROQ|Croqodile|🐊|n|2|Ugly foam shoes. Somehow cool again.
SMRT|SmartyPants|🩳|r|1|Trousers with Wi-Fi. Investors have questions.`,
  health: `
PILL|Pillow Pharma|💊|s|3|Makes medicines for sleep, allergies and headaches.
VACC|Jabberwock Bio|💉|n|2|Vaccines and the tiny bandages that go with them.
GENE|GeneGenie|🧬|r|2|Edits genes to cure rare diseases. No product yet.
TOOF|Tooftopia|🦷|n|1|Braces and aligners with a friendly app.
FITT|Flex Appeal Gyms|🏋️|v|1|Gyms where most members never show up.
DRRX|Dr. Robot|🩺|g|2|Video doctor visits, no waiting room.
BAND|Boo-Boo Brands|🩹|s|2|Bandages, sunscreen and cough syrup.
VITA|VitaMania|🍊|n|1|Gummy vitamins that taste a little too good.
HART|HeartBeep|❤️|g|2|Smart watches that spot heart trouble early.
SPEC|Spectacle|👓|s|2|Glasses, eye tests and contact lenses.`,
  energy: `
SUNY|Sunny Side Up|☀️|g|2|Solar panels for roofs, buses and backpacks.
WIND|Big Fan Energy|🌬️|n|2|Giant wind farms run by people who love puns.
DINO|Dino Juice Oil|🦕|s|3|Pumps oil out of the ground, like it has for 90 years.
VOLT|Voltergeist|👻|g|2|Batteries for cars and power grids.
GRID|GridLock Power|🔌|s|3|Keeps the lights on in eleven states.
COAL|Old King Coal|⛏️|v|1|Coal mines. Cheap for a reason, maybe.
NUKE|Glow Worm Nuclear|☢️|n|2|Nuclear plants. Very safe, very tired of jokes.
FUSN|Fusion Confusion|🌟|r|1|Fusion power. Always ten years away.
GASS|PassGas|⛽|n|2|Natural gas pipelines. They know about the name.
CHRG|PlugAlong|🔋|n|1|Charging stations for electric cars.`,
  travel: `
FLAP|FlapJack Air|✈️|n|3|Budget airline. The pancakes are free, the seats are not.
CRUZ|Snooze Cruise|🛳️|v|2|Cruise ships with a lot of loans to pay back.
NEST|CrashPad|🏠|g|3|Rent a stranger's treehouse for the weekend.
SCUT|Scoot Scoot|🛴|r|1|Rental scooters, many of them now in rivers.
HOTL|Hotel Très Bien|🛎️|s|2|Hotels with tiny soaps and huge breakfasts.
PARK|ThrillVille|🎢|n|2|Theme parks. The churros make most of the money.
LUGG|LuggageBuddy|🧳|n|1|Suitcases that follow you like a duckling.
TRAN|Choo Choice|🚆|s|2|High-speed trains between big cities.
RIDE|Hopalong|🚕|g|2|Ride-hailing app. Your driver has opinions.
CAMP|Glampire|🏕️|n|1|Fancy tents for people scared of nature.`,
  money: `
VLTT|Vaulty Towers Bank|🏦|s|3|A giant bank with a giant legal department.
PIGY|PiggyPay|🐷|g|2|Send money to friends, with emoji.
OOPS|Oopsie Insurance|☂️|s|2|Insurance for cars, homes and clumsy people.
WAGG|WagCoin|🐶|r|1|Crypto exchange. Runs mostly on vibes.
LOAN|LoanWolf|🐺|v|1|Lends to people other banks turn down.
SAVE|Acorn & Daughters|🐿️|s|2|Old family bank. Boring on purpose.
CARD|Swipe Right|💳|n|3|Credit cards. Earns a bit on every purchase.
TAXX|TaxiDermy|🧾|n|1|Software that does your taxes and stuffs your receipts.
FUND|Nest Egghead|🥚|n|2|Manages retirement savings for millions.
MINT|MintCondition|🪙|n|1|Prints money, legally, for forty countries.`,
  home: `
SOFA|Sofa So Good|🛋️|n|2|Flat-pack couches with one screw missing.
HAMR|HammerTime|🔨|s|3|Hardware stores the size of a small country.
BRIK|Brick Bros|🧱|n|2|Builds new houses, mostly in the suburbs.
PLNT|Plant Parenthood|🪴|g|1|Houseplants by mail, with replacement guarantees.
VACU|Suck It Up|🧹|n|2|Robot vacuums that fear socks.
SOAP|Good Clean Fun|🧼|s|3|Soap, detergent and paper towels.
CNDL|Wick & Wax|🕯️|v|1|Candle stores. All the smells at once.
PETS|Fur Real|🐾|g|2|Everything for pets who think they are people.
SMOT|SmartToast|🍞|r|1|Toasters that need software updates.
GRDN|Lawn & Order|🌻|n|1|Mowers, seeds and very serious hedge clippers.`,
  space: `
RCKT|Rocket Surgery|🚀|g|3|Reusable rockets. Most of them come back.
MOON|MoonPie Mining|🌕|r|1|Plans to mine the moon. Has not visited the moon.
ROBO|Robo Butler|🤖|g|2|Robots for warehouses, and one that folds laundry.
SATL|Sat Nap|🛰️|n|2|Satellite internet for boats, farms and deserts.
DRON|Dronely|🚁|g|1|Delivery drones. Dogs hate them.
ALEN|Area 52|👽|v|2|Defense gadgets. Not allowed to say which.
ASTR|AstroNot|👩‍🚀|r|1|Space tourism. Tickets sold: many. Trips flown: few.
CHIP|Chip Off the Block|🔬|g|3|Makes the computer chips inside everyone's robots.
GEAR|Grease Monkey Gears|⚙️|s|2|Motors and gears. Everyone who builds robots buys these.
STAR|Stargazer Optics|🔭|n|1|Telescopes and cameras for satellites.`,
};

const COMPANIES = SECTORS.flatMap((s, si) =>
  COMPANY_LINES[s.id].trim().split('\n').map(line => {
    const [ticker, name, emoji, style, size, about] = line.split('|');
    return { ticker, name, emoji, style, size: +size, about, sector: si };
  }));
COMPANIES.forEach((c, i) => { c.id = i; });
const FUND_ID = COMPANIES.length; // the index fund trades like a 101st stock
