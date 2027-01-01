import type { Card } from '../game/engine.ts';

// The names table is synced from this list every time the app starts, so edit, add or remove
// entries here. Names are the 97 shown in the prototype video, in order of first appearance.
// Each description is one sentence that makes the name easy to remember.
export const NAMES: readonly Card[] = [
  {
    name: 'Millard Fillmore',
    description: '13th US president, and the last one who was neither a Democrat nor a Republican.',
  },
  {
    name: "Cornelius 'Corny' Rooster",
    description: "The green rooster on the Kellogg's Corn Flakes box.",
  },
  {
    name: 'Catwoman',
    description: "Gotham's whip-cracking cat burglar, and Batman's on-and-off love interest.",
  },
  {
    name: 'Chester Cheetah',
    description: 'The cool cartoon cat in sunglasses who sells Cheetos.',
  },
  {
    name: 'Darth Maul',
    description: 'Red-and-black-faced Sith with the double-bladed lightsaber in "Star Wars".',
  },
  {
    name: 'Juliet Capulet',
    description: "Shakespeare's teenage heroine who falls for Romeo from her balcony and dies beside him.",
  },
  {
    name: 'Carly Rae Jepsen',
    description: 'Canadian pop singer who gave the world "Call Me Maybe".',
  },
  {
    name: 'Oscar the Grouch',
    description: 'The grumpy green Muppet who lives in a trash can on "Sesame Street".',
  },
  {
    name: 'Mordred',
    description: 'The traitor of Camelot who mortally wounds King Arthur.',
  },
  {
    name: 'Mr. Clean',
    description: 'The bald, muscular, earring-wearing mascot who sells household cleaner.',
  },
  {
    name: 'Goldilocks',
    description: `The girl who broke into the three bears' house and wanted everything "just right".`,
  },
  {
    name: 'Hope Solo',
    description: "Star goalkeeper who won the 2015 World Cup with the US women's soccer team.",
  },
  {
    name: "Frankenstein's Monster",
    description: 'The creature stitched together from corpses and brought to life by a mad scientist.',
  },
  {
    name: 'Ferris Bueller',
    description: 'The charming teen who fakes being sick for an epic day off in Chicago.',
  },
  {
    name: 'Newt Gingrich',
    description: 'Republican Speaker of the House who led the 1994 "Contract with America".',
  },
  {
    name: 'Green Goblin',
    description: "Spider-Man's cackling enemy who throws pumpkin bombs from a glider.",
  },
  {
    name: 'Tony Hawk',
    description: 'Skateboarding legend who landed the first 900 in competition and has his own video games.',
  },
  {
    name: 'Demi Lovato',
    description: '"Camp Rock" star turned pop singer with hits like "Sorry Not Sorry".',
  },
  {
    name: 'Pink',
    description: 'Pop-rock singer of "Get the Party Started" who does acrobatics high above her concert crowds.',
  },
  {
    name: 'Michonne',
    description: 'The katana-swinging survivor from "The Walking Dead".',
  },
  {
    name: 'Deadpool',
    description: "Marvel's wisecracking mercenary in red who can't be killed and talks to the audience.",
  },
  {
    name: 'Andy Warhol',
    description: "Pop artist in a silver wig who made Campbell's soup cans famous.",
  },
  {
    name: 'Clint Eastwood',
    description: 'Squinting star of spaghetti Westerns and "Dirty Harry" who became an Oscar-winning director.',
  },
  {
    name: 'Mother Goose',
    description: 'The imaginary old lady credited with writing all the nursery rhymes.',
  },
  {
    name: 'Jimmy Fallon',
    description: `"Saturday Night Live" comic who can't stop giggling and took over "The Tonight Show" in 2014.`,
  },
  {
    name: 'Bernie Sanders',
    description: 'White-haired socialist senator from Vermont who became a meme for his mittens.',
  },
  {
    name: 'Saddam Hussein',
    description: 'Iraqi dictator who was found hiding in a hole in the ground in 2003.',
  },
  {
    name: 'Kelly Clarkson',
    description: 'The first winner of "American Idol", who sang "Since U Been Gone" and got her own talk show.',
  },
  {
    name: 'Shaun the Sheep',
    description: 'The clever claymation sheep who outwits the farmer, from the makers of "Wallace & Gromit".',
  },
  {
    name: 'The Jolly Green Giant',
    description: 'The huge leaf-clad "Ho, ho, ho" mascot who sells canned vegetables.',
  },
  {
    name: 'Chris Kyle',
    description: 'Navy SEAL sharpshooter played by Bradley Cooper in "American Sniper".',
  },
  {
    name: 'Riddick',
    description: "Vin Diesel's sci-fi outlaw with glowing eyes that see in the dark.",
  },
  {
    name: 'George R. R. Martin',
    description: 'Bearded author of the "Game of Thrones" books, which fans are still waiting for him to finish.',
  },
  {
    name: 'Big Bird',
    description: 'The eight-foot-tall yellow bird who lives on "Sesame Street".',
  },
  {
    name: 'Holly Hunter',
    description: 'Actress who won an Oscar for playing a mute woman in "The Piano".',
  },
  {
    name: 'Alexandre Dumas',
    description: 'French author of "The Three Musketeers" and "The Count of Monte Cristo".',
  },
  {
    name: 'Ice Cube',
    description: 'N.W.A rapper who went on to star in "Friday" and "Are We There Yet?".',
  },
  {
    name: 'The Naked Cowboy',
    description: 'The street performer who plays guitar in Times Square wearing only briefs, boots and a hat.',
  },
  {
    name: 'The Grinch',
    description: "Dr. Seuss's green grouch whose heart was two sizes too small, so he stole Christmas.",
  },
  {
    name: 'Ed Sheeran',
    description: 'Red-haired English singer with a guitar who wrote "Shape of You" and "Perfect".',
  },
  {
    name: 'Mark Wahlberg',
    description: 'Boston-born actor who started out as the underwear-modeling rapper Marky Mark.',
  },
  {
    name: 'Manny Pacquiao',
    description: 'Filipino boxer who won world titles in eight weight divisions and became a senator.',
  },
  {
    name: 'Idris Elba',
    description: 'English actor who starred in "The Wire" and "Luther", and a fan favorite to play James Bond.',
  },
  {
    name: 'Gorilla Grodd',
    description: "The Flash's enemy, a super-intelligent gorilla with mind-control powers.",
  },
  {
    name: 'Samuel Colt',
    description: 'The American inventor who made the revolver famous.',
  },
  {
    name: 'Cerberus',
    description: 'The three-headed dog who guards the gates of the Greek underworld.',
  },
  {
    name: 'Hannibal',
    description: 'The general from Carthage who marched elephants over the Alps to attack Rome.',
  },
  {
    name: 'Cthulhu',
    description: "H. P. Lovecraft's giant octopus-faced god, asleep beneath the sea.",
  },
  {
    name: 'Beyoncé',
    description: `Destiny's Child singer turned superstar who told everyone to "put a ring on it".`,
  },
  {
    name: 'Raúl Castro',
    description: "Fidel's younger brother, who took over from him as leader of Cuba.",
  },
  {
    name: 'Gandalf',
    description: 'The gray-bearded wizard from "The Lord of the Rings" who roars "You shall not pass!"',
  },
  {
    name: "'Mad' Max Rockatansky",
    description: 'The leather-clad road warrior who drives through a post-apocalyptic desert.',
  },
  {
    name: 'Halle Berry',
    description: 'Bond girl, Storm and Catwoman, and the first Black woman to win the Best Actress Oscar.',
  },
  {
    name: 'Achilles',
    description: 'The greatest Greek warrior at Troy, invincible except for his heel.',
  },
  {
    name: 'Wile E. Coyote',
    description: 'The cartoon hunter whose ACME gadgets always fail to catch the Road Runner.',
  },
  {
    name: 'Carrie Fisher',
    description: 'The actress who played Princess Leia, famous for her side-bun hair.',
  },
  {
    name: 'Scooby-Doo',
    description: 'The cowardly, snack-loving Great Dane who solves mysteries with Shaggy.',
  },
  {
    name: 'Anna Paquin',
    description: 'Actress who won an Oscar at age 11 and later played Sookie in "True Blood".',
  },
  {
    name: 'Osama bin Laden',
    description: 'The al-Qaeda leader behind the 9/11 attacks, killed by Navy SEALs in 2011.',
  },
  {
    name: 'Serena Williams',
    description: 'Tennis great who won 23 Grand Slam singles titles and grew up playing her sister Venus.',
  },
  {
    name: 'Paris Hilton',
    description: `Hotel heiress and reality star from "The Simple Life" whose catchphrase was "That's hot."`,
  },
  {
    name: 'Dr. Ben Carson',
    description: "Brain surgeon who separated conjoined twins, ran for president and joined Trump's cabinet.",
  },
  {
    name: 'Charlie Chaplin',
    description: 'Silent film star known as the Tramp, with a bowler hat, cane and toothbrush mustache.',
  },
  {
    name: 'Muhammad Ali',
    description: 'Heavyweight champion who could "float like a butterfly, sting like a bee".',
  },
  {
    name: 'Steve Carell',
    description: 'The actor who played clueless boss Michael Scott in "The Office".',
  },
  {
    name: 'Catherine of Aragon',
    description: "The first of Henry VIII's six wives, whose divorce split England from the Catholic Church.",
  },
  {
    name: 'Master Shifu',
    description: 'The tiny, strict red panda who trains Po in "Kung Fu Panda".',
  },
  {
    name: 'Ramses the Great',
    description: 'The mighty pharaoh who ruled Egypt for 66 years and covered it in giant statues of himself.',
  },
  {
    name: 'Buddha',
    description: 'The prince who gave up everything, found enlightenment under a tree and founded a religion.',
  },
  {
    name: 'Anthony Bourdain',
    description: 'Globe-trotting chef and author who would eat anything on "Parts Unknown".',
  },
  {
    name: 'Invisible Woman',
    description: 'Sue Storm of the Fantastic Four, who can vanish and create force fields.',
  },
  {
    name: 'Dale Earnhardt',
    description: `NASCAR's "Intimidator", who drove the black number 3 car and died at the 2001 Daytona 500.`,
  },
  {
    name: 'Anubis',
    description: 'The jackal-headed Egyptian god of mummies and the dead.',
  },
  {
    name: 'The Weeknd',
    description: 'Canadian singer of "Blinding Lights" whose stage name is missing an "e".',
  },
  {
    name: 'Blitzen',
    description: "One of Santa's reindeer, always named right after Donner.",
  },
  {
    name: 'Cam Newton',
    description: 'Quarterback who celebrated touchdowns by pretending to rip open his shirt like Superman.',
  },
  {
    name: 'Marcia Brady',
    description: 'The perfect, popular eldest sister on "The Brady Bunch", whose name Jan shouts three times.',
  },
  {
    name: 'Dan Aykroyd',
    description: 'The comedian who co-wrote and starred in "Ghostbusters" and was half of the Blues Brothers.',
  },
  {
    name: 'Bugs Bunny',
    description: `The carrot-chewing cartoon rabbit who asks "What's up, Doc?"`,
  },
  {
    name: 'Ichabod Crane',
    description: 'The lanky schoolteacher chased by the Headless Horseman in Sleepy Hollow.',
  },
  {
    name: 'Steve Buscemi',
    description: 'Bug-eyed character actor from "Fargo", who is fed into a wood chipper.',
  },
  {
    name: 'Smokey Bear',
    description: 'The bear in a ranger hat who says only you can prevent forest fires.',
  },
  {
    name: 'John Dillinger',
    description: 'Depression-era bank robber shot dead by federal agents outside a Chicago movie theater.',
  },
  {
    name: 'Rob Gronkowski',
    description: "Huge party-loving tight end who caught Tom Brady's passes and spiked the ball.",
  },
  {
    name: 'Tim Cook',
    description: 'The quiet executive who took over Apple after Steve Jobs.',
  },
  {
    name: 'Benedict Cumberbatch',
    description: 'English actor with a famously silly name who played Sherlock and Doctor Strange.',
  },
  {
    name: 'Ted',
    description: 'The foul-mouthed teddy bear who comes to life and lives with Mark Wahlberg.',
  },
  {
    name: 'Pope Francis',
    description: 'The humble Argentine who became the first pope from Latin America.',
  },
  {
    name: 'Ferdinand the Bull',
    description: 'The gentle storybook bull who would rather smell flowers than fight.',
  },
  {
    name: 'Steve Jobs',
    description: 'The Apple co-founder in a black turtleneck who introduced the iPhone.',
  },
  {
    name: 'The Cat in the Hat',
    description: "Dr. Seuss's mischievous cat in a striped top hat who wrecks the house on a rainy day.",
  },
  {
    name: 'Enzo Ferrari',
    description: 'The Italian racing boss who put his name and a prancing horse on red sports cars.',
  },
  {
    name: 'Batman',
    description: 'The billionaire orphan who fights crime in Gotham dressed as a bat.',
  },
  {
    name: 'Anderson Cooper',
    description: 'The silver-haired CNN news anchor who is also a Vanderbilt heir.',
  },
  {
    name: 'Smaug',
    description: 'The fire-breathing dragon who sleeps on a mountain of gold in "The Hobbit".',
  },
  {
    name: 'Charles Dickens',
    description: 'The Victorian author who created Scrooge and Oliver Twist.',
  },
  {
    name: 'Ghost Rider',
    description: "Marvel's motorcycle-riding demon with a flaming skull for a head.",
  },
];
