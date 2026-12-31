// The Stonk 300: fifteen industries, twenty invented companies each.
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
  { id: 'cars',   name: 'Cars & Trucks',       emoji: '🚗', pe: 13, growth: .05, margin: .08, vol: 1.1, beta: 1.2, mood: 1.0 },
  { id: 'shops',  name: 'Stores & Shopping',   emoji: '🛒', pe: 20, growth: .06, margin: .07, vol: .85, beta: .8, mood: .7 },
  { id: 'ship',   name: 'Shipping & Delivery', emoji: '📦', pe: 17, growth: .06, margin: .12, vol: .9, beta: 1.0, mood: .6 },
  { id: 'power',  name: 'Power & Water',       emoji: '💡', pe: 18, growth: .03, margin: .14, vol: .6, beta: .4, mood: -.6 },
  { id: 'rocks',  name: 'Rocks & Metals',      emoji: '⛏️', pe: 13, growth: .04, margin: .13, vol: 1.05, beta: 1.0, mood: -.1 },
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
BRNY|Brainy Bot|🧠|r|2|Homework-helper AI. Popular, but costs a fortune to run.
WIFI|Wi-Fight|📶|n|2|Routers that end family arguments about slow internet.
TABS|Too Many Tabs|🗂️|n|2|A web browser that never judges you.
CLIK|Clickety Clack|⌨️|s|1|Keyboards so loud your whole house knows you are typing.
FROG|Snapdraggin|📸|g|2|Photo filters that turn everyone into a frog.
GLCH|Glitch Please|🐞|n|1|Finds bugs in other companies' apps.
ZIPP|Zip File Zoo|🗜️|s|2|Squishes giant files into tiny ones.
LOGN|Forgot Login|🙈|g|1|Lets you sign in with your face, even when grumpy.
FLOP|Floppy Disco|💾|v|1|Still sells storage gadgets from the 1990s.
CHAT|Chatterbox AI|💬|r|1|Talking computers that will not stop talking.
DATA|Data Nugget|🍗|g|3|Turns mountains of numbers into bite-size charts.`,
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
SPIN|SpinCycle Music|🎵|g|3|Music streaming with a scarily accurate mood mix.
SHFL|Shuffle Kingdom|🃏|s|2|Trading cards hidden in very shiny packs.
BLOK|Blockhead Studios|🧱|g|3|Build anything out of blocks. Mostly castles.
POPC|Popcorn Panic|🎬|v|2|Movie theaters with sticky floors.
RACE|Turbo Turtle|🐢|n|1|Racing games starring very slow animals.
QUIZ|Quizzy Rascal|❓|n|1|Trivia games that settle family feuds.
BNND|Garage Banned|🎸|n|1|Guitars, drums and apologies to the neighbors.
PUZL|Missing Piece|🧩|s|1|Puzzles. The last piece is always under the couch.
TOON|Toon Lagoon|🦆|n|3|Cartoons, toys and a very famous duck.
ESPT|Thumb Wars|👍|r|1|Pro gaming leagues still looking for a profit.
DICE|Roll Models|🎲|g|1|Board games with 40-page rulebooks.`,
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
NOOD|Noodle Doodle|🍜|g|1|Instant noodles with fancy flavors and cute cups.
MILK|Moo Point|🥛|s|2|Milk, butter and cheese from polite cows.
BRED|Loaf Actually|🍞|s|2|Sliced bread, the greatest thing since itself.
SUSH|Sushi Whoosh|🍣|g|1|Sushi that arrives on a tiny train.
PCKL|Kind of a Big Dill|🥒|n|1|Pickles in every size, including alarming.
COFE|Brewed Awakening|☕|n|3|Coffee shops on every other corner.
NUTS|Aw Nuts|🥜|s|1|Peanuts, almonds and squirrel lawsuits.
ICEE|Brain Freeze|🍦|n|2|Ice cream. Sales melt in the winter.
EGGS|Eggcellent|🥚|n|1|Eggs. The price is always cracking news.
HOTS|Sweat Sauce|🌶️|g|1|Hot sauces with warning labels.
LABM|Mystery Meatless|🧫|r|1|Burgers grown in a lab. Still very expensive.`,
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
SMRT|SmartyPants|🩳|r|1|Trousers with Wi-Fi. Investors have questions.
HATT|Mad Hatters|🎩|n|1|Hats for people with something to say.
RING|Bling Ring|💍|n|2|Jewelry sparkly enough to signal planes.
PUFF|Puffin Stuff|🐧|g|2|Puffy coats that make you look like a marshmallow.
TIES|Ties the Limit|👔|v|1|Neckties, in a world of T-shirts.
YOGA|Stretchy Pantz|🧘|g|3|Yoga pants worn mostly on couches.
BAGZ|Back to Pack|🎒|s|2|Backpacks with forty secret pockets.
TICK|Watch Out|⌚|n|2|Wristwatches for people who own phones.
PJAM|Pajama Drama|🛌|n|1|Pajamas you can wear to the store. Allegedly.
INKD|Temporary Insani-Tee|👕|n|1|T-shirts with jokes on them.
GLOW|Glow Getters|✨|r|1|Light-up shoes for grown-ups. Bold plan.`,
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
SPEC|Spectacle|👓|s|2|Glasses, eye tests and contact lenses.
SNOT|Snot Funny|🤧|s|2|Tissues and cold medicine.
HOSP|Get Well Soonish|🏥|n|3|Hospitals in thirty states.
XRAY|See-Through Systems|🩻|s|2|X-ray machines and scanners.
GERM|Germinator|🧴|n|1|Hand soap with an action-hero mascot.
SLEP|Snore Losers|💤|g|1|Masks that stop snoring. Families rejoice.
BLUD|Type O Positive|🩸|n|2|Runs the labs that test your blood.
HEAR|Say What|👂|n|1|Tiny hearing aids.
CURE|Fingers Crossed Bio|🤞|r|1|One big medicine idea, still being tested.
SURE|Bill of Health|📋|s|3|Health insurance, with paperwork.
BONE|Humerus Medical|🦴|g|2|New hips, new knees and old jokes.`,
  energy: `
SUNY|Sunny Side Up|☀️|g|2|Solar panels for roofs, buses and backpacks.
WIND|Big Fan Energy|🌬️|n|2|Giant wind farms run by people who love puns.
DINO|Dino Juice Oil|🦕|s|3|Pumps oil out of the ground, like it has for 90 years.
VOLT|Voltergeist|👻|g|2|Batteries for cars and power grids.
COAL|Old King Coal|⛏️|v|1|Coal mines. Cheap for a reason, maybe.
NUKE|Glow Worm Nuclear|☢️|n|2|Nuclear plants. Very safe, very tired of jokes.
FUSN|Fusion Confusion|🌟|r|1|Fusion power. Always ten years away.
GASS|PassGas|⛽|n|2|Natural gas pipelines. They know about the name.
CHRG|PlugAlong|🔋|n|1|Charging stations for electric cars.
WAVE|Making Waves|🌊|r|1|Power from the ocean. Rusts a lot.
LEAK|Pipe Dreams|🛢️|s|3|Pipelines that move oil across the country.
CORN|Corn to Run|🌽|n|1|Turns corn into fuel for cars.
HEAT|Hot Rocks|🌋|g|1|Energy from heat deep underground.
DRIL|Drill Sergeant|🪖|v|2|Rents drilling machines to oil companies.
WOOD|Log Off|🪵|s|1|Firewood and wood pellets.
REFN|Slick Business|🧪|n|3|Turns oil into gas, jet fuel and plastic.
HYDR|Hydro-Gently|💧|r|1|Hydrogen fuel that is not quite ready.
FOSL|Fossil Fool|🐚|n|3|Oil and gas on five continents.
GLOB|Lava Lamp Oil|🫠|v|1|Old oil wells that are slowly running dry.
BATT|Battery Not Included|🪫|g|2|Batteries for everything in the junk drawer.`,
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
CAMP|Glampire|🏕️|n|1|Fancy tents for people scared of nature.
JETT|Jet Lagged|🛩️|n|3|Flights to everywhere, at 5 in the morning.
MAPP|Are We There Yet|🧭|g|2|Trip planning app built for impatient kids.
SKIS|Snow Problem|⛷️|n|2|Ski resorts. Needs actual snow.
BUSS|Bus Stop Hop|🚌|v|1|Long bus trips. Bring snacks.
MOTL|Motel Cheap|🛏️|s|2|Simple rooms by the highway.
DIVE|Shark Bait Tours|🦈|r|1|Swim with sharks. Insurance is pricey.
AQUA|Splash Landing|💦|n|1|Water parks and lost swimsuits.
RENT|Rent-a-Wreck-ish|🔑|v|1|Rental cars with character.
SOUV|Tacky Souvenirs|🗽|n|1|Snow globes from places with no snow.
PASP|Passport to Snacks|🥨|s|1|Runs the shops inside airports.`,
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
MINT|MintCondition|🪙|n|1|Prints money, legally, for forty countries.
COIN|Loose Change|💰|s|2|Turns jars of coins into savings accounts.
STNK|Stonkbroker|📈|g|2|An app for buying stocks, like this game but real.
RICH|Old Money|🎩|s|3|Looks after money for very rich families.
CRED|Extra Credit|💯|n|3|Decides who can be trusted with a loan.
LUCK|Knock on Wood Insurance|🪵|n|2|Covers storms, floods and bad luck.
ATMS|Cash Me Outside|🏧|v|1|Cash machines, in a world of phone payments.
TOKN|Blockhead Chain|⛓️|r|1|Digital money almost nobody accepts.
HOUS|Mortgage Impossible|🏘️|n|2|Loans for buying houses.
SAFE|Safe Bet|🔐|s|1|Safes and deposit boxes.
PAYY|Payday Hooray|💸|g|2|Helps companies pay their workers.`,
  home: `
SOFA|Sofa So Good|🛋️|n|2|Flat-pack couches with one screw missing.
HAMR|HammerTime|🔨|s|3|Hardware stores the size of a small country.
BRIK|Brick Bros|🧱|n|2|Builds new houses, mostly in the suburbs.
PLNT|Postal Plants|🪴|g|1|Houseplants by mail, with replacement guarantees.
VACU|Suck It Up|🧹|n|2|Robot vacuums that fear socks.
SOAP|Good Clean Fun|🧼|s|3|Soap, detergent and paper towels.
CNDL|Wick & Wax|🕯️|v|1|Candle stores. All the smells at once.
PETS|Fur Real|🐾|g|2|Everything for pets who think they are people.
SMOT|SmartToast|🍞|r|1|Toasters that need software updates.
GRDN|Lawn & Order|🌻|n|1|Mowers, seeds and very serious hedge clippers.
LAMP|Lamp Champs|💡|n|1|Lamps for every corner you forgot about.
BEDZ|Mattress Mayhem|🛏️|n|2|Mattresses with a sale every single day.
FRIJ|Chill Factor|🧊|s|3|Fridges, freezers and ovens.
PANT|Watching Paint Dry|🎨|s|2|House paint in 900 shades of white.
TOYL|Royal Flush|🚽|s|2|Toilets fit for a king.
DOOR|Knock Knock Doors|🚪|n|1|Doors, locks and doorbells.
MOPP|Mop Stars|🪣|n|1|Cleaning supplies and catchy ads.
RUGG|Rug Pull|🧶|v|1|Rugs. The name worries investors.
POOL|Pool Party|🏊|g|1|Backyard pools and floating flamingos.
TIDY|Tidy Condor|🦅|g|2|Boxes and shelves for tidy people.`,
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
STAR|Stargazer Optics|🔭|n|1|Telescopes and cameras for satellites.
LASR|Laser Focus|🔦|n|2|Lasers for factories, surgery and cats.
BOLT|Nuts and Volts|🔩|s|2|Parts for almost every robot.
UFOO|Probably a Balloon|🎈|n|1|High-flying balloons that check the weather.
MARS|Mars or Bust|🪐|r|1|Selling land on Mars. Nobody has moved in.
ARMS|Helping Hands|🦾|g|2|Robot arms that build things all night.
JUNK|Space Junk Haulers|🗑️|g|1|Picks up trash in orbit.
BEEP|Beep Boop Systems|📡|s|3|Radios and radar for planes and ships.
CLON|Copy Cat Robotics|🐈|r|1|Robot pets. Real cats are unimpressed.
FUEL|Blast Off Fuels|🔥|n|1|Rocket fuel. No smoking.
SENS|Common Sensors|🌡️|n|3|Sensors that help machines see and feel.`,
  cars: `
ZAPP|Zapmobile|⚡|g|3|Electric cars that go fast and update overnight.
VROM|Vroom & Sons|🚗|s|3|Family cars since your great-grandpa could drive.
TRUK|Big Honkin' Trucks|🛻|n|3|Pickup trucks the size of a small house.
HONK|Honk If You Like Cars|📢|n|2|Sensible cars with very silly horns.
WHEL|Wheely Good Tires|🛞|s|2|Tires. Everybody needs four.
BRAK|Brake a Leg|🛑|s|2|Brakes for half the cars on the road.
MOTO|Easy Rider-ish|🏍️|v|1|Loud motorcycles with aging fans.
USED|Lightly Dented|🚙|n|2|Used cars, honestly described.
AUTO|Look Ma No Hands|🙌|r|2|Self-driving cars that are nearly ready.
SEAT|Hot Seat|💺|n|1|Car seats that warm you, sometimes too much.
OILY|Slippery When Wet|🔧|s|1|Oil changes in ten minutes.
VANN|Vantastic|🚐|n|2|Minivans with room for the whole soccer team.
RUST|Rust Bucket Motors|🥀|v|1|A once-great car brand deep in debt.
LIMO|Fancy Pantsmobile|🎩|s|2|Luxury cars with tiny champagne fridges.
SPRK|Sparky Plugs|🔌|n|1|Spark plugs, for as long as cars need them.
BUGG|Beep Beep Buggies|🏎️|g|1|Dune buggies and go-karts.
TOWW|Tow the Line|🪝|n|1|Tow trucks. Business booms on icy days.
GLAS|Windshield Wonders|🪟|s|1|Fixes the crack before it spreads.
FLYY|Finally Flying Cars|🛸|r|1|Flying cars. This time for sure.
CHSS|Chassis and the Sunshine|🧰|g|2|Builds car frames for other brands.`,
  shops: `
MART|Mega Mega Mart|🛒|s|3|Sells everything, in stores you can get lost in.
BULK|Too Much Mayo|🫙|s|3|Warehouse stores. Everything comes in gallons.
BUCK|Big Buck Bargains|💵|n|2|Nothing costs more than a few dollars.
DART|Bullseye Bill's|🎯|n|3|You went in for milk and left with a lamp.
CLIC|One Click Wonder|🖱️|g|3|Online shopping that is a little too easy.
MALL|Mall Rats|🐀|v|1|Owns shopping malls. Some have shoppers.
SLSH|Corner Store Lore|🏪|s|2|Slushies, snacks and lottery tickets.
BOOK|Shelf Esteem|📚|n|1|Bookstores with excellent chairs.
GROC|Lettuce Shop|🥬|s|2|Grocery stores that mist the vegetables.
GIFT|Regift Shop|🎁|n|1|Gifts for people you barely know.
PETT|Paws and Shop|🐕|g|2|Pet supply stores where dogs pick the toys.
FLEA|Flea Circus Market|🎪|g|1|An app for selling your old stuff.
PRTY|Party Pooper Supply|🎉|v|1|Balloons and streamers, sold by grumpy people.
SAMP|Free Sample Sally|🧀|n|1|Food stores famous for tiny cubes of cheese.
DRUG|Aisle Be Back|💊|n|2|Drugstores with extremely long receipts.
GADG|Gizmo Gorilla|🦍|n|2|TVs, phones and cables you already own.
VEND|Vend Diagram|🥤|n|1|Vending machines that sometimes let go.
CART|Squeaky Wheel|🛍️|g|1|Smart shopping carts that add up the bill.
DRPS|Ten Minute Everything|⏱️|r|1|Groceries in ten minutes, at a loss.
OUTL|Last Season|🏷️|s|2|Famous brands, slightly late, very cheap.`,
  ship: `
BOXX|Box Lunch Logistics|📦|s|3|Brown boxes to every door in the country.
FAST|Overnight Oats Express|🌙|n|3|Planes full of packages, flying while you sleep.
CHOO|Chugga Chugga Rail|🚂|s|3|Freight trains a mile and a half long.
RAIL|Off the Rails|🛤️|s|2|Trains, despite what the name suggests.
SHIP|Ship Happens|🚢|n|2|Giant ships stacked with containers.
PORT|Any Port in a Storm|⚓|n|2|Runs the docks where ships unload.
TRKK|Keep on Truckin'|🚛|n|2|Eighteen-wheelers on every highway.
WARE|Warehouse Party|🏭|g|2|Warehouses where online orders wait.
TAPE|It's a Wrap|🫧|s|1|Tape, boxes and bubble wrap.
BIKE|Pedal to the Metal|🚲|g|1|Bike couriers with incredible calves.
SNAL|Snail Mail Co.|🐌|v|1|Greeting cards and letters. Remember those?
TRAK|Where's My Stuff|📍|g|1|Apps that show where your package is.
COLD|Cool Runnings Freight|❄️|n|1|Refrigerated trucks for food and medicine.
MOVE|Lift With Your Legs|💪|n|1|Movers who are careful with pianos.
LOST|Lost and Pounds|⚖️|v|1|Discount shipping. Check the reviews.
KITE|Air Mail Kites|🪁|r|1|Delivery by giant kite. Depends on wind.
CRAN|Crane Crane Go Away|🏗️|s|1|The cranes that load cargo ships.
PIPE|Tube Dudes|🧵|r|1|Wants to shoot packages through tubes.
PALT|Pallet Cleanser|🪜|n|1|Wooden pallets. Boring, and everywhere.
RTRN|Return to Sender|↩️|g|1|Handles the stuff people send back.`,
  power: `
WATT|Watt's Up Electric|💡|s|3|Electricity for nine million homes.
DRIP|Drip Drop Water|🚰|s|3|Tap water for twelve states.
ZAPS|Shocking Bills|🧾|s|3|Power for big cities in the south.
SEWR|Number Two Utilities|💩|s|2|Sewers. Somebody has to do it.
DAMM|Dam Fine Power|🏞️|s|2|Electricity from rivers and dams.
FLSH|Flush With Cash|🚽|s|1|Cleans water after you are done with it.
POLE|Pole Position|🪧|n|2|Power poles and the wires between them.
METR|Meter Made|🔢|n|1|Smart meters that measure what you use.
GASP|Pilot Light Gas|🔥|s|2|Natural gas for stoves and heaters.
SOLR|Night Light Solar|🌞|g|2|Solar farms that run on batteries at night.
BREZ|Breezy Does It|🍃|g|2|A power company switching to wind.
PUMP|Pump It Up|⛲|n|1|Pumps for city water systems.
FILT|Clear as Mud|🫗|n|1|Water filters for towns and schools.
ICEY|Snow Day Power|☃️|n|2|Keeps the north warm in January.
DESR|Desert Spring|🏜️|g|1|Turns salty sea water into drinking water.
OLDE|Ye Olde Power Co.|🕰️|v|1|Aging power plants and lots of loans.
FUSE|Blown Fuse|🧨|v|1|A power company with too many blackouts.
RAIN|Rainy Day Reservoirs|🌧️|s|1|Owns the lakes your water comes from.
TIDE|Moon Tide Electric|🌙|r|1|Electricity from the tides. Twice a day.
GRID|GridLock Power|🔌|s|3|Keeps the lights on in eleven states.`,
  rocks: `
GOLD|Good as Gold|🥇|n|3|The biggest gold mines in the world.
COPR|Copper Topper|🟤|n|3|Copper for wires, pipes and pennies.
DIRT|Dirt Cheap|🟫|s|2|Sells dirt. Really. Good margins, too.
ROCK|Hard Rock Cafeteria|🪨|s|2|Gravel and stone for roads.
STEL|Nerves of Steel|🦸|n|2|Steel for buildings, bridges and forks.
ALUM|Foiled Again|🥫|n|2|Aluminum for cans, planes and leftovers.
GLUE|Sticky Situation|🩹|s|2|Glue, tape and other clingy things.
CHEM|Bubble and Fizz|⚗️|n|3|Chemicals that end up in nearly everything.
SAND|Sandy Pants|🏖️|n|1|Sand for making glass and concrete.
LITH|Lithium Lizard|🔋|g|2|Digs up the metal inside batteries.
DIAM|Rough Diamonds|💎|v|1|Diamond mines, now competing with labs.
CEMT|Cement Your Legacy|🧱|s|2|Cement by the truckload.
SALT|Salty About It|🧂|s|1|Salt for fries and icy roads.
RARE|Rare Bear Earths|🐻|g|1|Odd metals that phones and magnets need.
PLAS|Fantastic Plastic|🥤|n|2|Plastic bottles, lids and toys.
SILV|Second Place Silver|🥈|n|1|Silver mines with a chip on their shoulder.
PAPR|Paper Cuts|📄|v|1|Paper mills. Ouch.
SEAB|Deep Sea Diggers|🦑|r|1|Mining the ocean floor. Squids object.
FOOL|Fool's Gold|🤑|r|1|Swears there is gold in there somewhere.
PNTT|Rainbow Pigments|🌈|n|2|The colors inside paint, ink and candy shells.`,
};

const COMPANIES = SECTORS.flatMap((s, si) =>
  COMPANY_LINES[s.id].trim().split('\n').map(line => {
    const [ticker, name, emoji, style, size, about] = line.split('|');
    return { ticker, name, emoji, style, size: +size, about, sector: si };
  }));
COMPANIES.forEach((c, i) => { c.id = i; });
const FUND_ID = COMPANIES.length; // the index fund trades like a 101st stock
