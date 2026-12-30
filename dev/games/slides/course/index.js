// The 91 classes in their new order (December 2026): eleven months of eight classes, and three at the end. In a month: four standard days, three game days and one conversation day (every eighth class).
const T = [
  "Welcome! What is your name?", "Names, and come and go", "Where are you from?", "Who does what?", "The body: my head", "My head", "The body: my face and my neck", "Getting to know you",
  "The body: arms and hands", "Head, face, arms and hands", "The body: legs and feet. Where does it hurt?", "The whole body", "Feelings that come to you", "Hungry, thirsty, cold, scared", "Feelings inside you", "How are you today?",
  "At home: the living room", "The living room", "At home: cleaning and clothes", "Clean and tidy", "At home: the kitchen", "The kitchen", "At home: the bathroom", "The lost things shop",
  "At home: school things and furniture", "School things", "Animals at home", "Animals at home", "Small animals", "Small animals", "Big animals", "My animal",
  "I like it, I don’t like it", "I like it, I don’t like it", "Red, black, white: what is it like?", "Colours, big and small", "Greetings for every part of the day", "Greetings all day long", "Greeting older people", "What do you like?",
  "The alphabet: A to J", "A to J", "The alphabet: K to Y", "The whole alphabet", "How words are built", "Pieces of words", "Now, and yesterday", "What are you doing?",
  "Family: parents and children", "Parents and children", "Family: brothers, sisters, grandparents", "Brothers and sisters", "Family: aunts, uncles, cousins", "The big family", "I, you, he, she, we, they", "Show us your family",
  "My, your; me, you", "Whose is it?", "Magic words: sorry and thank you", "Sorry and thank you", "Magic words: please and welcome", "Please and welcome", "Things I like to do", "Come and play!",
  "The times of the day", "By day and by night", "The seasons of the year", "Sun, rain and dust", "The months, and my birthday", "The twelve months", "Greetings for happy days", "My day and my birthday",
  "Greetings for hard days", "Happy days and hard days", "Numbers 1 to 10", "Count to ten", "Numbers 11 to 20", "Count to twenty", "Big numbers", "How many do you have?",
  "Food we cook", "In the pot", "Food from the farm", "From the farm", "Things we drink", "Eat and drink", "Fruits", "Market and dinner",
  "Riddles", "Riddle day", "Look what I can say!"];
export const READY = 32;
export const kindOf = (n) => n === 91 ? 'talk' : n % 8 === 0 ? 'talk' : n === 90 || (n < 89 && n % 2 === 0) ? 'game' : 'standard';
export const CLASSES = T.map((title, i) => { const n = i + 1; return { n, kind: kindOf(n), title, ready: n <= READY, load: () => import(`./c${String(n).padStart(2, '0')}.js`) }; });
