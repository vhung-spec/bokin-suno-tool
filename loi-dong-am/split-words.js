// Common English words the "space" way does not split by spelling alone, as espeak-ng reads them; made by
// tools/split-words.py. Do not edit by hand.
const SPLIT_WORDS = {
  // not split
  no: `
acid acids amplifier any anybody anyhow anyone anything anytime anyway anyways anywhere arab arabic arabs area ari
aria arid ariel aristotle aspirin attributes automatically average averaged averages averaging axle babylon baron
baroness barriers basically bayern belle beyonce body bodyguard borrowers bracelet bracelets brokerage bureau
buried bury burying busiest business businesses businessman businessmen busy buyer buyers camera cameraman cameras
cameron camille cara caramel carey carriers cary catherine catholic catholics cathy cecil charleston cherokee
cheryl chevy chocolate chocolates cholera cities city clara clarence clinically collaborative colonel comfortable
comfortably conference conferences copies copy copying copyright corporal covenant coward cowardly cowards
critically curated curious daly daryl debuted decorative derek destroyer diaper diapers diaries diary difference
differences different differently dramatically drastically drawer drawers drawing drawings driveway dryer durable
durant dyer economically eisenhower elle emery employer employers empower empowered empowering empowerment erik
erin evening evenings everett every everybody everyday everyone everything everytime everywhere extraordinarily
extraordinary farewell favourite favourites flower flowering flowers fluorescent flyer flyers follower followers
forex furious fury gareth gary genetically geoff geoffrey geographically gettin glacier glaciers gloucester growers
guru hara haram harold headaches heresy heroin heroine hierarchy higher historically horsepower howard hughes
imagery indifference indifferent interest interested interesting interestingly interests intrigued intriguing iron
ironically irons isabelle jacksonville jeremy jericho jerome jewellery johannesburg josephine jurors jury kara
karen katherine kathy knoxville laboratories laboratory labyrinth lara lawyer lawyers layer layered layers
leicester levy lifestyle lifestyles lily linkedin livelihood logically login lower lowered lowering lowers
madeleine magically majesty manpower many mara marathon margaret mariners mario mary maryland mayer mayor mayors
mechanically medically medieval meyer michelle minecraft miriam miserable moreno multiplayer myers narrower
nashville national nationalism nationalist nationalists nationally nationals neville niagara obliged odyssey opera
pageant pamela para parachute paradox paragraph paragraphs paramount paranoia paranoid paranormal paris parish
parishes patio pedestal pharaoh physically pigeon pigeons pipeline pipelines pity plagued player players
politically poly polymer power powered powerful powerhouse powerless powers practically prayer prayers precious
predecessor predecessors preferably preference preferences prior privy process processed processes processing
processor processors psychologically purity qualifier radically rarely rational realistically recipe recipes
reference referenced references referencing reich respiratory restaurant restaurants richie rigid rochester roger
rogers rudy salisbury sara sarah sawyer scary scientifically secretaries secretary seinfeld separate separately
series serious seriously seriousness serum several sharia sharif sharon sheridan shower showers sicily slayer
slower special specialised specialist specialists specialized specializes specializing specially specials
specialties specialty specifically spokesman spokesperson squirrel squirrels statewide statistically stereo
stereotype stereotypes steroid steroids study studying sunflower supplier suppliers surveyor systematically tara
taxpayer taxpayers technically temperament temperature temperatures theoretically timetable tower towers tragedies
tragedy typically uncomfortable urinary urine uruguay vacuum vaginal vaguely valerie variable variables variance
variant variants varies vary varying vaughan vertically very vicious vision visionary visions wary withdrawal
withdrawals withdrawing worcester zara zurich`,
  // the first cut one letter later
  closed: `
abi abigail abu adam adams adidas adolf agony aka alan alec alex ali ama amazon ami amir ana anaheim analog analyse
analysed analyses anecdotes anime aperture asean athens atom atoms ava avalanche avant avatar avid aviv azure baba
badass baden bali basel bethany botany bravo britain british cadillac calais caleb cali calif calorie calories
camel camels cameo canada canon canopy canucks capita capitol casa casual casually casualties casualty catalan
caterpillar chapel chateau chavez chemist chesapeake cheshire chili citadel civic clement clever colonialism
colonies colonists colony colour coloured colourful colours columnist columns comet comics comin conor copied
coventry covid culinary damon dani daniel daniels debra decade decades deco deficit deficits delaware deli demi
demo democrat democrats demonstrate demonstrated demonstrates demonstrating demos denis deputies deputy desert
deserts devon dhabi diligence dominic donovan dopamine dozen dozens drama dramas driven duchess ebony echo echoed
echoes echoing ecuador edison edited editing eliot emerald emerson emily emirates epa epic epilepsy episode
episodes ethanol ethel ethics etiquette evan evans ever everest evergreen everton famine father fathers fedex
felony fetish gaga galaxies galaxy gasoline gavin gaza genocide genus ghana gideon glover gotham graphite gregory
habit habitat habitats habits hamas hamilton hanover havent helen helicopter helicopters hemisphere hideous hilary
holocaust homage homicide imaging isa isil italy itunes jaguar jaguars janet java javascript jedi jonathan joshua
kaplan kevin kilometres kosovo lama lana latin lava lavender lebanon lebron legacy lego lemon lemons lenin lever
leverage levi levin limo linen lipid lithium lizard lover lovers madam madame madison mafia maga maher mali malik
mama mana manor manu mata medal medals medic medicare mega megan melancholy melanie melodies melody memo menu menus
meta metaphor methane method methodist michel michigan midi mini miniature minute monaco monarch monarchy monastery
mono nadia nana nano napa napoli nasa natalie nazi nazis nephew netherlands nicholas nichols nicholson nicola
nicolas nicotine nolan novice olive oliver olives olivier ominous onion onions oven palace palaces palate palette
palo panama papa papua paso patent patented patents paterson pathogens patronage pedigree pedophile pedro penalties
penalty petals philip philippine philippines philips plato plaza policies poverty predator predators predatory
premise premises present presently presents preston prevalence prevalent prison project projects prominence
prominent prominently promise promised promises promising prophet prophets province provinces pulitzer qatar rahul
raja raleigh ramen ramos rapid rapidly rapids rather ravi rebel rebels recognise recognised record records refuge
refugee refugees relics renaissance repertoire reservoir reservoirs residue resin restroom retina rhetoric rican
richard richards richardson ridicule risen rivers riverside robert roberto roberts robertson robin robinson ronald
runoff rutherford saga saharan salaries salary sami samuel samurai sasha satellite satellites satin satire semi
semitism sesame simone solemn solids solitary solitude solomon sonia sophomore spaniards spinach spotify stamina
stature status statute statutes statutory stefan stephanie stephenson sutherland taco tacos tamil tata tatum
telegram tenor tenure thomas travis treble trevor tribune trinidad triple tripoli valentine valiant valid valuable
venice venue venues video videos vijay visual visually visuals vivian vivid vladimir volatile weber whether wichita
wigan wiki woman women`,
};
if (typeof module !== 'undefined') module.exports = SPLIT_WORDS;
